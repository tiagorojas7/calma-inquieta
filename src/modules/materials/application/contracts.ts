import type { AdminActor } from "~/modules/admin-access";
import type {
  AdminFailure,
  Audit,
  Invalid,
  NotFound,
  Result,
} from "~/modules/_shared";
import type { ImageUse } from "~/modules/media";
import type { CatalogFileError, CatalogRowCode } from "../domain/catalog-csv";
import type { MaterialDraft, MaterialField } from "../domain/material-core";
import type {
  StockAdjustmentDraft,
  StockAdjustmentField,
} from "../domain/stock-core";
import type { SupplierDraft, SupplierField } from "../domain/supplier-core";

export type { MaterialDraft, MaterialField } from "../domain/material-core";
export type {
  StockAdjustmentDraft,
  StockAdjustmentField,
} from "../domain/stock-core";
export type { SupplierDraft, SupplierField } from "../domain/supplier-core";

export const DEFAULT_VARIANT_LABEL = "Única";
export interface Supplier {
  readonly id: string;
  readonly name: string;
  readonly phone: string | null;
  readonly email: string | null;
  readonly notes: string | null;
  readonly active: boolean;
  readonly audit: Audit;
}
export interface SuppliersService {
  list(
    a: AdminActor,
    f?: { readonly active?: boolean },
  ): Promise<Result<readonly Supplier[], AdminFailure>>;
  get(
    a: AdminActor,
    id: string,
  ): Promise<Result<Supplier, AdminFailure | NotFound>>;
  create(
    a: AdminActor,
    d: SupplierDraft,
  ): Promise<Result<Supplier, AdminFailure | Invalid<SupplierField>>>;
  update(
    a: AdminActor,
    id: string,
    d: SupplierDraft,
  ): Promise<
    Result<Supplier, AdminFailure | NotFound | Invalid<SupplierField>>
  >;
  archive(
    a: AdminActor,
    id: string,
  ): Promise<Result<Supplier, AdminFailure | NotFound>>;
  reactivate(
    a: AdminActor,
    id: string,
  ): Promise<Result<Supplier, AdminFailure | NotFound | Invalid<"name">>>;
}
export interface MaterialVariant {
  readonly id: string;
  readonly label: string;
  /** Null means "consultar precio". */
  readonly price: import("~/modules/_shared").Money | null;
  /** Current supplier cost; null until the owner loads it. */
  readonly cost: import("~/modules/_shared").Money | null;
  readonly available: boolean;
  readonly used: boolean;
  readonly position: number;
  readonly swatch: string | null;
}
export interface Material {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: string;
  readonly supplier: Supplier;
  readonly available: boolean;
  readonly active: boolean;
  /** "Lo tenemos en el estudio": the studio keeps units of it. Absent reads as no. */
  readonly keptInStudio?: boolean;
  readonly image: ImageUse | null;
  readonly variants: readonly MaterialVariant[];
  readonly audit: Audit;
}
export interface MaterialSummary {
  readonly id: string;
  readonly name: string;
  readonly hasImage: boolean;
  readonly category: string;
  readonly supplierName: string;
  readonly variantCount: number;
  readonly active: boolean;
  readonly available: boolean;
}
/** One variant of a stock overview row: its price and cost in whole pesos and its units. */
export interface MaterialStockVariant {
  readonly id: string;
  readonly label: string;
  /** Whole pesos; null means "consultar precio". */
  readonly price: number | null;
  /** Whole pesos; null until the owner loads the supplier cost. */
  readonly cost: number | null;
  readonly available: boolean;
  /** Units the studio holds; no stock row reads 0. */
  readonly onHand: number;
}
/** A material with the units on hand of each variant, for the Materiales screen. */
export interface MaterialStockRow {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly supplierName: string;
  readonly active: boolean;
  readonly available: boolean;
  /** "Lo tenemos en el estudio". */
  readonly keptInStudio: boolean;
  readonly variants: readonly MaterialStockVariant[];
  /** The units of every variant together. */
  readonly onHand: number;
}
/** The starting units of a new material, as typed. */
export type StartingStockField =
  "startingStock" | `startingStockExtra:${number}`;
/** A manual stock subtraction larger than the units on hand. */
export interface InsufficientStock {
  readonly kind: "insufficient-stock";
  readonly onHand: number;
}
export type MaterialError =
  Invalid<MaterialField> | { readonly kind: "variant-in-use" };
export type CatalogImportIssueCode = CatalogRowCode | "other-supplier";
export interface CatalogImportIssue {
  readonly line: number;
  readonly code: CatalogImportIssueCode;
}
export interface CatalogImportItem {
  readonly line: number;
  readonly product: string;
  readonly measure: string;
  readonly kind:
    | "new-material"
    | "new-variant"
    | "price-change"
    | "cost-change"
    | "unchanged";
  /**
   * Whole pesos of what changes: the cost for "cost-change", else the price.
   * Null means "consultar precio", no previous variant or no previous cost.
   */
  readonly from: number | null;
  readonly to: number | null;
}
export interface CatalogImportPlan {
  readonly supplierName: string;
  readonly rowCount: number;
  readonly newMaterials: number;
  readonly newVariants: number;
  readonly priceChanges: number;
  /** Variants whose cost changes while the price stays. */
  readonly costChanges: number;
  readonly unchanged: number;
  readonly errors: readonly CatalogImportIssue[];
  readonly items: readonly CatalogImportItem[];
}
export type CatalogImportError =
  | NotFound
  | Invalid<"supplierId">
  | { readonly kind: "file"; readonly reason: CatalogFileError }
  | { readonly kind: "has-errors" };
export interface PriceRaiseScope {
  readonly supplierId?: string;
  readonly category?: string;
}
export interface PriceRaisePlan {
  readonly percent: number;
  readonly materialCount: number;
  readonly variantCount: number;
  readonly skippedWithoutPrice: number;
  /** Sum of the affected variant prices, in whole pesos. */
  readonly beforeTotal: number;
  readonly afterTotal: number;
  readonly changes: readonly {
    readonly materialId: string;
    readonly name: string;
    readonly variants: readonly {
      readonly label: string;
      readonly from: number;
      readonly to: number;
    }[];
  }[];
}
export type PriceRaiseError =
  { readonly kind: "invalid-percent" } | { readonly kind: "no-scope" };
export interface MaterialLookup {
  findByIds(ids: readonly string[]): Promise<ReadonlyMap<string, Material>>;
}
export interface OfferedMaterialSnapshot {
  readonly materialId: string;
  readonly name: string;
  readonly category: string;
  readonly active: boolean;
  readonly available: boolean;
  readonly supplierId: string;
  readonly supplierName: string;
  /** Public asset projection; null when unset or the asset no longer exists. */
  readonly image: {
    readonly src: string;
    readonly alt: string;
    readonly width: number;
    readonly height: number;
  } | null;
  readonly variants: readonly {
    readonly variantId: string;
    readonly label: string;
    /** Null means "consultar precio": never orderable. */
    readonly unitPrice: import("~/modules/_shared").Money | null;
    readonly available: boolean;
    readonly swatch: string | null;
  }[];
}
/** Actorless current-sale read for enrollment composition. */
export interface OfferedMaterialSnapshotsLookup {
  findOfferedMaterialSnapshots(
    materialIds: readonly string[],
  ): Promise<ReadonlyMap<string, OfferedMaterialSnapshot>>;
}
/** One orderable catalog variant an owner may add to a hand-made enrollment. */
export interface SaleVariantOption {
  readonly materialId: string;
  readonly variantId: string;
  readonly materialName: string;
  readonly variantLabel: string;
  readonly unitPrice: import("~/modules/_shared").Money;
  /** "Lo tenemos en el estudio": when not, the sale says it is ordered. */
  readonly keptInStudio: boolean;
}
/** A material with the sale facts a hand-made enrollment snapshots. */
export interface SaleCatalogMaterial {
  readonly materialId: string;
  readonly name: string;
  readonly active: boolean;
  readonly available: boolean;
  readonly supplierId: string;
  readonly supplierName: string;
  readonly variants: readonly {
    readonly variantId: string;
    readonly label: string;
    /** Null means "consultar precio": never orderable. */
    readonly unitPrice: import("~/modules/_shared").Money | null;
    readonly available: boolean;
  }[];
}
/** Actorless read of the whole sale catalog, archived and unavailable included. */
export interface SaleCatalogReader {
  listSaleCatalog(): Promise<readonly SaleCatalogMaterial[]>;
}
export interface MaterialsService {
  list(
    a: AdminActor,
    f: {
      readonly state: "active" | "inactive" | "all";
      readonly category?: string;
      readonly supplierId?: string;
      readonly withoutImage?: boolean;
    },
  ): Promise<Result<readonly MaterialSummary[], AdminFailure>>;
  listSelectable(
    a: AdminActor,
  ): Promise<Result<readonly MaterialSummary[], AdminFailure>>;
  /** Active, available variants with a price, for hand-made enrollments. */
  listSaleVariants(
    a: AdminActor,
  ): Promise<Result<readonly SaleVariantOption[], AdminFailure>>;
  get(
    a: AdminActor,
    id: string,
  ): Promise<Result<Material, AdminFailure | NotFound>>;
  create(
    a: AdminActor,
    d: MaterialDraft,
  ): Promise<Result<Material, AdminFailure | MaterialError>>;
  update(
    a: AdminActor,
    id: string,
    d: MaterialDraft,
  ): Promise<Result<Material, AdminFailure | NotFound | MaterialError>>;
  deactivate(
    a: AdminActor,
    id: string,
  ): Promise<Result<Material, AdminFailure | NotFound>>;
  /** Irreversible removal, refused when stock history or another record refers to it. */
  deletePermanent(
    a: AdminActor,
    id: string,
  ): Promise<
    Result<void, AdminFailure | NotFound | { readonly kind: "in-use" }>
  >;
  reactivate(
    a: AdminActor,
    id: string,
  ): Promise<Result<Material, AdminFailure | NotFound | Invalid<"name">>>;
  /** Marks or unmarks "Lo tenemos en el estudio" and changes nothing else. */
  setKeptInStudio(
    a: AdminActor,
    id: string,
    kept: boolean,
  ): Promise<Result<Material, AdminFailure | NotFound>>;
  categorySuggestions(
    a: AdminActor,
  ): Promise<Result<readonly string[], AdminFailure>>;
  /** On-hand units per variant id of the material; no stock row reads 0. */
  stockOf(
    a: AdminActor,
    materialId: string,
  ): Promise<Result<ReadonlyMap<string, number>, AdminFailure | NotFound>>;
  /**
   * Adds (positive delta) or removes (negative) whole units of one variant
   * with a required reason, auditing who and when. A removal that would leave
   * fewer than 0 units is refused as `insufficient-stock` and changes nothing.
   * Adding units to a material not kept in the studio marks it as kept; nothing
   * unmarks it but `setKeptInStudio`.
   */
  adjustStock(
    a: AdminActor,
    materialId: string,
    variantId: string,
    d: StockAdjustmentDraft,
  ): Promise<
    Result<
      { readonly onHand: number },
      | AdminFailure
      | NotFound
      | Invalid<StockAdjustmentField>
      | InsufficientStock
    >
  >;
  /** Materials with the units on hand of each variant, read with one stock query. */
  listWithStock(
    a: AdminActor,
    f: { readonly state: "active" | "inactive" | "all" },
  ): Promise<Result<readonly MaterialStockRow[], AdminFailure>>;
  /**
   * Creates the material like `create` and records initial units for each
   * variant. A string is the legacy first-variant form; an array follows the
   * variant order. Blank or 0 records nothing. Bad units are refused before
   * anything is created.
   */
  createWithStock(
    a: AdminActor,
    d: MaterialDraft,
    startingStock: string | readonly string[],
  ): Promise<
    Result<
      { readonly material: Material; readonly onHand: number },
      | AdminFailure
      | Invalid<MaterialField | StartingStockField>
      | { readonly kind: "variant-in-use" }
    >
  >;
  setImage(
    a: AdminActor,
    id: string,
    image: { readonly assetId: string; readonly alt: string },
  ): Promise<Result<Material, AdminFailure | NotFound | Invalid<"image">>>;
  previewCatalogImport(
    a: AdminActor,
    supplierId: string,
    csv: string,
  ): Promise<Result<CatalogImportPlan, AdminFailure | CatalogImportError>>;
  importCatalog(
    a: AdminActor,
    supplierId: string,
    csv: string,
  ): Promise<Result<CatalogImportPlan, AdminFailure | CatalogImportError>>;
  previewPriceRaise(
    a: AdminActor,
    scope: PriceRaiseScope,
    percent: number,
  ): Promise<Result<PriceRaisePlan, AdminFailure | PriceRaiseError>>;
  raisePrices(
    a: AdminActor,
    scope: PriceRaiseScope,
    percent: number,
  ): Promise<Result<PriceRaisePlan, AdminFailure | PriceRaiseError>>;
}
