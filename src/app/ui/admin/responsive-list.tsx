import type { ReactNode } from "react";
import { AdminCardList } from "./admin-sections";
import { DataTable, type DataTableColumn } from "./data-table";
import { AdminEmptyState } from "./empty-state";

/**
 * Long admin lists: cards below the `xl` breakpoint, a real table from `xl`
 * (next to the side menu a table only fits from there without squeezing).
 * Each copy sits in a wrapper that is display-none outside its own breakpoint,
 * so only the visible one is in the accessibility tree. With no rows the empty
 * state renders once.
 */
export function ResponsiveList<Row>({
  label,
  columns,
  rows,
  rowKey,
  rowClassName,
  card,
  empty,
  compact,
}: {
  label: string;
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  /** Sets one table row apart, such as a totals row. */
  rowClassName?: ((row: Row) => string) | undefined;
  card: (row: Row) => ReactNode;
  /** Passed to the table: see `DataTable`. */
  compact?: boolean;
  empty: {
    title: string;
    message: string;
    action: {
      href: string;
      label: string;
      variant?: "success" | "primary" | "secondary";
    };
  };
}) {
  if (rows.length === 0) return <AdminEmptyState {...empty} />;
  return (
    <>
      <div className="xl:hidden">
        <AdminCardList
          label={label}
          rows={rows}
          rowKey={rowKey}
          card={card}
          empty={empty}
        />
      </div>
      <div className="hidden xl:block">
        <DataTable
          caption={label}
          columns={columns}
          rows={rows}
          rowKey={rowKey}
          rowClassName={rowClassName}
          empty={empty}
          {...(compact === undefined ? {} : { compact })}
        />
      </div>
    </>
  );
}
