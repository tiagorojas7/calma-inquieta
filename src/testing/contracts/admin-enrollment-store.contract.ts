import { describe, expect, it } from "vitest";
import { Money } from "~/modules/_shared";
import type { AdminEnrollmentStore } from "~/modules/enrollments/application/admin-enrollment-store";
import type {
  AuditEntry,
  OrderDraft,
  StoredOrder,
} from "~/modules/enrollments/application/enrollment-repository";

const pesos = (amount: number) => {
  const result = Money.fromCentavos(amount * 100);
  if (!result.ok) throw new Error("contract money fixture");
  return result.value;
};

const actor = { email: "admin@example.com" };
const now = new Date("2026-10-31T15:00:00Z");
const paidAt = new Date("2026-10-30T15:00:00Z");

export interface AdminEnrollmentStoreContractHarness {
  readonly store: AdminEnrollmentStore;
  readonly capacity: number;
  createOrder(overrides?: Partial<OrderDraft>): Promise<StoredOrder>;
  seatCount(order: StoredOrder): Promise<number>;
  audit(order: StoredOrder): Promise<readonly AuditEntry[]>;
  /** The stock of the one variant every fixture line points at. */
  readonly fixtureStock: {
    seed(units: number): Promise<void>;
    onHand(): Promise<number>;
  };
  /** A test-only fixture that fails after claiming a seat during confirmation. */
  failingAfterSeatMutation(): Promise<AdminEnrollmentStoreContractHarness>;
}

const confirm = (
  store: AdminEnrollmentStore,
  order: StoredOrder,
  note = "bank transfer",
) =>
  store.confirm({
    orderId: order.id,
    amount: order.total,
    paidAt,
    note,
    actor,
    now,
  });

type CancelInput = Parameters<AdminEnrollmentStore["cancel"]>[0];

/** A refund of the whole payment, dated the day of the contract clock. */
const fullRefund = (
  order: StoredOrder,
): NonNullable<CancelInput["refund"]> => ({
  amount: order.total,
  refundedOn: "2026-10-31",
  note: "returned in cash",
});

const cancel = (
  store: AdminEnrollmentStore,
  order: StoredOrder,
  refund?: CancelInput["refund"],
) =>
  store.cancel({
    orderId: order.id,
    reason: "changed plans",
    ...(refund === undefined ? {} : { refund }),
    actor,
    now,
  });

const materialLine = (
  source: "stock" | "supplier",
  quantity: number,
): OrderDraft["lines"][number] => ({
  materialId: "m-1",
  variantId: "v-1",
  materialName: "Clay",
  variantLabel: source === "stock" ? "Stocked" : "Ordered",
  unitPrice: pesos(1),
  quantity,
  supplierId: "supplier-1",
  supplierName: "Supplier",
  source,
  unitCost: pesos(1),
});

/** An order whose materials come from stock, from the supplier, or both. */
const withMaterials = (
  harness: AdminEnrollmentStoreContractHarness,
  lines: readonly OrderDraft["lines"][number][],
) => {
  const materials = lines.reduce((sum, line) => sum + line.quantity, 0);
  return harness.createOrder({
    lines,
    materialsTotal: pesos(materials),
    total: pesos(58_000 + materials),
  });
};

/** Behavior every transactional admin enrollment store implementation must share. */
export function runAdminEnrollmentStoreContract(
  setup: () =>
    | Promise<AdminEnrollmentStoreContractHarness>
    | AdminEnrollmentStoreContractHarness,
): void {
  describe("AdminEnrollmentStore contract", () => {
    it("confirms a pending order atomically with payment, audit, and seat counter", async () => {
      const harness = await setup();
      const order = await harness.createOrder();

      await expect(confirm(harness.store, order)).resolves.toEqual({
        ok: true,
        value: { kind: "confirmed" },
      });
      await expect(harness.seatCount(order)).resolves.toBe(1);
      await expect(harness.store.detail(order.id)).resolves.toMatchObject({
        ok: true,
        value: {
          status: "paid",
          paidAt,
          paidAmount: order.total,
          confirmedBy: actor.email,
          paymentNote: "bank transfer",
        },
      });
      await expect(harness.audit(order)).resolves.toEqual([
        expect.objectContaining({ to: "pending_confirmation" }),
        {
          at: now,
          actor: actor.email,
          from: "pending_confirmation",
          to: "paid",
          note: "bank transfer",
        },
      ]);
    });

    it("confirms a free order with a $0 payment and still claims the seat", async () => {
      const harness = await setup();
      const order = await harness.createOrder({
        fee: pesos(0),
        total: pesos(0),
      });

      await expect(confirm(harness.store, order)).resolves.toEqual({
        ok: true,
        value: { kind: "confirmed" },
      });
      await expect(harness.seatCount(order)).resolves.toBe(1);
      const detail = await harness.store.detail(order.id);
      expect(detail).toMatchObject({
        ok: true,
        value: { status: "paid", paidAt, confirmedBy: actor.email },
      });
      if (!detail.ok) throw new Error("expected detail");
      expect(detail.value.paidAmount?.isZero()).toBe(true);
    });

    it("makes repeat confirmation idempotent", async () => {
      const harness = await setup();
      const order = await harness.createOrder();
      await confirm(harness.store, order);
      const audit = await harness.audit(order);

      await expect(confirm(harness.store, order)).resolves.toEqual({
        ok: true,
        value: { kind: "already-confirmed" },
      });
      await expect(harness.seatCount(order)).resolves.toBe(1);
      await expect(harness.audit(order)).resolves.toEqual(audit);
    });

    it("leaves order and audit unchanged when the turno is full", async () => {
      const harness = await setup();
      const first = await harness.createOrder();
      const full = await harness.createOrder({
        student: {
          fullName: "Full Turno",
          email: "full@example.com",
          phoneDigits: "5493515559999",
        },
      });
      await confirm(harness.store, first);
      if (harness.capacity > 1) {
        const second = await harness.createOrder({
          student: {
            fullName: "Second Seat",
            email: "second@example.com",
            phoneDigits: "5493515559998",
          },
        });
        await confirm(harness.store, second);
      }
      const audit = await harness.audit(full);

      await expect(confirm(harness.store, full)).resolves.toEqual({
        ok: false,
        error: { kind: "turno-full" },
      });
      await expect(harness.store.detail(full.id)).resolves.toMatchObject({
        ok: true,
        value: { status: "pending_confirmation" },
      });
      await expect(harness.audit(full)).resolves.toEqual(audit);
      await expect(harness.seatCount(full)).resolves.toBe(harness.capacity);
    });

    it("does not release a seat for a pending cancellation and retains payment evidence after a paid cancellation", async () => {
      const harness = await setup();
      const pending = await harness.createOrder();

      await expect(cancel(harness.store, pending)).resolves.toEqual({
        ok: true,
        value: { kind: "cancelled" },
      });
      await expect(harness.seatCount(pending)).resolves.toBe(0);

      const paid = await harness.createOrder({
        student: {
          fullName: "Paid Student",
          email: "paid@example.com",
          phoneDigits: "5493515559997",
        },
      });
      await confirm(harness.store, paid, "cash");
      await expect(
        cancel(harness.store, paid, fullRefund(paid)),
      ).resolves.toEqual({
        ok: true,
        value: { kind: "cancelled" },
      });
      await expect(harness.seatCount(paid)).resolves.toBe(0);
      await expect(harness.store.detail(paid.id)).resolves.toMatchObject({
        ok: true,
        value: {
          status: "cancelled",
          paidAt,
          paidAmount: paid.total,
          confirmedBy: actor.email,
          paymentNote: "cash",
        },
      });
    });

    it("records no refund when a pending order is cancelled", async () => {
      const harness = await setup();
      const pending = await harness.createOrder();

      await cancel(harness.store, pending);

      const detail = await harness.store.detail(pending.id);
      expect(detail.ok && detail.value.refund).toBeUndefined();
    });

    it.each([
      ["paid", []],
      ["materials_requested", ["materials_requested"]],
      ["materials_received", ["materials_requested", "materials_received"]],
    ] as const)(
      "cancels a %s order, releases its seat once and records the refund beside the payment",
      async (_state, steps) => {
        const harness = await setup();
        const order = await harness.createOrder({
          lines: [
            {
              materialId: "m-1",
              variantId: "v-1",
              materialName: "Clay",
              variantLabel: "Large",
              unitPrice: pesos(1),
              quantity: 1,
              supplierId: "supplier-1",
              supplierName: "Supplier",
            },
          ],
          materialsTotal: pesos(1),
          total: pesos(58001),
        });
        await confirm(harness.store, order);
        for (const to of steps)
          await harness.store.markMaterials({
            orderId: order.id,
            to,
            actor,
            now,
          });
        await expect(harness.seatCount(order)).resolves.toBe(1);

        await expect(
          cancel(harness.store, order, {
            amount: pesos(58000),
            refundedOn: "2026-10-31",
            note: "materials stay with the student",
          }),
        ).resolves.toEqual({ ok: true, value: { kind: "cancelled" } });
        await expect(
          cancel(harness.store, order, fullRefund(order)),
        ).resolves.toEqual({ ok: true, value: { kind: "already-cancelled" } });

        await expect(harness.seatCount(order)).resolves.toBe(0);
        await expect(harness.store.detail(order.id)).resolves.toMatchObject({
          ok: true,
          value: {
            status: "cancelled",
            paidAt,
            paidAmount: order.total,
            refund: {
              amount: pesos(58000),
              refundedAt: new Date("2026-10-31T03:00:00.000Z"),
              note: "materials stay with the student",
              refundedBy: actor.email,
            },
          },
        });
        const trail = await harness.audit(order);
        expect(trail.filter((entry) => entry.to === "cancelled")).toEqual([
          expect.objectContaining({
            actor: actor.email,
            note: "changed plans",
          }),
        ]);
      },
    );

    it("accepts a refund of nothing and keeps the payment as history", async () => {
      const harness = await setup();
      const order = await harness.createOrder();
      await confirm(harness.store, order);

      await cancel(harness.store, order, {
        amount: pesos(0),
        refundedOn: "2026-10-30",
      });

      const detail = await harness.store.detail(order.id);
      expect(detail.ok && detail.value.refund).toEqual({
        amount: pesos(0),
        refundedAt: new Date("2026-10-30T03:00:00.000Z"),
        refundedBy: actor.email,
      });
      expect(detail.ok && detail.value.paidAmount).toEqual(order.total);
    });

    it.each([
      [
        "above what was paid",
        { amount: pesos(58001), refundedOn: "2026-10-31" },
        "amount",
        "above-paid",
      ],
      [
        "in the future",
        { amount: pesos(1), refundedOn: "2026-11-01" },
        "refundedOn",
        "future-date",
      ],
      [
        "before the payment",
        { amount: pesos(1), refundedOn: "2026-10-29" },
        "refundedOn",
        "before-payment",
      ],
      ["missing for a paid order", undefined, "amount", "required"],
    ] as const)(
      "refuses a refund %s and leaves the paid order untouched",
      async (_label, refund, field, code) => {
        const harness = await setup();
        const order = await harness.createOrder();
        await confirm(harness.store, order);
        const trail = await harness.audit(order);

        await expect(cancel(harness.store, order, refund)).resolves.toEqual({
          ok: false,
          error: { kind: "invalid-refund", field, code },
        });

        await expect(harness.seatCount(order)).resolves.toBe(1);
        await expect(harness.audit(order)).resolves.toEqual(trail);
        await expect(harness.store.detail(order.id)).resolves.toMatchObject({
          ok: true,
          value: { status: "paid" },
        });
      },
    );

    it("refuses a refund on a pending order", async () => {
      const harness = await setup();
      const order = await harness.createOrder();

      await expect(
        cancel(harness.store, order, {
          amount: pesos(0),
          refundedOn: "2026-10-31",
        }),
      ).resolves.toEqual({
        ok: false,
        error: {
          kind: "invalid-refund",
          field: "amount",
          code: "not-refundable",
        },
      });
      await expect(harness.store.detail(order.id)).resolves.toMatchObject({
        ok: true,
        value: { status: "pending_confirmation" },
      });
    });

    it("makes repeat cancellation idempotent", async () => {
      const harness = await setup();
      const order = await harness.createOrder();
      await confirm(harness.store, order);
      await cancel(harness.store, order, fullRefund(order));
      const audit = await harness.audit(order);

      await expect(
        cancel(harness.store, order, fullRefund(order)),
      ).resolves.toEqual({
        ok: true,
        value: { kind: "already-cancelled" },
      });
      await expect(harness.seatCount(order)).resolves.toBe(0);
      await expect(harness.audit(order)).resolves.toEqual(audit);
    });

    it("transitions materials with audit rows and writes no audit for illegal transitions", async () => {
      const harness = await setup();
      const order = await harness.createOrder({
        lines: [
          {
            materialId: "m-1",
            variantId: "v-1",
            materialName: "Clay",
            variantLabel: "Large",
            unitPrice: pesos(1),
            quantity: 1,
            supplierId: "supplier-1",
            supplierName: "Supplier",
          },
        ],
        materialsTotal: pesos(1),
        total: pesos(58001),
      });
      await confirm(harness.store, order);

      await expect(
        harness.store.markMaterials({
          orderId: order.id,
          to: "materials_requested",
          actor,
          now,
        }),
      ).resolves.toEqual({ ok: true, value: undefined });
      await expect(
        harness.store.markMaterials({
          orderId: order.id,
          to: "materials_received",
          actor,
          now,
        }),
      ).resolves.toEqual({ ok: true, value: undefined });
      const audit = await harness.audit(order);
      await expect(
        harness.store.markMaterials({
          orderId: order.id,
          to: "materials_requested",
          actor,
          now,
        }),
      ).resolves.toEqual({
        ok: false,
        error: {
          kind: "illegal-transition",
          from: "materials_received",
          to: "materials_requested",
        },
      });
      await expect(harness.audit(order)).resolves.toEqual(audit);
    });

    it("keeps list and detail projections in parity", async () => {
      const harness = await setup();
      const order = await harness.createOrder();

      await expect(harness.store.list({})).resolves.toMatchObject({
        page: 1,
        pageSize: 50,
        items: [
          {
            number: order.number,
            studentName: order.student.fullName,
            phoneDigits: order.student.phoneDigits,
            workshopName: order.workshopName,
            period: order.period,
            turnoLabel: order.turnoLabel,
            status: order.status,
            total: order.total,
          },
        ],
      });
      await expect(harness.store.detail(order.id)).resolves.toMatchObject({
        ok: true,
        value: {
          number: order.number,
          status: order.status,
          total: order.total,
          student: order.student,
        },
      });
    });

    it("rolls back order, counter, and audit when confirmation fails after the seat mutation", async () => {
      const configured = await setup();
      const harness = await configured.failingAfterSeatMutation();
      const order = await harness.createOrder();
      const audit = await harness.audit(order);

      await expect(confirm(harness.store, order)).resolves.toEqual({
        ok: false,
        error: { kind: "unavailable" },
      });
      await expect(harness.seatCount(order)).resolves.toBe(0);
      await expect(harness.audit(order)).resolves.toEqual(audit);
      await expect(harness.store.detail(order.id)).resolves.toMatchObject({
        ok: true,
        value: { status: "pending_confirmation" },
      });
    });

    it("consumes one seat for concurrent duplicate confirmation", async () => {
      const harness = await setup();
      const order = await harness.createOrder();

      await expect(
        Promise.all([
          confirm(harness.store, order),
          confirm(harness.store, order),
        ]),
      ).resolves.toEqual(
        expect.arrayContaining([
          { ok: true, value: { kind: "confirmed" } },
          { ok: true, value: { kind: "already-confirmed" } },
        ]),
      );
      await expect(harness.seatCount(order)).resolves.toBe(1);
      await expect(harness.audit(order)).resolves.toHaveLength(2);
    });

    it("keeps cancel and confirm on one order synchronized", async () => {
      const harness = await setup();
      const order = await harness.createOrder();
      await confirm(harness.store, order);

      const results = await Promise.all([
        cancel(harness.store, order, fullRefund(order)),
        confirm(harness.store, order),
      ]);

      expect(results).toContainEqual({
        ok: true,
        value: { kind: "cancelled" },
      });
      const confirmation = results.find(
        (result) => !(result.ok && result.value.kind === "cancelled"),
      );
      if (!confirmation) throw new Error("missing concurrent confirmation");
      if (confirmation.ok) {
        expect(confirmation.value).toEqual({ kind: "already-confirmed" });
      } else {
        expect(confirmation.error).toEqual({
          kind: "illegal-transition",
          from: "cancelled",
          to: "paid",
        });
      }
      await expect(harness.seatCount(order)).resolves.toBe(0);
      await expect(harness.store.detail(order.id)).resolves.toMatchObject({
        ok: true,
        value: { status: "cancelled" },
      });
    });

    it("lists the supplier lines still to order, from any month: paid ones and unpaid ones not marked as ordered", async () => {
      const harness = await setup();
      const materialLine = (materialName: string, quantity: number) => ({
        materialId: "m-1",
        variantId: "v-1",
        materialName,
        variantLabel: "Grande",
        unitPrice: pesos(1_000),
        quantity,
        supplierId: "supplier-1",
        supplierName: "Papelería Sur",
      });
      const withLines = (
        period: string,
        materialName: string,
        quantity: number,
        overrides: Partial<OrderDraft> = {},
      ) => {
        const materialsTotal = pesos(1_000 * quantity);
        return harness.createOrder({
          period,
          lines: [materialLine(materialName, quantity)],
          materialsTotal,
          total: pesos(58_000 + 1_000 * quantity),
          ...overrides,
        });
      };
      const paid = await withLines("2026-11", "Arcilla", 2);
      const requested = await withLines("2026-11", "Esmalte", 1, {
        turnoId: "t-2",
      });
      const received = await withLines("2026-11", "Pincel", 1, {
        turnoId: "t-2",
      });
      const unpaid = await withLines("2026-11", "Torno", 1);
      const cancelled = await withLines("2026-11", "Horno", 1);
      const otherPeriod = await withLines("2026-10", "Lija", 5, {
        requestedAt: new Date("2026-11-01T01:00:00Z"),
      });
      const otherUnpaid = await withLines("2026-12", "Barniz", 3);
      for (const order of [paid, requested, received, otherPeriod])
        await confirm(harness.store, order);
      for (const [order, to] of [
        [requested, "materials_requested"],
        [received, "materials_requested"],
        [received, "materials_received"],
      ] as const)
        await harness.store.markMaterials({
          orderId: order.id,
          to,
          actor,
          now,
        });
      await cancel(harness.store, cancelled);

      const { lines } = await harness.store.consolidationLines();

      const expected = [
        { order: paid, status: "paid", materialName: "Arcilla", quantity: 2 },
        {
          order: otherPeriod,
          status: "paid",
          materialName: "Lija",
          quantity: 5,
        },
        {
          order: unpaid,
          status: "pending_confirmation",
          materialName: "Torno",
          quantity: 1,
        },
        {
          order: otherUnpaid,
          status: "pending_confirmation",
          materialName: "Barniz",
          quantity: 3,
        },
      ].map(({ order, ...rest }) => ({
        orderId: order.id,
        supplierName: "Papelería Sur",
        variantLabel: "Grande",
        unitPrice: 100_000,
        ...rest,
      }));
      const byName = (
        a: { materialName: string },
        b: { materialName: string },
      ) => a.materialName.localeCompare(b.materialName);
      expect(
        lines
          .map((item) => ({
            orderId: item.orderId,
            status: item.status,
            supplierName: item.supplierName,
            materialName: item.materialName,
            variantLabel: item.variantLabel,
            quantity: item.quantity,
            unitPrice: item.unitPrice.toCentavos(),
          }))
          .sort(byName),
      ).toEqual(expected.sort(byName));
    });

    it("answers no lines to order when nothing is left to ask for", async () => {
      const harness = await setup();

      await expect(harness.store.consolidationLines()).resolves.toEqual({
        lines: [],
      });
    });

    it("names the student, workshop and turno of each line to order, for the owner", async () => {
      const harness = await setup();
      const order = await harness.createOrder({
        period: "2026-11",
        workshopName: "Cerámica",
        turnoLabel: "Lunes 18:00",
        student: {
          fullName: "Ana Pide",
          email: "ana-pide@example.com",
          phoneDigits: "5493515550009",
        },
        lines: [
          {
            materialId: "m-1",
            variantId: "v-1",
            materialName: "Arcilla",
            variantLabel: "Grande",
            unitPrice: pesos(1_000),
            quantity: 2,
            supplierId: "supplier-1",
            supplierName: "Papelería Sur",
            source: "supplier",
          },
        ],
        materialsTotal: pesos(2_000),
        total: pesos(60_000),
      });
      await confirm(harness.store, order);

      const { lines } = await harness.store.consolidationLines();

      expect(
        lines.map((item) => ({
          studentName: item.studentName,
          workshopName: item.workshopName,
          turnoLabel: item.turnoLabel,
        })),
      ).toEqual([
        {
          studentName: "Ana Pide",
          workshopName: "Cerámica",
          turnoLabel: "Lunes 18:00",
        },
      ]);
    });

    it("lists, per order, the students whose materials were paid, requested or received", async () => {
      const harness = await setup();
      const withLine = (
        period: string,
        materialName: string,
        quantity: number,
        overrides: Partial<OrderDraft> = {},
      ) =>
        harness.createOrder({
          period,
          lines: [
            {
              materialId: "m-1",
              variantId: "v-1",
              materialName,
              variantLabel: "Grande",
              unitPrice: pesos(1_000),
              quantity,
              supplierId: "supplier-1",
              supplierName: "Papelería Sur",
              source: "supplier",
            },
          ],
          materialsTotal: pesos(1_000 * quantity),
          total: pesos(58_000 + 1_000 * quantity),
          ...overrides,
        });
      const paid = await withLine("2026-11", "Arcilla", 2, {
        student: {
          fullName: "Ana Paga",
          email: "ana-paga@example.com",
          phoneDigits: "5493515550001",
        },
      });
      const requested = await withLine("2026-11", "Esmalte", 1, {
        turnoId: "t-2",
        student: {
          fullName: "Bea Pedida",
          email: "bea@example.com",
          phoneDigits: "5493515550002",
        },
      });
      const received = await withLine("2026-11", "Pincel", 3, {
        turnoId: "t-2",
        student: {
          fullName: "Cata Recibida",
          email: "cata@example.com",
          phoneDigits: "5493515550003",
        },
      });
      await withLine("2026-11", "Torno", 1);
      const cancelled = await withLine("2026-11", "Horno", 1);
      const noLines = await harness.createOrder({ period: "2026-11" });
      const otherPeriod = await withLine("2026-10", "Arcilla", 5);
      for (const order of [paid, requested, received, noLines, otherPeriod])
        await confirm(harness.store, order);
      for (const [order, to] of [
        [requested, "materials_requested"],
        [received, "materials_requested"],
        [received, "materials_received"],
      ] as const)
        await harness.store.markMaterials({
          orderId: order.id,
          to,
          actor,
          now,
        });
      await cancel(harness.store, cancelled);

      const november = await harness.store.deliveryOrders("2026-11");

      expect(
        november.map((order) => ({
          id: order.id,
          number: order.number,
          status: order.status,
          studentName: order.studentName,
          phoneDigits: order.phoneDigits,
          workshopName: order.workshopName,
          turnoLabel: order.turnoLabel,
          lines: order.lines,
        })),
      ).toEqual([
        {
          id: paid.id,
          number: paid.number,
          status: "paid",
          studentName: "Ana Paga",
          phoneDigits: "5493515550001",
          workshopName: paid.workshopName,
          turnoLabel: paid.turnoLabel,
          lines: [
            {
              materialName: "Arcilla",
              variantLabel: "Grande",
              quantity: 2,
              supplierName: "Papelería Sur",
              unitPrice: pesos(1_000),
              source: "supplier",
            },
          ],
        },
        {
          id: requested.id,
          number: requested.number,
          status: "materials_requested",
          studentName: "Bea Pedida",
          phoneDigits: "5493515550002",
          workshopName: requested.workshopName,
          turnoLabel: requested.turnoLabel,
          lines: [
            {
              materialName: "Esmalte",
              variantLabel: "Grande",
              quantity: 1,
              supplierName: "Papelería Sur",
              unitPrice: pesos(1_000),
              source: "supplier",
            },
          ],
        },
        {
          id: received.id,
          number: received.number,
          status: "materials_received",
          studentName: "Cata Recibida",
          phoneDigits: "5493515550003",
          workshopName: received.workshopName,
          turnoLabel: received.turnoLabel,
          lines: [
            {
              materialName: "Pincel",
              variantLabel: "Grande",
              quantity: 3,
              supplierName: "Papelería Sur",
              unitPrice: pesos(1_000),
              source: "supplier",
            },
          ],
        },
      ]);
      await expect(harness.store.deliveryOrders("2026-12")).resolves.toEqual(
        [],
      );
    });

    describe("stock movements of a paid order", () => {
      it("takes the units of the stock lines once, and a retry takes nothing", async () => {
        const harness = await setup();
        await harness.fixtureStock.seed(5);
        const order = await withMaterials(harness, [materialLine("stock", 2)]);

        await confirm(harness.store, order);
        await confirm(harness.store, order);

        await expect(harness.fixtureStock.onHand()).resolves.toBe(3);
      });

      it("switches a line to the supplier when the stock ran out, and still pays", async () => {
        const harness = await setup();
        await harness.fixtureStock.seed(1);
        const order = await withMaterials(harness, [materialLine("stock", 2)]);

        await expect(confirm(harness.store, order)).resolves.toEqual({
          ok: true,
          value: { kind: "confirmed" },
        });

        await expect(harness.fixtureStock.onHand()).resolves.toBe(1);
        const detail = await harness.store.detail(order.id);
        if (!detail.ok) throw new Error("expected detail");
        expect(detail.value.status).toBe("paid");
        expect(detail.value.lines.map((line) => line.source)).toEqual([
          "supplier",
        ]);
      });

      it("puts the units back once on cancel, but not after the materials were received", async () => {
        const harness = await setup();
        await harness.fixtureStock.seed(6);
        const cancelled = await withMaterials(harness, [
          materialLine("stock", 2),
        ]);
        const received = await withMaterials(harness, [
          materialLine("stock", 3),
        ]);
        await confirm(harness.store, cancelled);
        await confirm(harness.store, received);
        await harness.store.markMaterials({
          orderId: received.id,
          to: "materials_received",
          actor,
          now,
        });

        await cancel(harness.store, cancelled, fullRefund(cancelled));
        await cancel(harness.store, cancelled, fullRefund(cancelled));
        await expect(harness.fixtureStock.onHand()).resolves.toBe(3);
        await cancel(harness.store, received, fullRefund(received));
        await expect(harness.fixtureStock.onHand()).resolves.toBe(3);
      });

      it("puts the units back when a correction sends the order to pending", async () => {
        const harness = await setup();
        await harness.fixtureStock.seed(5);
        const order = await withMaterials(harness, [materialLine("stock", 2)]);
        await confirm(harness.store, order);

        await expect(
          harness.store.correct({
            orderId: order.id,
            fee: pesos(70_000),
            actor,
            now,
          }),
        ).resolves.toEqual({
          ok: true,
          value: { kind: "corrected", outcome: "returned-to-pending" },
        });

        await expect(harness.fixtureStock.onHand()).resolves.toBe(5);
      });

      it("does not take the units of a delivered order again when it is corrected up and paid again", async () => {
        const harness = await setup();
        await harness.fixtureStock.seed(2);
        const order = await withMaterials(harness, [materialLine("stock", 2)]);
        await confirm(harness.store, order);
        await harness.store.markMaterials({
          orderId: order.id,
          to: "materials_received",
          actor,
          now,
        });

        await expect(
          harness.store.correct({
            orderId: order.id,
            fee: pesos(70_000),
            actor,
            now,
          }),
        ).resolves.toEqual({
          ok: true,
          value: { kind: "corrected", outcome: "returned-to-pending" },
        });
        const raised = await harness.store.detail(order.id);
        if (!raised.ok) throw new Error("expected detail");
        await harness.store.confirm({
          orderId: order.id,
          amount: raised.value.total,
          paidAt,
          actor,
          now,
        });

        await expect(harness.fixtureStock.onHand()).resolves.toBe(0);
        const detail = await harness.store.detail(order.id);
        if (!detail.ok) throw new Error("expected detail");
        expect(detail.value.status).toBe("paid");
        expect(detail.value.lines.map((line) => line.source)).toEqual([
          "stock",
        ]);
        await expect(harness.store.consolidationLines()).resolves.toMatchObject(
          {
            lines: [],
          },
        );
      });

      it("consolidates only the supplier lines but delivers every line, with its source", async () => {
        const harness = await setup();
        await harness.fixtureStock.seed(5);
        const order = await withMaterials(harness, [
          materialLine("stock", 2),
          materialLine("supplier", 1),
        ]);
        await confirm(harness.store, order);

        const consolidated = await harness.store.consolidationLines();
        expect(
          consolidated.lines.map((item) => [item.variantLabel, item.quantity]),
        ).toEqual([["Ordered", 1]]);
        const [delivery] = await harness.store.deliveryOrders("2026-10");
        expect(
          delivery?.lines.map((item) => [item.variantLabel, item.source]),
        ).toEqual([
          ["Stocked", "stock"],
          ["Ordered", "supplier"],
        ]);
      });

      it("lets an order with only stock lines go from paid straight to received, and no other", async () => {
        const harness = await setup();
        await harness.fixtureStock.seed(5);
        const stockOnly = await withMaterials(harness, [
          materialLine("stock", 1),
        ]);
        const mixed = await withMaterials(harness, [
          materialLine("stock", 1),
          materialLine("supplier", 1),
        ]);
        await confirm(harness.store, stockOnly);
        await confirm(harness.store, mixed);
        const receive = (order: StoredOrder) =>
          harness.store.markMaterials({
            orderId: order.id,
            to: "materials_received",
            actor,
            now,
          });

        await expect(receive(stockOnly)).resolves.toEqual({
          ok: true,
          value: undefined,
        });
        await expect(receive(mixed)).resolves.toMatchObject({
          ok: false,
          error: { kind: "illegal-transition", from: "paid" },
        });
      });
    });

    describe("materials asked for before the order is paid", () => {
      let harness0: AdminEnrollmentStoreContractHarness;
      // The owner orders before she collects, so the mark predates the payment.
      const markedAt = new Date("2026-10-31T14:00:00Z");
      const markRequested = (order: StoredOrder) =>
        harness0.store.markMaterials({
          orderId: order.id,
          to: "materials_requested",
          actor,
          now: markedAt,
        });

      it("marks an unpaid order with supplier lines as ordered, without touching its payment state", async () => {
        harness0 = await setup();
        await harness0.fixtureStock.seed(5);
        const order = await withMaterials(harness0, [
          materialLine("supplier", 2),
        ]);

        await expect(markRequested(order)).resolves.toEqual({
          ok: true,
          value: undefined,
        });

        const detail = await harness0.store.detail(order.id);
        if (!detail.ok) throw new Error("expected detail");
        expect(detail.value.status).toBe("pending_confirmation");
        expect(detail.value.materialsRequestedAt).toEqual(markedAt);
        expect(detail.value.paidAt).toBeUndefined();
        await expect(harness0.seatCount(order)).resolves.toBe(0);
        await expect(harness0.fixtureStock.onHand()).resolves.toBe(5);
        await expect(harness0.audit(order)).resolves.toEqual([
          expect.objectContaining({ to: "pending_confirmation" }),
          {
            at: markedAt,
            actor: actor.email,
            from: "pending_confirmation",
            to: "pending_confirmation",
            note: "Materiales pedidos antes del cobro",
          },
        ]);
      });

      it("takes a marked unpaid order out of the lines to order, and never offers it again", async () => {
        harness0 = await setup();
        const order = await withMaterials(harness0, [
          materialLine("supplier", 1),
        ]);
        await expect(
          harness0.store.consolidationLines(),
        ).resolves.toMatchObject({
          lines: [expect.objectContaining({ orderId: order.id })],
        });
        await markRequested(order);
        const audit = await harness0.audit(order);

        await expect(harness0.store.consolidationLines()).resolves.toEqual({
          lines: [],
        });
        await expect(markRequested(order)).resolves.toEqual({
          ok: false,
          error: {
            kind: "illegal-transition",
            from: "pending_confirmation",
            to: "materials_requested",
          },
        });
        await expect(harness0.audit(order)).resolves.toEqual(audit);
      });

      it("refuses to mark an unpaid order whose lines all come from the stock, and still refuses to receive an unpaid order", async () => {
        harness0 = await setup();
        await harness0.fixtureStock.seed(5);
        const stockOnly = await withMaterials(harness0, [
          materialLine("stock", 1),
        ]);

        await expect(markRequested(stockOnly)).resolves.toMatchObject({
          ok: false,
          error: { kind: "illegal-transition", from: "pending_confirmation" },
        });
        await expect(
          harness0.store.markMaterials({
            orderId: stockOnly.id,
            to: "materials_received",
            actor,
            now,
          }),
        ).resolves.toMatchObject({
          ok: false,
          error: { kind: "illegal-transition", from: "pending_confirmation" },
        });
        const detail = await harness0.store.detail(stockOnly.id);
        if (!detail.ok) throw new Error("expected detail");
        expect(detail.value.materialsRequestedAt).toBeUndefined();
        await expect(harness0.audit(stockOnly)).resolves.toHaveLength(1);
      });

      it("leaves a marked order as requested once it is paid, with both steps in the audit", async () => {
        harness0 = await setup();
        const order = await withMaterials(harness0, [
          materialLine("supplier", 2),
        ]);
        await markRequested(order);

        await expect(confirm(harness0.store, order)).resolves.toEqual({
          ok: true,
          value: { kind: "confirmed" },
        });

        const detail = await harness0.store.detail(order.id);
        if (!detail.ok) throw new Error("expected detail");
        expect(detail.value).toMatchObject({
          status: "materials_requested",
          paidAt,
          paidAmount: order.total,
          confirmedBy: actor.email,
        });
        await expect(harness0.seatCount(order)).resolves.toBe(1);
        await expect(harness0.audit(order)).resolves.toEqual([
          expect.objectContaining({ to: "pending_confirmation" }),
          expect.objectContaining({
            from: "pending_confirmation",
            to: "pending_confirmation",
          }),
          {
            at: now,
            actor: actor.email,
            from: "pending_confirmation",
            to: "paid",
            note: "bank transfer",
          },
          // One millisecond later, so the two steps of the payment keep their order.
          {
            at: new Date(now.getTime() + 1),
            actor: actor.email,
            from: "paid",
            to: "materials_requested",
            note: null,
          },
        ]);
        await expect(harness0.store.consolidationLines()).resolves.toEqual({
          lines: [],
        });
      });

      it("pays an order that was never marked as paid, as always", async () => {
        harness0 = await setup();
        const order = await withMaterials(harness0, [
          materialLine("supplier", 2),
        ]);

        await confirm(harness0.store, order);

        const detail = await harness0.store.detail(order.id);
        if (!detail.ok) throw new Error("expected detail");
        expect(detail.value.status).toBe("paid");
        expect(detail.value.materialsRequestedAt).toBeUndefined();
        await expect(harness0.audit(order)).resolves.toHaveLength(2);
        await expect(
          harness0.store.consolidationLines(),
        ).resolves.toMatchObject({
          lines: [expect.objectContaining({ status: "paid" })],
        });
      });

      it("keeps the order paid and clears the mark when paying turns a stock line into a supplier line, so that line is not missed", async () => {
        harness0 = await setup();
        await harness0.fixtureStock.seed(1);
        const order = await withMaterials(harness0, [
          materialLine("supplier", 1),
          materialLine("stock", 2),
        ]);
        await markRequested(order);

        await confirm(harness0.store, order);

        const detail = await harness0.store.detail(order.id);
        if (!detail.ok) throw new Error("expected detail");
        expect(detail.value.status).toBe("paid");
        expect(detail.value.materialsRequestedAt).toBeUndefined();
        expect(detail.value.lines.map((line) => line.source)).toEqual([
          "supplier",
          "supplier",
        ]);
        const { lines } = await harness0.store.consolidationLines();
        expect(lines.map((line) => line.quantity).sort()).toEqual([1, 2]);
        await expect(harness0.audit(order)).resolves.toHaveLength(3);
      });

      it("cancels a marked unpaid order as any unpaid one, with no refund and no seat", async () => {
        harness0 = await setup();
        const order = await withMaterials(harness0, [
          materialLine("supplier", 1),
        ]);
        await markRequested(order);

        await expect(cancel(harness0.store, order)).resolves.toEqual({
          ok: true,
          value: { kind: "cancelled" },
        });

        await expect(harness0.store.detail(order.id)).resolves.toMatchObject({
          ok: true,
          value: { status: "cancelled" },
        });
        await expect(harness0.seatCount(order)).resolves.toBe(0);
        await expect(harness0.audit(order)).resolves.toEqual([
          expect.objectContaining({ to: "pending_confirmation" }),
          expect.objectContaining({ to: "pending_confirmation" }),
          expect.objectContaining({
            from: "pending_confirmation",
            to: "cancelled",
          }),
        ]);
      });

      it("still moves a paid order to requested, as always", async () => {
        harness0 = await setup();
        const order = await withMaterials(harness0, [
          materialLine("supplier", 1),
        ]);
        await confirm(harness0.store, order);

        await expect(markRequested(order)).resolves.toEqual({
          ok: true,
          value: undefined,
        });

        const detail = await harness0.store.detail(order.id);
        if (!detail.ok) throw new Error("expected detail");
        expect(detail.value.status).toBe("materials_requested");
        expect(detail.value.materialsRequestedAt).toBeUndefined();
        await expect(harness0.store.consolidationLines()).resolves.toEqual({
          lines: [],
        });
      });
    });

    it("allows different turnos to progress independently", async () => {
      const harness = await setup();
      const first = await harness.createOrder();
      const second = await harness.createOrder({
        turnoId: "t-2",
        student: {
          fullName: "Other Turno",
          email: "other-turno@example.com",
          phoneDigits: "5493515559996",
        },
      });

      await expect(
        Promise.all([
          confirm(harness.store, first),
          confirm(harness.store, second),
        ]),
      ).resolves.toEqual([
        { ok: true, value: { kind: "confirmed" } },
        { ok: true, value: { kind: "confirmed" } },
      ]);
      await expect(harness.seatCount(first)).resolves.toBe(1);
      await expect(harness.seatCount(second)).resolves.toBe(1);
    });

    describe("shared read state", () => {
      const mark = (store: AdminEnrollmentStore, orderId: string) =>
        store.markSeen({ orderId, actor, now });

      it("marks a public order seen once and keeps the first mark", async () => {
        const harness = await setup();
        const order = await harness.createOrder();

        await expect(mark(harness.store, order.id)).resolves.toEqual({
          ok: true,
          value: { kind: "seen" },
        });
        await expect(
          harness.store.markSeen({
            orderId: order.id,
            actor: { email: "other-owner@example.com" },
            now: new Date("2026-11-02T15:00:00Z"),
          }),
        ).resolves.toEqual({ ok: true, value: { kind: "already-seen" } });
      });

      it("stores an order an admin created already seen", async () => {
        const harness = await setup();
        const order = await harness.createOrder({ createdBy: actor.email });

        await expect(mark(harness.store, order.id)).resolves.toEqual({
          ok: true,
          value: { kind: "already-seen" },
        });
      });

      it("answers not found for an unknown order", async () => {
        const harness = await setup();

        await expect(
          mark(harness.store, "00000000-0000-4000-8000-0000000000ff"),
        ).resolves.toEqual({ ok: false, error: { kind: "not-found" } });
      });

      it("changes nothing but the read state: status, seats, audit and stock", async () => {
        const harness = await setup();
        const order = await harness.createOrder();
        await confirm(harness.store, order);
        const before = {
          detail: await harness.store.detail(order.id),
          seats: await harness.seatCount(order),
          audit: await harness.audit(order),
        };

        await mark(harness.store, order.id);

        await expect(harness.store.detail(order.id)).resolves.toEqual(
          before.detail,
        );
        await expect(harness.seatCount(order)).resolves.toBe(before.seats);
        await expect(harness.audit(order)).resolves.toEqual(before.audit);
      });
    });
  });
}
