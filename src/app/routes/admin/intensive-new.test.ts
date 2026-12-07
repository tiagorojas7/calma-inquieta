import { describe, expect, it, vi } from "vitest";
import { createUnavailableService } from "~/composition/unavailable-service";
import type { TeachersService } from "~/modules/teachers";
import type { IntensivesService } from "~/modules/workshops";
import {
  adminContext,
  getRequest,
  postRequest,
  thrownStatus,
  withOverrides,
} from "~/testing/admin/route-kit";
import { action, loader } from "./intensive-new";

const FIELDS = {
  name: "Cerámica de sábado",
  slug: "",
  summary: "Un resumen",
  description: "Un detalle",
  teacherId: "t1",
  percentage: "35,5",
  eventDate: "2026-10-10",
  startsAt: "10:00",
  endsAt: "13:00",
  project0Name: "Taza de torno",
  project0Price: "30000",
  project0Deposit: "10000",
  project0Description: "Tu primera taza.",
  capacity: "12",
  minSeats: "4",
  policyText: "Traé delantal.",
  materialsIncluded: "on",
  galleryAssetId: ["img-1", "img-2"],
  galleryAlt: ["Una taza", "Una mesa"],
};

function formFields(fields = FIELDS) {
  const data = new URLSearchParams();
  for (const [key, value] of Object.entries(fields)) {
    for (const item of Array.isArray(value) ? value : [value])
      data.append(key, item);
  }
  return data;
}

function context(
  intensives: IntensivesService,
  teachers: TeachersService,
  admin = true,
  extra: Partial<Parameters<typeof adminContext>[0]> = {},
) {
  return adminContext(
    {
      intensives,
      teachers,
      ...extra,
    },
    { admin },
  );
}

describe("admin intensive create", () => {
  it("offers only active teachers", async () => {
    const list = vi.fn(() =>
      Promise.resolve({
        ok: true as const,
        value: [
          { id: "t1", name: "Ana", active: true, modality: "own" },
          { id: "t2", name: "Beto", active: false, modality: "third_party" },
        ],
      }),
    );
    const teachers = withOverrides(
      createUnavailableService<TeachersService>(),
      {
        list: list as unknown as TeachersService["list"],
      },
    );
    const result = await loader({
      request: getRequest("/admin/intensivos/nuevo"),
      params: {},
      context: context(createUnavailableService<IntensivesService>(), teachers),
    } as never);
    expect(result.teachers).toEqual([
      { id: "t1", name: "Ana", modality: "own" },
    ]);
    // Teachers bring the materials: the screen offers no catalog.
    expect(result).not.toHaveProperty("materialChoices");
    expect(list).toHaveBeenCalledWith(
      expect.objectContaining({ email: "a@x.test" }),
      "active",
    );
  });

  function post(fields: Record<string, string | string[]>) {
    return new Request("https://panel.example.test/admin/intensivos/nuevo", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Origin: "https://panel.example.test",
      },
      body: formFields(fields as typeof FIELDS),
    });
  }
  const created = (id = "i1") =>
    Promise.resolve({ ok: true as const, value: { id } });

  it("creates with a derived slug and defaults, publishes, and redirects to the detail", async () => {
    const create = vi.fn(() =>
      created(),
    ) as unknown as IntensivesService["create"];
    const publish = vi.fn(() =>
      created(),
    ) as unknown as IntensivesService["publish"];
    const result = await action({
      request: post({
        ...FIELDS,
        intent: "publish",
        summary: "",
        minSeats: "",
        policyText: "",
      }),
      params: {},
      context: context(
        withOverrides(createUnavailableService<IntensivesService>(), {
          create,
          publish,
        }),
        createUnavailableService<TeachersService>(),
      ),
    } as never);
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ email: "a@x.test" }),
      expect.objectContaining({
        name: "Cerámica de sábado",
        slug: "ceramica-de-sabado",
        summary: "Un detalle",
        minSeats: "1",
        policyText: "La seña asegura el lugar en el workshop.",
        materialsIncluded: true,
        images: [
          { assetId: "img-1", alt: "Una taza" },
          { assetId: "img-2", alt: "Una mesa" },
        ],
        projects: [
          {
            name: "Taza de torno",
            price: "30000",
            deposit: "10000",
            description: "Tu primera taza.",
            image: null,
          },
        ],
      }),
    );
    expect(publish).toHaveBeenCalledWith(
      expect.objectContaining({ email: "a@x.test" }),
      "i1",
    );
    expect((result as Response).headers.get("Location")).toBe(
      "/admin/intensivos/i1?ok=published",
    );
  });

  it("saves a draft without publishing and redirects to the detail", async () => {
    const create = vi.fn(() =>
      created("i9"),
    ) as unknown as IntensivesService["create"];
    const publish = vi.fn();
    const result = await action({
      request: post({ ...FIELDS, intent: "draft" }),
      params: {},
      context: context(
        withOverrides(createUnavailableService<IntensivesService>(), {
          create,
          publish,
        }),
        createUnavailableService<TeachersService>(),
      ),
    } as never);
    expect(publish).not.toHaveBeenCalled();
    expect((result as Response).headers.get("Location")).toBe(
      "/admin/intensivos/i9?ok=created",
    );
  });

  it("redirects to the detail with what is missing when publishing is refused", async () => {
    const publish = vi.fn(() =>
      Promise.resolve({
        ok: false as const,
        error: {
          kind: "rules-unmet" as const,
          rules: ["teacher", "future-start"],
        },
      }),
    ) as unknown as IntensivesService["publish"];
    const result = await action({
      request: post({ ...FIELDS, intent: "publish" }),
      params: {},
      context: context(
        withOverrides(createUnavailableService<IntensivesService>(), {
          create: (() => created()) as unknown as IntensivesService["create"],
          publish,
        }),
        createUnavailableService<TeachersService>(),
      ),
    } as never);
    expect((result as Response).headers.get("Location")).toBe(
      "/admin/intensivos/i1?falta=teacher,future-start",
    );
  });

  it("keeps every typed block and puts each project error on its own field on a 422", async () => {
    const create = vi.fn(() =>
      Promise.resolve({
        ok: false as const,
        error: {
          kind: "invalid" as const,
          issues: [
            { field: "project1Name", code: "required" as const },
            { field: "project1Deposit", code: "exceeds-price" as const },
          ],
        },
      }),
    ) as unknown as IntensivesService["create"];

    const result = await action({
      request: post({
        ...FIELDS,
        project1Name: "",
        project1Price: "1000",
        project1Deposit: "2000",
        project1ImageAssetId: "img-9",
        project1ImageSrc: "/imagenes/img-9.webp",
        project1ImageAlt: "Un plato",
        project1MaterialVariant0: "v-arcilla",
        project1MaterialQuantity0: "4",
      }),
      params: {},
      context: context(
        withOverrides(createUnavailableService<IntensivesService>(), {
          create,
        }),
        createUnavailableService<TeachersService>(),
      ),
    } as never);

    expect(result).toMatchObject({
      init: { status: 422 },
      data: {
        projects: [
          { name: "Taza de torno", price: "30000", deposit: "10000" },
          {
            name: "",
            price: "1000",
            deposit: "2000",
            image: {
              assetId: "img-9",
              src: "/imagenes/img-9.webp",
              alt: "Un plato",
            },
          },
        ],
        errors: {
          project1Name: "Completá este campo.",
          project1Deposit: "No puede superar el precio.",
        },
      },
    });
    const errors = (result as { data: { errors: Record<string, string> } }).data
      .errors;
    expect(Object.keys(errors).sort()).toEqual([
      "project1Deposit",
      "project1Name",
    ]);
  });

  it("keeps every posted field and gallery image on a 422", async () => {
    const create = vi.fn(() =>
      Promise.resolve({
        ok: false as const,
        error: {
          kind: "invalid" as const,
          issues: [{ field: "name", code: "required" as const }],
        },
      }),
    ) as unknown as IntensivesService["create"];
    const result = await action({
      request: new Request(
        "https://panel.example.test/admin/intensivos/nuevo",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Origin: "https://panel.example.test",
          },
          body: formFields({ ...FIELDS, name: "  " }),
        },
      ),
      params: {},
      context: context(
        withOverrides(createUnavailableService<IntensivesService>(), {
          create,
        }),
        createUnavailableService<TeachersService>(),
      ),
    } as never);
    expect(result).toMatchObject({
      init: { status: 422 },
      data: {
        values: {
          name: "  ",
          images: [
            { assetId: "img-1", alt: "Una taza" },
            { assetId: "img-2", alt: "Una mesa" },
          ],
        },
      },
    });
  });

  it("denies both loader and action before any service call", async () => {
    const list = vi.fn();
    const create = vi.fn();
    const teachers = withOverrides(
      createUnavailableService<TeachersService>(),
      {
        list: list as TeachersService["list"],
      },
    );
    const intensives = withOverrides(
      createUnavailableService<IntensivesService>(),
      {
        create: create as IntensivesService["create"],
      },
    );
    await expect(
      thrownStatus(() =>
        loader({
          request: getRequest("/admin/intensivos/nuevo"),
          params: {},
          context: context(intensives, teachers, false),
        } as never),
      ),
    ).resolves.toBe(403);
    await expect(
      thrownStatus(() =>
        action({
          request: postRequest("/admin/intensivos/nuevo", { name: "" }),
          params: {},
          context: context(intensives, teachers, false),
        } as never),
      ),
    ).resolves.toBe(403);
    expect(list).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });

  it("reports an unavailable intensive service", async () => {
    await expect(
      thrownStatus(() =>
        action({
          request: postRequest("/admin/intensivos/nuevo", { name: "" }),
          params: {},
          context: context(
            createUnavailableService<IntensivesService>(),
            createUnavailableService<TeachersService>(),
          ),
        } as never),
      ),
    ).resolves.toBe(503);
  });
});
