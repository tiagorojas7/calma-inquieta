import type { OrderKind, OrderStatus } from "../domain/order-core";

/** A period is `YYYY-MM`; omitting it reads every period. */
export interface InsightsPeriodFilter {
  readonly period?: string;
}

export interface OrderCountRow {
  readonly workshopId: string;
  readonly workshopName: string;
  readonly turnoId: string;
  readonly turnoLabel: string;
  readonly periodId: string;
  readonly period: string;
  readonly status: OrderStatus;
  readonly orders: number;
}

export interface ConfirmedSeatsRow {
  readonly periodId: string;
  readonly turnoId: string;
  readonly confirmedSeats: number;
}

/** Registered income: paid orders only, split into fee and materials. */
export interface IncomeFilter extends InsightsPeriodFilter {
  /** Payments registered at or after this instant. */
  readonly paidFrom?: Date;
  /** Payments registered before this instant. */
  readonly paidTo?: Date;
}

export interface IncomeRow {
  readonly workshopId: string;
  readonly workshopName: string;
  readonly period: string;
  readonly orders: number;
  readonly feeCentavos: number;
  /** What the students paid for the materials. */
  readonly materialsCentavos: number;
  /**
   * What the materials cost the studio: each line's own supplier cost, or its
   * price where none was loaded. Absent means the price counts as the cost.
   */
  readonly materialsCostCentavos?: number;
}

/**
 * What one workshop period registered: the paid orders' fee income (materials
 * excluded) and the distinct students behind them, as normalized emails.
 */
export interface PeriodRegistrationRow {
  readonly periodId: string;
  readonly orders: number;
  readonly feeCentavos: number;
  readonly studentEmails: readonly string[];
}

export interface PendingSummary {
  readonly total: number;
  /** Pending orders requested before the cutoff. */
  readonly older: number;
}

/** A monthly record no owner opened yet, as the panel bell shows it. */
export interface UnseenOrderRow {
  readonly id: string;
  readonly studentName: string;
  readonly workshopName: string;
  /** `YYYY-MM`. */
  readonly period: string;
  readonly requestedAt: Date;
}

/** An order still waiting for its payment: a monthly fee or a later material sale. */
export interface PendingOrderPaymentRow {
  readonly id: string;
  readonly kind: OrderKind;
  readonly studentName: string;
  readonly workshopName: string;
  /** `YYYY-MM`. */
  readonly period: string;
  /** What is owed: the fee plus the materials. */
  readonly totalCentavos: number;
  readonly requestedAt: Date;
}

export interface MaterialRow {
  readonly status: OrderStatus;
  readonly workshopId: string;
  readonly workshopName: string;
  readonly period: string;
  readonly supplierId: string;
  readonly supplierName: string;
  readonly materialName: string;
  readonly orders: number;
  readonly units: number;
  /** What the students paid. */
  readonly amountCentavos: number;
  /** What the lines cost the studio: each line's own cost, or its price where none was loaded. */
  readonly costCentavos: number;
  /** Lines with no supplier cost, whose price stands in as the cost. */
  readonly uncostedLines: number;
  /**
   * Orders with units the supplier still has to be asked for (not the studio's
   * own stock, and not an unpaid order the owner already ordered).
   */
  readonly supplierOrders: number;
  /** The units of those lines; units taken from the studio's stock are left out. */
  readonly supplierUnits: number;
}

export interface ParticipationRow {
  /** Students with a confirmed order in the period. */
  readonly students: number;
  /** Those who also have a confirmed order in another period. */
  readonly recurring: number;
}

/**
 * Aggregations other modules read for statistics. Every method returns
 * already-grouped rows, so no consumer loads orders to count them.
 */
export interface EnrollmentInsightsReader {
  ordersByStatus(
    filter: InsightsPeriodFilter,
  ): Promise<readonly OrderCountRow[]>;
  confirmedSeats(
    periodIds: readonly string[],
  ): Promise<readonly ConfirmedSeatsRow[]>;
  income(filter: IncomeFilter): Promise<readonly IncomeRow[]>;
  /** Paid-order registrations of every workshop period of a month. */
  periodRegistrations(
    period: string,
  ): Promise<readonly PeriodRegistrationRow[]>;
  pendingSummary(olderThan: Date): Promise<PendingSummary>;
  /** Material lines of orders that are not cancelled. */
  materials(filter: InsightsPeriodFilter): Promise<readonly MaterialRow[]>;
  participation(period: string): Promise<ParticipationRow>;
  /**
   * Public monthly records that were not cancelled and that no owner opened,
   * newest first. A record an admin created, and every material sale, is
   * stored already read and never appears.
   */
  unseenOrders(): Promise<readonly UnseenOrderRow[]>;
  /**
   * Every pending monthly fee and pending material sale, oldest first. There
   * is no due date: a payment stays here until it is paid or cancelled.
   */
  pendingPayments(): Promise<readonly PendingOrderPaymentRow[]>;
}
