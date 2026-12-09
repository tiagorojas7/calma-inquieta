import { Heading } from "../atoms/heading";
import { ActivityCard } from "../molecules/activity-card";
import { EmptyState } from "../molecules/empty-state";
type Activity = Parameters<typeof ActivityCard>[0] & { id: string };
export function ActivityShowcase({
  title = "Talleres mensuales",
  subtitle,
  items,
  emptyMessage = "Pronto vamos a compartir nuevas propuestas.",
  emptyAction,
}: {
  title?: string;
  /** A short line under the heading. */
  subtitle?: string;
  items: readonly Activity[];
  emptyMessage?: string;
  emptyAction: { href: string; label: string };
}) {
  return (
    <section className="flex flex-col gap-module">
      <div className="flex flex-col gap-2">
        <Heading level={2}>{title}</Heading>
        {subtitle ? (
          <p className="font-sans text-sm font-semibold uppercase tracking-widest text-ink-700">
            {subtitle}
          </p>
        ) : null}
      </div>
      {items.length ? (
        <div className="grid gap-6 md:grid-cols-3">
          {items.map(({ id, ...item }) => (
            <ActivityCard key={id} {...item} />
          ))}
        </div>
      ) : (
        <EmptyState message={emptyMessage} actions={[emptyAction]} />
      )}
    </section>
  );
}
