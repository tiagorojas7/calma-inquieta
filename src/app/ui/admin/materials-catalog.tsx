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
    readonly price: string;
  }[];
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
      <dl
        aria-label={copy.variantsOf(row.name)}
        className="flex w-full flex-col gap-1 border-t border-sand-200 pt-3 text-base"
      >
        {row.variants.map((variant) => (
          <div key={variant.id} className="flex justify-between gap-4">
            <dt className="min-w-0 break-words text-ink-700">
              {variant.label}
            </dt>
            <dd className="shrink-0 font-semibold text-ink-900">
              {variant.price}
            </dd>
          </div>
        ))}
      </dl>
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

/**
 * "Catálogo": a search and nothing else until the owner searches. Each result
 * says its category, its supplier and every measure with its price, next to
 * Editar and the yes or no "Lo tenemos en el estudio".
 */
export function CatalogSection({
  rows,
  found,
  total,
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
  query: string;
  studioQuery: string;
  period: string;
  estado: string;
  returnTo: string;
  highlightId?: string | undefined;
}) {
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
      </form>
      {query === "" ? (
        <p className="text-lg text-ink-700">
          {total === 0 ? copy.empty : copy.hint}
        </p>
      ) : rows.length === 0 ? (
        <p className="text-lg text-ink-700">{copy.emptyFound}</p>
      ) : (
        <>
          <ul aria-label={copy.listLabel} className={ADMIN_CARD_GRID}>
            {rows.map((row) => (
              <CatalogResult
                key={row.id}
                row={row}
                returnTo={returnTo}
                highlighted={row.id === highlightId}
              />
            ))}
          </ul>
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
