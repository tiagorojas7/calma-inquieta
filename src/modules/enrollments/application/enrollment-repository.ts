import type { Money, NotFound, Result } from "~/modules/_shared";
import type {
  IllegalTransition,
  LineSource,
  OrderKind,
  OrderStatus,
  TurnoFull,
} from "../domain/order-core";
import type { StudentContact } from "../domain/student-input";
import type { PolicyAcceptance } from "./policy-acceptance";

export interface OrderLineDraft {
  readonly materialId: string;
  readonly variantId: string;
  readonly materialName: string;
  readonly variantLabel: string;
  readonly unitPrice: Money;
  readonly quantity: number;
  readonly supplierId: string;
  readonly supplierName: string;
  /**
   * Where the units come from, decided when the line is created: `stock` when
   * the units on hand cover the quantity, otherwise `supplier`. Paying the
   * order takes a `stock` line's units, or switches it to `supplier` when the
   * stock ran out in the meantime. Absent means `supplier`, like the column default.
   */
  readonly source?: LineSource;
  /** The variant's supplier cost when the line was created; absent or null when none was set. */
  readonly unitCost?: Money | null;
}

export interface OrderDraft {
  readonly publicId: string;
  /** Córdoba year of the request; selects the number sequence. */
  readonly year: number;
  readonly requestedAt: Date;
  readonly workshopId: string;
  readonly workshopName: string;
  readonly periodId: string;
  readonly period: string;
  readonly turnoId: string;
  readonly turnoLabel: string;
  readonly weekday: number;
  readonly startsAt: string;
  readonly endsAt: string;
  readonly student: StudentContact;
  readonly fee: Money;
  readonly materialsTotal: Money;
  readonly total: Money;
  readonly policyVersion: string;
  /**
   * The conditions and privacy versions the student accepted; absent for an
   * order an owner creates by hand and for orders made before they existed.
   */
  readonly acceptance?: PolicyAcceptance;
  /** Position is the array index. */
  readonly lines: readonly OrderLineDraft[];
  /** Admin email when an owner enrolls a student by hand; absent for the public form. */
  readonly createdBy?: string;
  /**
   * An order an admin creates is stored already paid when it is free or when
   * the owner took the payment: the paid state, its payment (the full total),
   * the turno seat claim and the stock lines taken all happen in the creation
   * transaction.
   */
  readonly paidOnCreation?: PaidOnCreation;
}

export interface PaidOnCreation {
  readonly paidAt: Date;
  /** Admin email recorded as the confirmer and the audit actor. */
  readonly confirmedBy: string;
  /** Capacity of the turno the seat is claimed against. */
  readonly capacity: number;
}

export interface StoredOrder extends Omit<
  OrderDraft,
  "year" | "createdBy" | "paidOnCreation"
> {
  readonly id: string;
  /** `CI-YYYY-NNNN`, assigned by the repository inside the create transaction. */
  readonly number: string;
  readonly status: OrderStatus;
  /** Present only for a material sale; absent means the monthly `enrollment`. */
  readonly kind?: OrderKind;
  readonly paidAt?: Date;
  readonly paidAmount?: Money;
  readonly confirmedBy?: string;
  readonly paymentNote?: string;
  readonly refund?: OrderRefund;
  /**
   * When the owner ordered the supplier lines of this order while it was still
   * unpaid; the status keeps meaning the payment state. Absent while not marked.
   */
  readonly materialsRequestedAt?: Date;
}

/** What was returned to the student when a paid order was cancelled; the payment stays as history. */
export interface OrderRefund {
  /** Whole pesos, from $0 up to what was paid. */
  readonly amount: Money;
  /** The Córdoba day of the refund, stored at its local midnight. */
  readonly refundedAt: Date;
  readonly note?: string;
  readonly refundedBy: string;
}

export type DuplicateOrder = { readonly kind: "duplicate-order" };

/** Filters one fixed-size page of administrative order reads. */
export interface OrderRepositoryListQuery {
  readonly status?: OrderStatus;
  readonly period?: string;
  readonly workshopId?: string;
  readonly text?: string;
  readonly page?: number;
}

export interface AuditEntry {
  readonly at: Date;
  /** `public` for creation, the admin email otherwise. */
  readonly actor: string;
  readonly from: OrderStatus | null;
  readonly to: OrderStatus;
  readonly note: string | null;
}

export interface TransitionContext {
  readonly actor: string;
  readonly at: Date;
  readonly note?: string;
  readonly paidAt?: Date;
  readonly paidAmount?: Money;
  /** Recorded with the cancellation of a paid order; `actor` is who refunded. */
  readonly refund?: Pick<OrderRefund, "amount" | "refundedAt" | "note">;
}

/**
 * Order aggregate port. `create` is one transaction: duplicate check, number
 * from the yearly sequence, order, lines, the seat claim of a paid-on-creation
 * order and the creation audit row; a failure (a full turno included) leaves
 * nothing behind and the number is reused. The seat-effecting
 * transitions (confirm, cancel of a paid order) are added by slice E3.
 */
export interface OrderRepository {
  create(
    draft: OrderDraft,
  ): Promise<Result<StoredOrder, DuplicateOrder | TurnoFull>>;
  /** The only public lookup key; an order number never matches. */
  findByPublicId(publicId: string): Promise<StoredOrder | null>;
  /** Admin-only lookup; implementations later lock this row with its transition. */
  findForAdmin(orderId: string): Promise<StoredOrder | null>;
  /** Returns at most 50 filtered orders from the selected newest-first page. */
  listForAdmin(
    query: OrderRepositoryListQuery,
  ): Promise<readonly StoredOrder[]>;
  /** Moves the status along the transitions table and appends one audit row. */
  transitionOrder(
    orderId: string,
    to: OrderStatus,
    context: TransitionContext,
  ): Promise<Result<StoredOrder, IllegalTransition | NotFound>>;
  auditTrail(orderId: string): Promise<readonly AuditEntry[]>;
}
