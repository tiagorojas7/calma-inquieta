import type { ReactNode } from "react";
import { AdminEmptyState } from "./empty-state";

export interface DataTableColumn<Row> {
  readonly key: string;
  readonly header: string;
  /** Numbers read better flush right, like a spreadsheet. */
  readonly align?: "right";
  /** Keeps a code, an amount or a date on one line. */
  readonly nowrap?: boolean;
  readonly cell: (row: Row) => ReactNode;
}

function cellClasses<Row>(
  column: DataTableColumn<Row>,
  padding: string,
): string {
  return [
    padding,
    column.align === "right" ? "text-right tabular-nums" : "",
    column.nowrap === true ? "whitespace-nowrap" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Admin list table. It scrolls inside its own labelled region so a wide table
 * never makes the page scroll sideways at 360 px; with no rows it shows the
 * empty state instead.
 */
export function DataTable<Row>({
  caption,
  columns,
  rows,
  rowKey,
  rowClassName,
  empty,
  compact = false,
}: {
  caption: string;
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  /** Sets one row apart, such as a totals row. */
  rowClassName?: ((row: Row) => string) | undefined;
  /** For many columns: tighter cells, and headings that may take two lines. */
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
  const padding = compact ? "px-2 py-2" : "px-4 py-3";
  const heading = compact ? "align-bottom" : "whitespace-nowrap";
  return (
    <div
      role="region"
      aria-label={caption}
      tabIndex={0}
      className="overflow-x-auto rounded-md bg-surface shadow-card"
    >
      <table className="w-full text-left text-base text-ink-700">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-sand-100 text-ink-900">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`${heading} ${padding} font-semibold ${column.align === "right" ? "text-right" : ""}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              className={`border-t border-sand-200 ${rowClassName?.(row) ?? ""}`}
            >
              {columns.map((column) => (
                <td key={column.key} className={cellClasses(column, padding)}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
