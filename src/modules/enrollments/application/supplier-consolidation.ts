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
  /** The turno of the line. */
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
}

const PERIOD_KEY = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Code-point order, so the text never depends on the runtime's locale data. */
const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

function sumOf(amounts: readonly Money[]): Money {
  return amounts.reduce((total, amount) => total.add(amount), Money.zero());
}

/** A monthly line, as the supplier sections count them. */
interface NeedLine {
  readonly supplierId: string;
  readonly supplierName: string;
  readonly materialName: string;
  readonly variantLabel: string;
  readonly quantity: number;
  readonly unitPrice: Money;
  /** The order the bulk "requested" mark applies to. */
  readonly requestableOrderId: string;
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
  requestableOrderId: line.orderId,
  unpaid: line.status === "pending_confirmation",
  recipient: {
    student: line.studentName,
    workshop: line.workshopName,
    detail: line.turnoLabel,
  },
});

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

/** Units of the same material added up. */
function groupMaterials(lines: readonly NeedLine[]): ConsolidatedMaterial[] {
  const groups = new Map<string, NeedLine[]>();
  for (const item of lines) {
    const key = `${item.materialName}\u0000${item.variantLabel}`;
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
      };
    })
    .sort(
      (a, b) =>
        byText(a.materialName, b.materialName) ||
        byText(a.variantLabel, b.variantLabel),
    );
}

function sectionOf(lines: readonly NeedLine[]): SupplierSection {
  const first = lines[0];
  if (first === undefined) throw new Error("a supplier section has lines");
  const materials = groupMaterials(lines);
  const summary = [
    `Pedido a ${first.supplierName}`,
    ...materials.map(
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
      ...new Set(lines.map((item) => item.requestableOrderId)),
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
  };
}

export function createSupplierConsolidationService(deps: {
  readonly store: Pick<
    AdminEnrollmentStore,
    "consolidationLines" | "deliveryOrders"
  >;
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
    async consolidate(actor) {
      const admin = requireAdminActor(actor);
      if (!admin.ok) return admin;
      let read;
      try {
        read = await deps.store.consolidationLines();
      } catch {
        return err({ kind: "unavailable" });
      }
      const bySupplier = new Map<string, NeedLine[]>();
      for (const item of read.lines.map(monthlyNeed)) {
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
