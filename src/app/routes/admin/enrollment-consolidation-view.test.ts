import { describe, expect, it, vi } from "vitest";
import { err, Money, ok } from "~/modules/_shared";
import {
  createUnavailableAdminEnrollmentService,
  createUnavailableSupplierConsolidationService,
  type AdminEnrollmentUseCases,
  type DeliveryOrder,
  type SupplierConsolidation,
  type SupplierConsolidationUseCases,
} from "~/modules/enrollments";
import {
  adminContext,
  getRequest,
  ORIGIN,
  postRequest,
  thrownStatus,
  withOverrides,
} from "~/testing/admin/route-kit";
import {
  consolidationAction as action,
  loadConsolidation as loader,
} from "./enrollment-consolidation-view";

function pesos(value: number): Money {
  const money = Money.fromCentavos(value * 100);
  if (!money.ok) throw new Error("invalid test money");
  return money.value;
}

const consolidation: SupplierConsolidation = {
  suppliers: [
    {
      supplierId: "s1",
      supplierName: "Papelería Sur",
      materials: [
        {
          materialName: "Arcilla",
          variantLabel: "Grande",
          quantity: 3,
          total: pesos(3_000),
          forWhom: [
            {
              student: "Ana Pérez",
              workshop: "Cerámica",
              detail: "Lunes 18:00",
              quantity: 2,
            },
            {
              student: "Bea Gómez",
              workshop: "Cerámica",
              detail: null,
              quantity: 1,
            },
          ],
        },
      ],
      total: pesos(3_000),
      summary: "Pedido a Papelería Sur\n- Arcilla Grande x3",
      pendingRequestOrderIds: ["o1", "o2"],
    },
  ],
  grandTotal: pesos(3_000),
};

type Consolidate = SupplierConsolidationUseCases["consolidate"];
type Deliveries = SupplierConsolidationUseCases["deliveries"];
type Bulk = AdminEnrollmentUseCases["markMaterialsRequestedBulk"];

const deliveryOrder = (overrides: Partial<DeliveryOrder>): DeliveryOrder => ({
  id: "0b8f5c1e-4d3a-4f6b-9a7e-1c2d3e4f5a6b",
  number: "CI-2026-0001",
  status: "materials_requested",
  studentName: "Ana Pérez",
  phoneDigits: "5493515550001",
  workshopName: "Cerámica",
  turnoLabel: "Lunes 18:00",
  lines: [
    {
      materialName: "Arcilla",
      variantLabel: "Grande",
      quantity: 2,
      supplierName: "Papelería Sur",
      unitPrice: pesos(1_000),
    },
    {
      materialName: "Esmalte",
      variantLabel: "Azul",
      quantity: 1,
      supplierName: "Papelería Sur",
      unitPrice: pesos(1_000),
    },
  ],
  ...overrides,
});

function services(overrides: {
  consolidate?: Consolidate;
  deliveries?: Deliveries;
  bulk?: Bulk;
  received?: Bulk;
}) {
  return {
    consolidation: withOverrides(
      createUnavailableSupplierConsolidationService(),
      {
        ...(overrides.consolidate
          ? { consolidate: overrides.consolidate }
          : {}),
        deliveries: overrides.deliveries ?? (() => Promise.resolve(ok([]))),
      },
    ),
    enrollments: withOverrides(createUnavailableAdminEnrollmentService(), {
      ...(overrides.bulk ? { markMaterialsRequestedBulk: overrides.bulk } : {}),
      ...(overrides.received
        ? { markMaterialsReceivedBulk: overrides.received }
        : {}),
    }),
  };
}

function load(
  consolidate: Consolidate,
  path = "/admin/inscripciones/materiales?mes=2026-11",
  admin = true,
  deliveries?: Deliveries,
) {
  return loader({
    request: getRequest(path),
    params: {},
    context: adminContext(
      services({ consolidate, ...(deliveries ? { deliveries } : {}) }),
      { admin },
    ),
  } as never);
}

function submit(
  bulk: Bulk,
  fields: [string, string][],
  options: { admin?: boolean; headers?: Record<string, string> } = {},
  received?: Bulk,
) {
  const request = postRequest(
    "/admin/inscripciones/materiales",
    {},
    options.headers ?? { Origin: ORIGIN },
  );
  const body = new URLSearchParams(fields);
  return action({
    request: new Request(request.url, {
      method: "POST",
      headers: request.headers,
      body,
    }),
    params: {},
    context: adminContext(
      services({ bulk, ...(received ? { received } : {}) }),
      options.admin === undefined ? {} : { admin: options.admin },
    ),
  } as never);
}

describe("admin supplier consolidation loader", () => {
  it("projects what is still to order from any month, with the totals, and the chosen month for the deliveries", async () => {
    const consolidate = vi
      .fn<Consolidate>()
      .mockResolvedValue(ok(consolidation));
    const result = await load(consolidate);

    expect(consolidate).toHaveBeenCalledWith(expect.anything());
    expect(result).toMatchObject({
      period: "2026-11",
      periodLabel: "noviembre 2026",
      grandTotal: "$ 3.000",
      suppliers: [
        {
          supplierId: "s1",
          supplierName: "Papelería Sur",
          materials: [{ label: "Arcilla Grande", quantity: 3 }],
          total: "$ 3.000",
          summary: consolidation.suppliers[0]?.summary,
          orderIds: ["o1", "o2"],
        },
      ],
    });
  });

  it("says who each line is for: the student, her workshop and turno", async () => {
    const result = await load(
      vi.fn<Consolidate>().mockResolvedValue(ok(consolidation)),
    );

    expect(result.suppliers[0]?.materials[0]?.forWhom).toEqual([
      { student: "Ana Pérez", place: "Cerámica · Lunes 18:00", quantity: 2 },
      { student: "Bea Gómez", place: "Cerámica", quantity: 1 },
    ]);
  });

  it("flags the units of an order that is not paid yet, and only those", async () => {
    const result = await load(
      vi.fn<Consolidate>().mockResolvedValue(
        ok({
          ...consolidation,
          suppliers: [
            {
              supplierId: "s1",
              supplierName: "Papelería Sur",
              materials: [
                {
                  materialName: "Arcilla",
                  variantLabel: "Grande",
                  quantity: 3,
                  total: pesos(3_000),
                  forWhom: [
                    {
                      student: "Ana Pérez",
                      workshop: "Cerámica",
                      detail: "Lunes 18:00",
                      quantity: 2,
                    },
                    {
                      student: "Bea Gómez",
                      workshop: "Cerámica",
                      detail: null,
                      quantity: 1,
                      unpaid: true,
                    },
                  ],
                },
              ],
              total: pesos(3_000),
              summary: "Pedido a Papelería Sur",
              pendingRequestOrderIds: ["o1", "o2"],
            },
          ],
        }),
      ),
    );

    expect(result.suppliers[0]?.materials[0]?.forWhom).toStrictEqual([
      { student: "Ana Pérez", place: "Cerámica · Lunes 18:00", quantity: 2 },
      { student: "Bea Gómez", place: "Cerámica", quantity: 1, unpaid: true },
    ]);
  });

  it("lists only monthly lines and counts only orders in Para pedir: teachers bring the workshop materials", async () => {
    const monthly = await load(
      vi.fn<Consolidate>().mockResolvedValue(ok(consolidation)),
    );
    if (!("suppliers" in monthly)) throw new Error("expected data");
    expect(monthly.suppliers[0]?.materials).toStrictEqual([
      {
        label: "Arcilla Grande",
        quantity: 3,
        forWhom: [
          {
            student: "Ana Pérez",
            place: "Cerámica · Lunes 18:00",
            quantity: 2,
          },
          { student: "Bea Gómez", place: "Cerámica", quantity: 1 },
        ],
      },
    ]);
    expect(monthly.suppliers[0]).not.toHaveProperty("workshops");
    expect(monthly.counts.pedir).toBe(2);
  });

  it("defaults the deliveries to the current Córdoba month when none is given", async () => {
    const consolidate = vi
      .fn<Consolidate>()
      .mockResolvedValue(ok({ ...consolidation, suppliers: [] }));
    const deliveries = vi.fn<Deliveries>().mockResolvedValue(ok([]));
    await load(
      consolidate,
      "/admin/inscripciones/materiales",
      true,
      deliveries,
    );

    expect(deliveries).toHaveBeenCalledWith(
      expect.anything(),
      expect.stringMatching(/^\d{4}-\d{2}$/),
    );
  });

  it("shows how many orders were just marked, only for known codes", async () => {
    const consolidate = vi
      .fn<Consolidate>()
      .mockResolvedValue(ok(consolidation));
    const path = "/admin/inscripciones/materiales?mes=2026-11";
    const noticeOf = async (query: string) =>
      (await load(consolidate, path + query)).notice;

    expect(await noticeOf("&ok=requested&n=2")).toEqual({
      kind: "requested",
      count: 2,
    });
    expect(await noticeOf("&ok=received&n=3")).toEqual({
      kind: "received",
      count: 3,
    });
    expect(await noticeOf("&ok=workshop-requested&n=2")).toBeNull();
    expect(await noticeOf("&ok=hacked&n=3")).toBeNull();
    expect(await noticeOf("&ok=received&n=-1")).toBeNull();
    expect(await noticeOf("&ok=received&n=abc")).toBeNull();
  });

  it("projects each student order with her own lines and WhatsApp link", async () => {
    const deliveries = vi.fn<Deliveries>().mockResolvedValue(
      ok([
        deliveryOrder({}),
        deliveryOrder({
          id: "1c9a6d2f-5e4b-4a7c-8b8f-2d3e4f5a6b7c",
          studentName: "Bea Gómez",
          phoneDigits: "",
          lines: [
            {
              materialName: "Pincel",
              variantLabel: "Fino",
              quantity: 3,
              supplierName: "Papelería Sur",
              unitPrice: pesos(1_000),
            },
          ],
        }),
        deliveryOrder({
          id: "2d0b7e30-6f5c-4b8d-9c90-3e4f5a6b7c8d",
          status: "materials_received",
          studentName: "Cata Díaz",
        }),
        // A paid order still to request belongs to the record, not to the cards.
        deliveryOrder({
          id: "3e1c8f41-7a6d-4c9e-8da1-4f5a6b7c8d9e",
          status: "paid",
          studentName: "Dora Paga",
        }),
      ]),
    );
    const result = await load(
      vi.fn<Consolidate>().mockResolvedValue(ok(consolidation)),
      "/admin/inscripciones/materiales?mes=2026-11&seccion=entregar",
      true,
      deliveries,
    );

    expect(deliveries).toHaveBeenCalledWith(expect.anything(), "2026-11");
    expect(result.toDeliver).toEqual([
      {
        id: "0b8f5c1e-4d3a-4f6b-9a7e-1c2d3e4f5a6b",
        studentName: "Ana Pérez",
        detail: "Cerámica · Lunes 18:00",
        lines: [
          { label: "Arcilla Grande", quantity: 2 },
          { label: "Esmalte Azul", quantity: 1 },
        ],
        whatsappHref: expect.stringContaining(
          "https://wa.me/5493515550001",
        ) as string,
      },
      {
        id: "1c9a6d2f-5e4b-4a7c-8b8f-2d3e4f5a6b7c",
        studentName: "Bea Gómez",
        detail: "Cerámica · Lunes 18:00",
        lines: [{ label: "Pincel Fino", quantity: 3 }],
        whatsappHref: undefined,
      },
    ]);
    expect(result.delivered.map((card) => card.studentName)).toEqual([
      "Cata Díaz",
    ]);
    expect(result.counts).toEqual({ pedir: 2, entregar: 2 });
  });

  it("hands over a material sale from the same list, named as a sale of its workshop", async () => {
    const deliveries = vi.fn<Deliveries>().mockResolvedValue(
      ok([
        deliveryOrder({
          id: "4f2d9052-8b7e-4dae-9eb2-5a6b7c8d9eaf",
          kind: "material_sale",
          status: "materials_requested",
          studentName: "Ana Pérez",
        }),
      ]),
    );

    const result = await load(
      vi.fn<Consolidate>().mockResolvedValue(ok(consolidation)),
      "/admin/inscripciones/materiales?mes=2026-11&seccion=entregar",
      true,
      deliveries,
    );

    expect(result.toDeliver).toMatchObject([
      { studentName: "Ana Pérez", detail: "Venta de materiales · Cerámica" },
    ]);
  });

  it("hands over a paid order whose lines all come from stock, marked as such, and leaves paid supplier orders out", async () => {
    const stockLine = (source: "stock" | "supplier") => ({
      materialName: "Arcilla",
      variantLabel: "Grande",
      quantity: 2,
      supplierName: "Papelería Sur",
      unitPrice: pesos(1_000),
      source,
    });
    const deliveries = vi.fn<Deliveries>().mockResolvedValue(
      ok([
        deliveryOrder({
          id: "4f2d9052-8b7e-4daf-9eb2-5a6b7c8d9eaf",
          status: "paid",
          studentName: "Eva Stock",
          lines: [stockLine("stock")],
        }),
        deliveryOrder({
          id: "5a3e0163-9c8f-4eb0-8fc3-6b7c8d9eafb0",
          status: "paid",
          studentName: "Fina Mixta",
          lines: [stockLine("stock"), stockLine("supplier")],
        }),
        deliveryOrder({
          id: "6b4f1274-ad90-4fc1-9ad4-7c8d9eafb0c1",
          status: "materials_requested",
          studentName: "Gina Pedida",
          lines: [stockLine("stock"), stockLine("supplier")],
        }),
      ]),
    );

    const result = await load(
      vi.fn<Consolidate>().mockResolvedValue(ok(consolidation)),
      "/admin/inscripciones/materiales?mes=2026-11&seccion=entregar",
      true,
      deliveries,
    );

    expect(
      result.toDeliver.map((card) => [card.studentName, card.fromStock]),
    ).toEqual([
      ["Eva Stock", true],
      ["Gina Pedida", undefined],
    ]);
    expect(result.counts.entregar).toBe(2);
  });

  it.each([
    ["denied", 403],
    ["unavailable", 503],
    ["invalid", 400],
  ] as const)("fails closed when deliveries are %s", async (kind, status) => {
    const deliveries = vi.fn<Deliveries>().mockResolvedValue(err({ kind }));

    expect(
      await thrownStatus(() =>
        load(
          vi.fn<Consolidate>().mockResolvedValue(ok(consolidation)),
          undefined,
          true,
          deliveries,
        ),
      ),
    ).toBe(status);
  });

  it("returns no data to a request that is not an admin", async () => {
    const consolidate = vi.fn<Consolidate>();

    expect(
      await thrownStatus(() =>
        load(consolidate, "/admin/inscripciones/materiales", false),
      ),
    ).toBe(403);
    expect(consolidate).not.toHaveBeenCalled();
  });

  it.each([
    ["denied", 403],
    ["unavailable", 503],
    ["invalid", 400],
  ] as const)("fails closed on %s", async (kind, status) => {
    const consolidate = vi.fn<Consolidate>().mockResolvedValue(err({ kind }));

    expect(await thrownStatus(() => load(consolidate))).toBe(status);
  });
});

describe("admin supplier consolidation action", () => {
  const allOk = (ids: readonly string[]) =>
    ids.map((orderId) => ({ orderId, result: ok(undefined) }));

  it("marks the chosen orders as requested and goes back to the month", async () => {
    const bulk = vi.fn<Bulk>((_, ids) => Promise.resolve(allOk(ids)));
    const result = await submit(bulk, [
      ["intent", "mark-requested"],
      ["mes", "2026-11"],
      ["orderId", "0b8f5c1e-4d3a-4f6b-9a7e-1c2d3e4f5a6b"],
      ["orderId", "1c9a6d2f-5e4b-4a7c-8b8f-2d3e4f5a6b7c"],
    ]);

    expect(bulk).toHaveBeenCalledWith(expect.anything(), [
      "0b8f5c1e-4d3a-4f6b-9a7e-1c2d3e4f5a6b",
      "1c9a6d2f-5e4b-4a7c-8b8f-2d3e4f5a6b7c",
    ]);
    expect((result as Response).headers.get("Location")).toBe(
      "/admin/materiales?mes=2026-11&ok=requested&n=2#para-pedir",
    );
  });

  it("reports each order that could not move and keeps the rest", async () => {
    const bulk = vi.fn<Bulk>(() =>
      Promise.resolve([
        { orderId: "o1", result: ok(undefined) },
        {
          orderId: "o2",
          result: err({
            kind: "illegal-transition" as const,
            from: "cancelled" as const,
            to: "materials_requested" as const,
          }),
        },
      ]),
    );
    const result = await submit(bulk, [
      ["intent", "mark-requested"],
      ["mes", "2026-11"],
      ["orderId", "0b8f5c1e-4d3a-4f6b-9a7e-1c2d3e4f5a6b"],
      ["orderId", "1c9a6d2f-5e4b-4a7c-8b8f-2d3e4f5a6b7c"],
    ]);

    expect(result).toMatchObject({
      init: { status: 409 },
      data: {
        formError:
          "Se marcaron 1 de 2 pedidos. Esa acción no está disponible para el estado actual del pedido.",
      },
    });
  });

  it("drops ids that are not uuids before marking anything", async () => {
    const bulk = vi.fn<Bulk>((_, ids) => Promise.resolve(allOk(ids)));
    await submit(bulk, [
      ["intent", "mark-requested"],
      ["mes", "2026-11"],
      ["orderId", "not-a-uuid"],
      ["orderId", "0b8f5c1e-4d3a-4f6b-9a7e-1c2d3e4f5a6b"],
    ]);

    expect(bulk).toHaveBeenCalledWith(expect.anything(), [
      "0b8f5c1e-4d3a-4f6b-9a7e-1c2d3e4f5a6b",
    ]);
  });

  it("answers 400 to a post whose body is not a form", async () => {
    const result = await thrownStatus(() =>
      action({
        request: new Request(`${ORIGIN}/admin/inscripciones/materiales`, {
          method: "POST",
          headers: { Origin: ORIGIN, "Content-Type": "application/json" },
          body: "{}",
        }),
        params: {},
        context: adminContext(services({ bulk: vi.fn<Bulk>() })),
      } as never),
    );

    expect(result).toBe(400);
  });

  it("asks for at least one order", async () => {
    const bulk = vi.fn<Bulk>();
    const result = await submit(bulk, [
      ["intent", "mark-requested"],
      ["mes", "2026-11"],
    ]);

    expect(result).toMatchObject({
      init: { status: 422 },
      data: { formError: "No hay pedidos para marcar." },
    });
    expect(bulk).not.toHaveBeenCalled();
  });

  it("refuses a cross-origin post and a non-admin without touching orders", async () => {
    const bulk = vi.fn<Bulk>();
    const fields: [string, string][] = [
      ["intent", "mark-requested"],
      ["mes", "2026-11"],
      ["orderId", "0b8f5c1e-4d3a-4f6b-9a7e-1c2d3e4f5a6b"],
    ];

    expect(
      await thrownStatus(() =>
        submit(bulk, fields, { headers: { Origin: "https://evil.test" } }),
      ),
    ).toBe(403);
    expect(
      await thrownStatus(() => submit(bulk, fields, { admin: false })),
    ).toBe(403);
    expect(bulk).not.toHaveBeenCalled();
  });

  describe("mark-received", () => {
    const a = "0b8f5c1e-4d3a-4f6b-9a7e-1c2d3e4f5a6b";
    const b = "1c9a6d2f-5e4b-4a7c-8b8f-2d3e4f5a6b7c";

    it("marks the chosen orders as received and goes back to Para entregar", async () => {
      const received = vi.fn<Bulk>((_, ids) => Promise.resolve(allOk(ids)));
      const requested = vi.fn<Bulk>();
      const result = await submit(
        requested,
        [
          ["intent", "mark-received"],
          ["mes", "2026-11"],
          ["seccion", "entregar"],
          ["orderId", a],
          ["orderId", b],
          ["orderId", a],
        ],
        {},
        received,
      );

      expect(received).toHaveBeenCalledWith(expect.anything(), [a, b]);
      expect(requested).not.toHaveBeenCalled();
      expect((result as Response).headers.get("Location")).toBe(
        "/admin/materiales?mes=2026-11&ok=received&n=2#para-entregar",
      );
    });

    it("reports the orders that could not move and keeps the rest", async () => {
      const received = vi.fn<Bulk>(() =>
        Promise.resolve([
          { orderId: a, result: ok(undefined) },
          {
            orderId: b,
            result: err({
              kind: "illegal-transition" as const,
              from: "materials_received" as const,
              to: "materials_received" as const,
            }),
          },
        ]),
      );
      const result = await submit(
        vi.fn<Bulk>(),
        [
          ["intent", "mark-received"],
          ["mes", "2026-11"],
          ["orderId", a],
          ["orderId", b],
        ],
        {},
        received,
      );

      expect(result).toMatchObject({
        init: { status: 409 },
        data: {
          formError:
            "Se marcaron 1 de 2 pedidos. Esa acción no está disponible para el estado actual del pedido.",
        },
      });
    });

    it("asks for at least one order and refuses non-admins", async () => {
      const received = vi.fn<Bulk>();

      expect(
        await submit(
          vi.fn<Bulk>(),
          [
            ["intent", "mark-received"],
            ["mes", "2026-11"],
          ],
          {},
          received,
        ),
      ).toMatchObject({ init: { status: 422 } });
      expect(
        await thrownStatus(() =>
          submit(
            vi.fn<Bulk>(),
            [
              ["intent", "mark-received"],
              ["orderId", a],
            ],
            { admin: false },
            received,
          ),
        ),
      ).toBe(403);
      expect(received).not.toHaveBeenCalled();
    });
  });

  it("answers 400 to an unknown intent, the old workshop mark included", async () => {
    const bulk = vi.fn<Bulk>();
    for (const intent of ["delete", "mark-workshop-requested"])
      expect(
        await thrownStatus(() =>
          submit(bulk, [
            ["intent", intent],
            ["workshopId", "2d0a7e3b-6f5c-4b8d-9c9a-3e4f5a6b7c8d"],
            ["supplierId", "3e1b8f4c-7a6d-4c9e-8dab-4f5a6b7c8d9e"],
          ]),
        ),
      ).toBe(400);
    expect(bulk).not.toHaveBeenCalled();
  });
});

describe("admin supplier consolidation action: one Ya lo pedí per supplier", () => {
  const order1 = "0b8f5c1e-4d3a-4f6b-9a7e-1c2d3e4f5a6b";
  const order2 = "1c9a6d2f-5e4b-4a7c-8b8f-2d3e4f5a6b7c";
  const workshop = "2d0a7e3b-6f5c-4b8d-9c9a-3e4f5a6b7c8d";
  const supplier = "3e1b8f4c-7a6d-4c9e-8dab-4f5a6b7c8d9e";
  const allOk = (ids: readonly string[]) =>
    ids.map((orderId) => ({ orderId, result: ok(undefined) }));

  function submitSupplier(
    fields: [string, string][],
    overrides: { bulk?: Bulk },
    admin?: boolean,
  ) {
    const request = postRequest("/admin/materiales", {});
    return action({
      request: new Request(request.url, {
        method: "POST",
        headers: request.headers,
        body: new URLSearchParams([
          ["intent", "mark-supplier-requested"],
          ["mes", "2026-11"],
          ["supplierId", supplier],
          ...fields,
        ]),
      }),
      params: {},
      context: adminContext(
        services(overrides),
        admin === undefined ? {} : { admin },
      ),
    } as never);
  }

  it("marks the monthly orders of the supplier in one press and counts them", async () => {
    const bulk = vi.fn<Bulk>((_, ids) => Promise.resolve(allOk(ids)));

    const result = await submitSupplier(
      [
        ["orderId", order1],
        ["orderId", order2],
        ["returnTo", "/admin/materiales?mes=2026-11"],
        ["anchor", `pedir-${supplier}`],
      ],
      { bulk },
    );

    expect(bulk).toHaveBeenCalledExactlyOnceWith(expect.anything(), [
      order1,
      order2,
    ]);
    expect((result as Response).headers.get("Location")).toBe(
      `/admin/materiales?mes=2026-11&ok=requested&n=2#pedir-${supplier}`,
    );
  });

  it("reports what could not move, keeps the rest and stays on the page", async () => {
    const bulk = vi.fn<Bulk>(() =>
      Promise.resolve([
        { orderId: order1, result: ok(undefined) },
        { orderId: order2, result: err({ kind: "turno-full" }) },
      ] as never),
    );
    const result = (await submitSupplier(
      [
        ["orderId", order1],
        ["orderId", order2],
      ],
      { bulk },
    )) as { data: { formError: string }; init: { status: number } };
    expect(result.init.status).toBe(409);
    expect(result.data.formError).toContain("Se marcaron 1");
    expect(result.data.formError).toContain("El turno está completo");
  });

  it("asks for at least one order, even when an old page posts a workshop", async () => {
    const bulk = vi.fn<Bulk>();
    for (const fields of [[], [["workshopId", workshop]]] as [
      string,
      string,
    ][][]) {
      const result = (await submitSupplier(fields, { bulk })) as {
        init: { status: number };
      };
      expect(result.init.status).toBe(422);
    }
    expect(bulk).not.toHaveBeenCalled();
  });

  it("answers 403 to a non-admin without touching orders", async () => {
    const bulk = vi.fn<Bulk>();
    expect(
      await thrownStatus(() =>
        submitSupplier([["orderId", order1]], { bulk }, false),
      ),
    ).toBe(403);
    expect(bulk).not.toHaveBeenCalled();
  });
});
