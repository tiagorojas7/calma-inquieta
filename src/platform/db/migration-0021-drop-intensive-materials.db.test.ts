import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDatabase } from "~/testing/db/test-database";
import { runMigrations } from "./migrate";

interface Journal {
  entries: { idx: number; tag: string }[];
}

/** 0020_materials_requested_before_payment: the last migration that still has the bills. */
const LAST_BEFORE_DROP_IDX = 20;

const ids = {
  intensive: "00000000-0000-4000-8000-00000000c0a1",
  project: "00000000-0000-4000-8000-00000000c0b1",
  request: "00000000-0000-4000-8000-00000000c0c1",
  variant: "00000000-0000-4000-8000-00000000c0d1",
  supplier: "00000000-0000-4000-8000-00000000c0e1",
};

/** A copy of drizzle/ whose journal stops at 0020, like the online database today. */
async function migrationsBeforeDrop(): Promise<string> {
  const folder = await mkdtemp(join(tmpdir(), "calma-before-0021-"));
  await cp("drizzle", folder, { recursive: true });
  const journalPath = join(folder, "meta", "_journal.json");
  const journal = JSON.parse(await readFile(journalPath, "utf8")) as Journal;
  journal.entries = journal.entries.filter(
    (entry) => entry.idx <= LAST_BEFORE_DROP_IDX,
  );
  await writeFile(journalPath, JSON.stringify(journal));
  return folder;
}

describe("0021 drops the intensive materials", () => {
  const database = createTestDatabase({ empty: true });
  let client: pg.Client;
  let folder: string;

  beforeAll(async () => {
    const { url } = await database;
    folder = await migrationsBeforeDrop();
    const before = new pg.Client({ connectionString: url });
    await before.connect();
    try {
      await migrate(drizzle(before), {
        migrationsFolder: folder,
        migrationsSchema: "drizzle",
        migrationsTable: "__drizzle_migrations",
      });
      await before.query(
        `INSERT INTO intensive_workshop (
           id, slug, name, summary, description, event_date, starts_at, ends_at,
           price_centavos, deposit_centavos, capacity, min_seats, policy_text,
           materials_included, status, updated_by, updated_at
         ) VALUES (
           $1, 'torno', 'Torno', 's', 'd', '2026-12-05', '10:00', '14:00',
           3000000, 1000000, 8, 1, 'p', true, 'published', 'admin@example.com', now()
         )`,
        [ids.intensive],
      );
      await before.query(
        `INSERT INTO intensive_project (
           id, intensive_id, position, name, price_centavos, deposit_centavos,
           updated_by, updated_at
         ) VALUES ($1, $2, 0, 'Taza', 3000000, 1000000, 'admin@example.com', now())`,
        [ids.project, ids.intensive],
      );
      await before.query(
        `INSERT INTO intensive_project_material (project_id, position, variant_id, quantity)
         VALUES ($1, 0, $2, 2)`,
        [ids.project, ids.variant],
      );
      await before.query(
        `INSERT INTO intensive_seat_request (
           id, public_id, intensive_id, status, full_name, email, phone_digits,
           policy_accepted_at, created_at, paid_centavos, paid_on, project_id,
           price_centavos, deposit_centavos
         ) VALUES (
           $1, 'req_torno', $2, 'confirmed', 'Ana Perez', 'ana@example.com',
           '5493515551234', now(), now(), 1000000, '2026-11-10', $3,
           3000000, 1000000
         )`,
        [ids.request, ids.intensive, ids.project],
      );
      await before.query(
        `INSERT INTO intensive_request_material (
           request_id, position, variant_id, material_name, variant_label,
           supplier_id, supplier_name, quantity, unit_cost_centavos, source
         ) VALUES ($1, 0, $2, 'Arcilla', '1 kg', $3, 'Proveedor', 2, 150000, 'stock')`,
        [ids.request, ids.variant, ids.supplier],
      );
      await before.query(
        `INSERT INTO variant_stock (variant_id, on_hand, updated_at, updated_by)
         VALUES ($1, 3, now(), 'admin@example.com')`,
        [ids.variant],
      );
    } finally {
      await before.end();
    }

    await runMigrations(url);
    client = new pg.Client({ connectionString: url });
    await client.connect();
  });

  afterAll(async () => {
    await client.end();
    await (await database).drop();
    await rm(folder, { recursive: true, force: true });
  });

  it("drops the bills of materials and the materials taken by reservations", async () => {
    const { rows } = await client.query(
      `SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name IN ('intensive_project_material', 'intensive_request_material')`,
    );

    expect(rows).toEqual([]);
  });

  it("keeps the workshop, its project and the reservation as they were", async () => {
    const projects = await client.query<{ id: string; name: string }>(
      "SELECT id, name FROM intensive_project",
    );
    const requests = await client.query<{
      id: string;
      status: string;
      project_id: string;
      paid: number;
    }>(
      `SELECT id, status, project_id, paid_centavos::int AS paid
         FROM intensive_seat_request`,
    );

    expect(projects.rows).toEqual([{ id: ids.project, name: "Taza" }]);
    expect(requests.rows).toEqual([
      {
        id: ids.request,
        status: "confirmed",
        project_id: ids.project,
        paid: 1000000,
      },
    ]);
  });

  it("leaves the studio stock as it was: the units a deposit took do not come back", async () => {
    const { rows } = await client.query<{ on_hand: number }>(
      "SELECT on_hand FROM variant_stock WHERE variant_id = $1",
      [ids.variant],
    );

    expect(rows).toEqual([{ on_hand: 3 }]);
  });
});
