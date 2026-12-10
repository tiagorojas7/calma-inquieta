import { readFile } from "node:fs/promises";
import pg from "pg";
import { describe, expect, it } from "vitest";
import { migrateDatabaseUpTo } from "~/testing/db/legacy-migrations";
import { createTestDatabase } from "~/testing/db/test-database";
import { runMigrations } from "./migrate";

/**
 * Migration 0022 publishes the owners' general conditions as the next version
 * of the site-wide document, but only over the text migration 0018 seeded.
 */

const LAST_BEFORE_0022 = 21;
const OWNER_TEXT = "Texto que las dueñas ya publicaron desde el panel.";

interface Version {
  version: number;
  body: string;
  published_by: string;
}

async function conditionsOver(prepare?: (client: pg.Client) => Promise<void>) {
  const database = await createTestDatabase({ empty: true });
  try {
    await migrateDatabaseUpTo(database.url, LAST_BEFORE_0022);
    const client = new pg.Client({ connectionString: database.url });
    await client.connect();
    try {
      await prepare?.(client);
    } finally {
      await client.end();
    }
    await runMigrations(database.url);
    await runMigrations(database.url);
    const reader = new pg.Client({ connectionString: database.url });
    await reader.connect();
    try {
      const { rows } = await reader.query<Version>(
        `SELECT version, body, published_by FROM policy_version
          WHERE kind = 'conditions' ORDER BY version`,
      );
      return rows;
    } finally {
      await reader.end();
    }
  } finally {
    await database.drop();
  }
}

describe("migration 0022 general conditions", () => {
  it("publishes the owners' text as version 2 over the seeded version, once", async () => {
    const rows = await conditionsOver();
    const migration = await readFile(
      "drizzle/0022_conditions_general_text.sql",
      "utf8",
    );

    expect(rows.map(({ version }) => version)).toEqual([1, 2]);
    expect(rows[0]?.published_by).toBe("migration 0018");
    expect(rows[1]?.published_by).toBe("migration 0022");
    expect(rows[1]?.body).toMatch(/^En Calma Inquieta queremos/u);
    expect(rows[1]?.body).toMatch(/1\. INSCRIPCIÓN Y ABONO MENSUAL/u);
    expect(rows[1]?.body).toMatch(/Calma Inquieta 🦋$/u);
    expect(migration).toContain(rows[1]?.body ?? "unreachable");
  }, 120_000);

  it("leaves alone a text the owners already published from the panel", async () => {
    const rows = await conditionsOver(async (client) => {
      await client.query(
        `INSERT INTO policy_version (id, kind, version, body, published_at, published_by)
         VALUES (gen_random_uuid(), 'conditions', 2, $1, now(), 'dueña@example.com')`,
        [OWNER_TEXT],
      );
    });

    expect(rows.map(({ version, body }) => ({ version, body }))).toEqual([
      expect.objectContaining({ version: 1 }),
      { version: 2, body: OWNER_TEXT },
    ]);
  }, 120_000);
});
