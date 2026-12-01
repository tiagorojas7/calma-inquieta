import { Text } from "../atoms/heading";
import { AdminButton } from "./admin-button";
import { AdminPageHeader } from "./admin-page";
import { ADMIN_CARD_TITLE, AdminCardList } from "./admin-sections";
import { SelectField } from "./form-fields";
import { adminMicrocopy } from "./microcopy";
import { MoreOptions } from "./more-options";
import { PrivateEventStatusBadge } from "./private-event-status-badge";

export interface PrivateEventRow {
  readonly id: string;
  readonly receivedOn: string;
  readonly name: string;
  readonly desiredDate: string;
  readonly place: string;
  readonly participants: number;
  readonly status: string;
  readonly statusLabel: string;
}

export interface PrivateEventsListProps {
  readonly rows: readonly PrivateEventRow[];
  /** `""` shows every status. */
  readonly filter: string;
  readonly statusOptions: readonly { value: string; label: string }[];
}

const copy = adminMicrocopy.privateEvents;

/**
 * Private-event inbox. The filter is a plain GET form and every link a plain
 * anchor: the Worker gate refuses the `.data` requests a client navigation makes.
 */
export function PrivateEventsList({
  rows,
  filter,
  statusOptions,
}: PrivateEventsListProps) {
  return (
    <section className="flex flex-col gap-4">
      <AdminPageHeader
        title={copy.title}
        breadcrumbs={[
          { label: "Panel", href: "/admin" },
          { label: copy.title },
        ]}
      />
      <div className="rounded-md bg-surface p-5 shadow-card lg:p-6">
        <MoreOptions label={copy.filters.summary} defaultOpen={filter !== ""}>
          <form
            role="search"
            method="get"
            action="/admin/eventos"
            aria-label={copy.filterLabel}
            className="flex flex-col gap-4"
          >
            <div className="grid gap-4 lg:grid-cols-3">
              <SelectField
                label={copy.filters.status}
                name="estado"
                defaultValue={filter}
                options={[
                  { value: "", label: copy.filters.all },
                  ...statusOptions,
                ]}
              />
            </div>
            <div>
              <AdminButton type="submit" variant="outline">
                {copy.filters.apply}
              </AdminButton>
            </div>
          </form>
        </MoreOptions>
      </div>
      <Text tone="muted">{copy.count(rows.length)}</Text>
      <AdminCardList
        label={copy.title}
        rows={rows}
        rowKey={(row) => row.id}
        href={(row) => `/admin/eventos/${row.id}`}
        card={(row) => (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <a href={`/admin/eventos/${row.id}`} className={ADMIN_CARD_TITLE}>
                {row.name}
              </a>
              <PrivateEventStatusBadge
                status={row.status}
                label={row.statusLabel}
              />
            </div>
            <Text tone="muted">{row.place}</Text>
            <dl className="grid gap-1 text-sm text-ink-700">
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-semibold">{copy.cardLabels.date}</dt>
                <dd>{row.desiredDate}</dd>
              </div>
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-semibold">{copy.cardLabels.people}</dt>
                <dd>{String(row.participants)}</dd>
              </div>
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-semibold">{copy.cardLabels.received}</dt>
                <dd>{row.receivedOn}</dd>
              </div>
            </dl>
          </>
        )}
        empty={{
          title: copy.empty.title,
          message: copy.empty.message,
          action: { href: "/admin/eventos", label: copy.empty.action },
        }}
      />
    </section>
  );
}
