import { AdminButton as Button } from "./admin-button";
import { AdminButtonLink } from "./admin-button-link";
import { ADMIN_CARD_GRID } from "./admin-sections";
import { adminCopy } from "./copy";
import { ReturnToFields } from "./form-fields";
import {
  MATERIALS_SEARCH_INPUT,
  MATERIALS_SEARCH_LABEL,
  MaterialsSectionTitle,
} from "./materials-section-title";
import { MoreOptions } from "./more-options";
import { StatusChip } from "./status-chip";

const copy = adminCopy.materiales.catalog;
const BASE = "/admin/materiales";

/** One simple result of the catalog search. */
export interface CatalogRow {
  readonly id: string;
  readonly anchor: string;
  readonly name: string;
  /** "Lo tenemos en el estudio". */
  readonly kept: boolean;
  readonly category: string;
  readonly supplierName: string;
  readonly variants: readonly {
    readonly id: string;
    readonly label: string;
    readonly cost: string;
    readonly price: string;
  }[];
}

/** The materials of one category. */
export interface CatalogGroup {
  readonly category: string;
  readonly rows: readonly CatalogRow[];
}

function CatalogResult({
  row,
  returnTo,
  highlighted,
}: {
  row: CatalogRow;
  returnTo: string;
  highlighted: boolean;
}) {
  return (
    <li
      id={row.anchor}
      data-highlight={highlighted ? "" : undefined}
      className={`flex scroll-mt-20 flex-col gap-3 rounded-md bg-surface p-4 shadow-card ${highlighted ? "ring-4 ring-clay-800" : ""}`}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="text-lg font-semibold text-ink-900">{row.name}</span>
        <StatusChip
          status={row.kept ? "active" : "requested"}
          label={row.kept ? copy.kept : copy.ordered}
        />
        <div className="basis-full text-base text-ink-700">
          <p>{copy.category(row.category)}</p>
          <p>{copy.supplier(row.supplierName)}</p>
        </div>
      </div>
      <table
        aria-label={copy.variantsOf(row.name)}
        className="w-full border-t border-sand-200 text-base text-ink-700"
      >
        <thead>
          <tr>
            <th scope="col" className="pt-3 pb-1 text-left font-semibold">
              {copy.measure}
            </th>
            <th scope="col" className="pt-3 pb-1 pl-3 text-right font-semibold">
              {copy.cost}
            </th>
            <th scope="col" className="pt-3 pb-1 pl-3 text-right font-semibold">
              {copy.price}
            </th>
          </tr>
        </thead>
        <tbody>
          {row.variants.map((variant) => (
            <tr key={variant.id} className="align-top">
              <th
                scope="row"
                className="py-0.5 text-left font-normal [overflow-wrap:anywhere]"
              >
                {variant.label}
              </th>
              <td className="py-0.5 pl-3 text-right whitespace-nowrap">
                {variant.cost}
              </td>
              <td className="py-0.5 pl-3 text-right font-semibold whitespace-nowrap text-ink-900">
                {variant.price}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-auto flex flex-wrap items-center gap-2">
        <a
          href={`${BASE}/${row.id}`}
          aria-label={copy.editOf(row.name)}
          className="-ml-2 inline-flex min-h-12 items-center rounded-md px-2 text-lg font-semibold text-clay-800 underline underline-offset-4 hover:bg-sand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay-800"
        >
          {copy.edit}
        </a>
        <form method="post" className="contents">
          <input type="hidden" name="intent" value="set-kept" />
          <input type="hidden" name="materialId" value={row.id} />
          <input type="hidden" name="kept" value={row.kept ? "0" : "1"} />
          <ReturnToFields to={returnTo} anchor={row.anchor} />
          <Button
            type="submit"
            variant={row.kept ? "outline" : "success"}
            aria-label={
              row.kept ? copy.unkeepOf(row.name) : copy.keepOf(row.name)
            }
          >
            {row.kept ? copy.unkeep : copy.keep}
          </Button>
        </form>
      </div>
    </li>
  );
}

function CatalogList({
  label,
  rows,
  returnTo,
  highlightId,
}: {
  label: string;
  rows: readonly CatalogRow[];
  returnTo: string;
  highlightId: string | undefined;
}) {
  return (
    <ul aria-label={label} className={ADMIN_CARD_GRID}>
      {rows.map((row) => (
        <CatalogResult
          key={row.id}
          row={row}
          returnTo={returnTo}
          highlighted={row.id === highlightId}
        />
      ))}
    </ul>
  );
}

/**
 * "Catálogo": a search, and the whole catalog by category for an owner who does
 * not recall a name. Nothing else until one of them is asked for. Each result
 * says its category, its supplier and every measure with its cost and price, next to
 * Editar and the yes or no "Lo tenemos en el estudio".
 */
export function CatalogSection({
  rows,
  found,
  total,
  groups,
  query,
  studioQuery,
  period,
  estado,
  returnTo,
  highlightId,
}: {
  rows: readonly CatalogRow[];
  /** How many materials matched the search. */
  found: number;
  /** How many materials the catalog holds. */
  total: number;
  /** The whole catalog by category, only when the owner asks for it. */
  groups?: readonly CatalogGroup[] | undefined;
  query: string;
  studioQuery: string;
  period: string;
  estado: string;
  returnTo: string;
  highlightId?: string | undefined;
}) {
  const address = new URLSearchParams();
  if (studioQuery) address.set("estudio", studioQuery);
  address.set("mes", period);
  if (estado !== "activos") address.set("estado", estado);
  if (!groups) address.set("todos", "1");
  return (
    <section
      id="catalogo"
      aria-labelledby="catalogo-title"
      className="flex scroll-mt-20 flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <MaterialsSectionTitle
          id="catalogo-title"
          title={copy.title}
          count={total}
        />
        <AdminButtonLink href={`${BASE}/nuevo`} variant="success">
          {adminCopy.materiales.stock.newAction}
        </AdminButtonLink>
      </div>
      <form
        role="search"
        aria-label={copy.searchAction}
        method="get"
        action={`${BASE}#catalogo`}
        className="flex flex-wrap items-end gap-3"
      >
        <input type="hidden" name="mes" value={period} />
        {studioQuery && (
          <input type="hidden" name="estudio" value={studioQuery} />
        )}
        {estado === "activos" ? null : (
          <input type="hidden" name="estado" value={estado} />
        )}
        <label className={MATERIALS_SEARCH_LABEL}>
          {copy.search}
          <input
            type="search"
            name="q"
            defaultValue={query}
            autoComplete="off"
            className={MATERIALS_SEARCH_INPUT}
          />
        </label>
        <Button type="submit" variant="outline">
          {copy.searchAction}
        </Button>
        {total === 0 ? null : (
          <AdminButtonLink
            href={`${BASE}?${address.toString()}#catalogo`}
            variant="outline"
          >
            {groups ? copy.hideAll : copy.showAll}
          </AdminButtonLink>
        )}
      </form>
      {groups && total > 0 ? (
        <div className="flex flex-col">
          {groups.map((group) => (
            <MoreOptions
              key={group.category}
              label={copy.group(group.category, group.rows.length)}
              defaultOpen={group.rows.some((row) => row.id === highlightId)}
            >
              <div className="pb-4">
                <CatalogList
                  label={copy.groupLabel(group.category)}
                  rows={group.rows}
                  returnTo={returnTo}
                  highlightId={highlightId}
                />
              </div>
            </MoreOptions>
          ))}
        </div>
      ) : query === "" ? (
        <p className="text-lg text-ink-700">
          {total === 0 ? copy.empty : copy.hint}
        </p>
      ) : rows.length === 0 ? (
        <p className="text-lg text-ink-700">{copy.emptyFound}</p>
      ) : (
        <>
          <CatalogList
            label={copy.listLabel}
            rows={rows}
            returnTo={returnTo}
            highlightId={highlightId}
          />
          {found > rows.length ? (
            <p className="text-lg text-ink-700">
              {copy.more(rows.length, found)}
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}
