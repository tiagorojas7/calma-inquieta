import { useId, type ReactNode } from "react";
import { Heading } from "../atoms/heading";
import { Icon } from "../atoms/icon";
import { AdminEmptyState } from "./empty-state";

/**
 * A form or panel on its own raised sheet, as wide as the content. A long form
 * splits its field groups with `AdminColumns` so a desktop fills both halves.
 */
export const ADMIN_SHEET =
  "flex w-full flex-col gap-4 rounded-md bg-surface p-5 shadow-card lg:p-6";

/**
 * The cards of a list: one column on a phone, two on a tablet, three on a
 * laptop and four on a wide screen, so a list fills the desktop width.
 */
export const ADMIN_CARD_GRID =
  "grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3 min-[1760px]:grid-cols-4";

/**
 * Cards that end in a row of actions (pay, another amount, cancel) need about
 * 480 px to keep that row on one line: two to a laptop row, three only on a
 * wide screen.
 */
export const ADMIN_WIDE_CARD_GRID =
  "grid grid-cols-1 gap-3 lg:grid-cols-2 min-[1760px]:grid-cols-3";

/**
 * Two balanced columns on a desktop, one after the other below it. The start
 * column comes first in reading and tab order. Forms put their main fields in
 * `start` and the secondary groups (images, materials, options) in `end`;
 * detail screens split their sections the same way.
 */
export function AdminColumns({
  start,
  end,
}: {
  start: ReactNode;
  end: ReactNode;
}) {
  return (
    <div
      data-columns
      className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start lg:gap-x-8 lg:gap-y-6"
    >
      <div className="flex min-w-0 flex-col gap-4">{start}</div>
      <div className="flex min-w-0 flex-col gap-4">{end}</div>
    </div>
  );
}

/** The surface of a section whose heading and content the screen writes itself. */
export const ADMIN_PANEL =
  "flex flex-col gap-4 rounded-md bg-surface p-5 shadow-card lg:p-6";

/** The name that opens a list card: a title first, a link on hover. */
export const ADMIN_CARD_TITLE =
  "inline-flex min-h-11 items-center font-display text-xl font-semibold text-ink-900 underline-offset-4 hover:text-clay-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay-800";

/** Two short fields side by side on a form, stacked on a phone. */
export function AdminFieldPair({ children }: { children: ReactNode }) {
  return (
    <div data-field-pair className="grid gap-4 sm:grid-cols-2">
      {children}
    </div>
  );
}

/** A filter of a list: the active one is filled, so it never reads as a link. */
export function adminFilterClasses(active: boolean): string {
  const state = active
    ? "bg-clay-800 text-white shadow-button"
    : "border border-admin-line bg-surface text-clay-800 hover:bg-sand-100";
  return `inline-flex min-h-11 items-center gap-2 rounded-pill px-4 text-sm font-semibold transition-colors duration-200 ease-calm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay-800 ${state}`;
}

/** Class list for a card that is one big tap target (see `.admin-tap`). */
export const ADMIN_TAP_CARD = "admin-tap relative pr-12";

/**
 * The overlay and chevron that turn a whole card into a tap target. The
 * overlay anchor is hidden from assistive tech and the tab order: the named
 * link inside the card stays the one accessible destination.
 */
export function AdminTapTarget({ href }: { href: string }) {
  return (
    <>
      <a href={href} data-tap="" aria-hidden="true" tabIndex={-1} />
      <Icon
        name="chevron-right"
        size={28}
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-clay-800"
      />
    </>
  );
}

/**
 * Mobile-first replacement for a wide list table: one card per row, with no
 * horizontal scroll. The caller renders each card's content. With `href`, the
 * whole card opens that destination and shows a chevron.
 */
export function AdminCardList<Row>({
  label,
  rows,
  rowKey,
  card,
  empty,
  href,
  wide = false,
}: {
  label: string;
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  card: (row: Row) => ReactNode;
  href?: ((row: Row) => string | undefined) | undefined;
  /** Cards that end in a row of actions: see `ADMIN_WIDE_CARD_GRID`. */
  wide?: boolean;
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
    <ul
      aria-label={label}
      className={wide ? ADMIN_WIDE_CARD_GRID : ADMIN_CARD_GRID}
    >
      {rows.map((row) => {
        const destination = href?.(row);
        return (
          <li
            key={rowKey(row)}
            className={`flex flex-col gap-2 rounded-md bg-surface p-4 shadow-card ${destination ? ADMIN_TAP_CARD : ""}`}
          >
            {card(row)}
            {destination ? <AdminTapTarget href={destination} /> : null}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The title of a section, with an optional few words under it and an action on
 * the same row. `AdminSection` uses it, and screens that lay out their own
 * surface (for example a list of cards) use it directly.
 */
export function AdminSectionHeading({
  title,
  description,
  actions,
  level = 2,
  id,
}: {
  title: string;
  description?: ReactNode | undefined;
  actions?: ReactNode | undefined;
  level?: 2 | 3;
  id?: string | undefined;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <Heading level={level} {...(id ? { id } : {})}>
          {title}
        </Heading>
        {description ? (
          <p className="text-sm text-ink-700">{description}</p>
        ) : null}
      </div>
      {actions}
    </div>
  );
}

/**
 * A section on its own raised panel: the title, an optional subtitle and action
 * on one row, then the content. Sections read as separate surfaces on the page,
 * so a screen is not one flat run of headings and rows.
 */
export function AdminSection({
  title,
  description,
  actions,
  className = "",
  children,
}: {
  title: string;
  description?: ReactNode | undefined;
  actions?: ReactNode | undefined;
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className={`flex flex-col gap-4 rounded-md bg-surface p-5 shadow-card lg:p-6 ${className}`}
    >
      <AdminSectionHeading
        id={id}
        title={title}
        description={description}
        actions={actions}
      />
      {children}
    </section>
  );
}

/**
 * Separated section for archive, cancel and delete actions, so a destructive
 * button never sits next to the primary save action.
 */
export function AdminDangerZone({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="flex max-w-prose flex-col gap-3 rounded-md border border-terracotta-700 p-4"
    >
      <Heading level={2} size="h3">
        {title}
      </Heading>
      {children}
    </section>
  );
}
