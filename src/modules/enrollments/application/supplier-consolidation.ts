import { err, ok, Money, type Result } from "~/modules/_shared";
import { requireAdminActor, type AdminActor } from "~/modules/admin-access";
import type {
  AdminEnrollmentStore,
  ConsolidationLine,
  DeliveryOrder,
} from "./admin-enrollment-store";

type Actor = AdminActor | Record<string, unknown> | null | undefined;

/** Who some units are for: shown to the owner, never sent to the supplier. */
export interface MaterialRecipient {
  readonly student: string;
  readonly workshop: string;
  /** The turno of a monthly line, the project of a workshop line. */
  readonly detail: string | null;
  readonly quantity: number;
  /** Present and true when the order of these units is not paid yet. */
  readonly unpaid?: true;
}

export interface ConsolidatedMaterial {
  readonly materialName: string;
  readonly variantLabel: string;
  readonly quantity: number;
  readonly total: Money;
  /** One entry per student and place, by student name. */
  readonly forWhom: readonly MaterialRecipient[];
  /** The workshop (intensivo) the units are for; absent on monthly lines. */
  readonly origin?: string;
  /** The id of that workshop, present with `origin`. */
  readonly originId?: string;
}

/**
 * A `supplier` line of a confirmed workshop request: units the studio's stock
 * could not cover. Another module owns them; composition wires the reader.
 */
export interface WorkshopSupplierLine {
  readonly workshopId: string;
  readonly workshopName: string;
  readonly supplierId: string;
  /** The name frozen on the request line, like the monthly lines. */
  readonly supplierName: string;
  readonly materialName: string;
  readonly variantLabel: string;
  readonly quantity: number;
  /** The supplier cost frozen when the seat was confirmed; null when unknown. */
  readonly unitCostCentavos: number | null;
  /** Who the units are for, for the owner's screen only. */
  readonly studentName: string;
  /** The project she chose; null for a request made before projects. */
  readonly projectName: string | null;
}

/** The workshop lines still to order, whatever month their workshop is held. */
export interface WorkshopSupplierLines {
  /** Only the lines not marked as ordered yet. */
  lines(): Promise<readonly WorkshopSupplierLine[]>;
  /**
   * Marks the not-yet-ordered lines one supplier owes a workshop as ordered
   * and returns how many moved; 0 when there was nothing left to mark.
   */
  markOrdered(workshopId: string, supplierId: string): Promise<number>;
}

export interface SupplierSection {
  readonly supplierId: string;
  /** The name snapshotted on the order lines, not the current supplier name. */
  readonly supplierName: string;
  readonly materials: readonly ConsolidatedMaterial[];
  readonly total: Money;
  /** Plain text for the supplier: no student data and no fee prices. */
  readonly summary: string;
  /** Orders of this supplier, paid or not, that can still be marked as requested. */
  readonly pendingRequestOrderIds: readonly string[];
}

export interface SupplierConsolidation {
  readonly suppliers: readonly SupplierSection[];
  readonly grandTotal: Money;
}

export type ConsolidationError =
  | { readonly kind: "denied" }
  | { readonly kind: "invalid" }
  | { readonly kind: "unavailable" };

export interface SupplierConsolidationUseCases {
  /** What is still to order from each supplier, from any month. */
  consolidate(
    actor: Actor,
  ): Promise<Result<SupplierConsolidation, ConsolidationError>>;
  /** Paid orders of the month with materials, from still to request to already handed, one per order. */
  deliveries(
    actor: Actor,
    period: string,
  ): Promise<Result<readonly DeliveryOrder[], ConsolidationError>>;
  /**
   * The owner ordered a workshop's materials from one supplier: those lines
   * leave the purchase list. Repeating it changes nothing (count 0).
   */
  markWorkshopOrdered(
    actor: Actor,
    workshopId: string,
    supplierId: string,
  ): Promise<Result<{ readonly count: number }, ConsolidationError>>;
}

const PERIOD_KEY = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Code-point order, so the text never depends on the runtime's locale data. */
const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

function sumOf(amounts: readonly Money[]): Money {
  return amounts.reduce((total, amount) => total.add(amount), Money.zero());
}

/** A monthly line or a workshop line, as the supplier sections count them. */
interface NeedLine {
  readonly supplierId: string;
  readonly supplierName: string;
  readonly materialName: string;
  readonly variantLabel: string;
  readonly quantity: number;
  readonly unitPrice: Money;
  /** The workshop name; null on monthly lines. */
  readonly origin: string | null;
  /** The workshop id; null on monthly lines. */
  readonly originId: string | null;
  /** The order the bulk "requested" mark applies to; null on workshop lines. */
  readonly requestableOrderId: string | null;
  /** True when the order of the units is not paid yet. */
  readonly unpaid: boolean;
  readonly recipient: Omit<MaterialRecipient, "quantity" | "unpaid">;
}

const monthlyNeed = (line: ConsolidationLine): NeedLine => ({
  supplierId: line.supplierId,
  supplierName: line.supplierName,
  materialName: line.materialName,
  variantLabel: line.variantLabel,
  quantity: line.quantity,
  unitPrice: line.unitPrice,
  origin: null,
  originId: null,
  requestableOrderId: line.orderId,
  unpaid: line.status === "pending_confirmation",
  recipient: {
    student: line.studentName,
    workshop: line.workshopName,
    detail: line.turnoLabel,
  },
});

/** A workshop line is valued at its captured cost: it has no sale price. */
const workshopNeed = (line: WorkshopSupplierLine): NeedLine => {
  const cost =
    line.unitCostCentavos === null
      ? null
      : Money.fromCentavos(line.unitCostCentavos);
  return {
    supplierId: line.supplierId,
    supplierName: line.supplierName,
    materialName: line.materialName,
    variantLabel: line.variantLabel,
    quantity: line.quantity,
    unitPrice: cost?.ok ? cost.value : Money.zero(),
    origin: line.workshopName,
    originId: line.workshopId,
    requestableOrderId: null,
    unpaid: false,
    recipient: {
      student: line.studentName,
      workshop: line.workshopName,
      detail: line.projectName,
    },
  };
};

/** The units of a group added up per student and place, by student name. */
function recipientsOf(group: readonly NeedLine[]): MaterialRecipient[] {
  const byWho = new Map<string, MaterialRecipient>();
  for (const item of group) {
    const { student, workshop, detail } = item.recipient;
    // Units of an unpaid order stay apart from the paid ones of the same student.
    const key = `${student}\u0000${workshop}\u0000${detail ?? ""}\u0000${item.unpaid ? "unpaid" : ""}`;
    const seen = byWho.get(key);
    byWho.set(key, {
      student,
      workshop,
      detail,
      quantity: (seen?.quantity ?? 0) + item.quantity,
      ...(item.unpaid ? { unpaid: true as const } : {}),
    });
  }
  return [...byWho.values()].sort(
    (a, b) =>
      byText(a.student, b.student) ||
      byText(a.workshop, b.workshop) ||
      byText(a.detail ?? "", b.detail ?? "") ||
      Number(a.unpaid === true) - Number(b.unpaid === true),
  );
}

/** Units of the same material added up, optionally keeping each origin apart. */
function groupMaterials(
  lines: readonly NeedLine[],
  byOrigin: boolean,
): ConsolidatedMaterial[] {
  const groups = new Map<string, NeedLine[]>();
  for (const item of lines) {
    const origin = byOrigin ? (item.originId ?? "") : "";
    const key = `${item.materialName}\u0000${item.variantLabel}\u0000${origin}`;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.values()]
    .map((group): ConsolidatedMaterial => {
      const head = group[0];
      if (head === undefined) throw new Error("a material group has lines");
      return {
        materialName: head.materialName,
        variantLabel: head.variantLabel,
        quantity: group.reduce((sum, item) => sum + item.quantity, 0),
        total: sumOf(
          group.map((item) => item.unitPrice.multiply(item.quantity)),
        ),
        forWhom: recipientsOf(group),
        ...(byOrigin && head.origin !== null && head.originId !== null
          ? { origin: head.origin, originId: head.originId }
          : {}),
      };
    })
    .sort(
      (a, b) =>
        byText(a.materialName, b.materialName) ||
        byText(a.variantLabel, b.variantLabel) ||
        byText(a.origin ?? "", b.origin ?? "") ||
        byText(a.originId ?? "", b.originId ?? ""),
    );
}

function sectionOf(lines: readonly NeedLine[]): SupplierSection {
  const first = lines[0];
  if (first === undefined) throw new Error("a supplier section has lines");
  // The screen keeps each workshop apart; the supplier gets one quantity.
  const materials = groupMaterials(lines, true);
  const summary = [
    `Pedido a ${first.supplierName}`,
    ...groupMaterials(lines, false).map(
      (item) =>
        `- ${item.materialName} ${item.variantLabel} x${String(item.quantity)}`,
    ),
  ].join("\n");
  return {
    supplierId: first.supplierId,
    supplierName: first.supplierName,
    materials,
    total: sumOf(materials.map((item) => item.total)),
    summary,
    pendingRequestOrderIds: [
      ...new Set(
        lines.flatMap((item) =>
          item.requestableOrderId === null ? [] : [item.requestableOrderId],
        ),
      ),
    ].sort(byText),
  };
}

export function createUnavailableSupplierConsolidationService(): SupplierConsolidationUseCases {
  const unavailable = (actor: Actor) => {
    const admin = requireAdminActor(actor);
    return Promise.resolve(
      admin.ok ? err({ kind: "unavailable" as const }) : admin,
    );
  };
  return {
    consolidate: unavailable,
    deliveries: unavailable,
    markWorkshopOrdered: unavailable,
  };
}

export function createSupplierConsolidationService(deps: {
  readonly store: Pick<
    AdminEnrollmentStore,
    "consolidationLines" | "deliveryOrders"
  >;
  /** Workshop supplier lines joining the monthly ones; absent means none. */
  readonly workshopLines?: WorkshopSupplierLines;
}): SupplierConsolidationUseCases {
  return {
    async deliveries(actor, period) {
      const admin = requireAdminActor(actor);
      if (!admin.ok) return admin;
      if (!PERIOD_KEY.test(period)) return err({ kind: "invalid" });
      try {
        return ok(await deps.store.deliveryOrders(period));
      } catch {
        return err({ kind: "unavailable" });
      }
    },
    async markWorkshopOrdered(actor, workshopId, supplierId) {
      const admin = requireAdminActor(actor);
      if (!admin.ok) return admin;
      if (!deps.workshopLines) return err({ kind: "unavailable" });
      try {
        return ok({
          count: await deps.workshopLines.markOrdered(workshopId, supplierId),
        });
      } catch {
        return err({ kind: "unavailable" });
      }
    },
    async consolidate(actor) {
      const admin = requireAdminActor(actor);
      if (!admin.ok) return admin;
      let read;
      let workshop: readonly WorkshopSupplierLine[] = [];
      try {
        read = await deps.store.consolidationLines();
        if (deps.workshopLines) workshop = await deps.workshopLines.lines();
      } catch {
        return err({ kind: "unavailable" });
      }
      const bySupplier = new Map<string, NeedLine[]>();
      const needs = [
        ...read.lines.map(monthlyNeed),
        ...workshop.map(workshopNeed),
      ];
      for (const item of needs) {
        const key = `${item.supplierId}\u0000${item.supplierName}`;
        bySupplier.set(key, [...(bySupplier.get(key) ?? []), item]);
      }
      const suppliers = [...bySupplier.values()]
        .map((group) => sectionOf(group))
        .sort(
          (a, b) =>
            byText(a.supplierName, b.supplierName) ||
            byText(a.supplierId, b.supplierId),
        );
      return ok({
        suppliers,
        grandTotal: sumOf(suppliers.map((supplier) => supplier.total)),
      });
    },
  };
}
