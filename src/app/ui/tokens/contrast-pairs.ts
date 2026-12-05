/**
 * A pair of color tokens used in the contrast gate.
 *
 * @property fg - foreground token name (without `--color-` prefix)
 * @property bg - background token name (without `--color-` prefix)
 * @property kind - selects the WCAG 2.2 gate:
 *   - "text": normal text, minimum contrast 4.5
 *   - "large-text": large text, minimum contrast 3
 *   - "ui": UI components, minimum contrast 3
 *   - "decorative": decorative, no minimum contrast
 * @property usage - human-readable description of where the pair is used
 */
export interface ColorTokenPair {
  readonly fg: string;
  readonly bg: string;
  readonly kind: "text" | "large-text" | "ui" | "decorative";
  readonly usage: string;
}

/**
 * Declared color token pairs from design §3.2, in the design table order.
 */
export const COLOR_TOKEN_PAIRS: readonly ColorTokenPair[] = [
  { fg: "ink-900", bg: "canvas", kind: "text", usage: "Headings and nav" },
  { fg: "ink-900", bg: "surface", kind: "text", usage: "Headings and nav" },
  { fg: "ink-900", bg: "sand-200", kind: "text", usage: "Headings and nav" },
  { fg: "ink-700", bg: "canvas", kind: "text", usage: "Body text" },
  { fg: "ink-700", bg: "surface", kind: "text", usage: "Body text" },
  { fg: "ink-700", bg: "sand-100", kind: "text", usage: "Body text" },
  { fg: "ink-700", bg: "sand-200", kind: "text", usage: "Body text" },
  {
    fg: "ink-600",
    bg: "canvas",
    kind: "text",
    usage: "Muted text and eyebrows",
  },
  {
    fg: "ink-600",
    bg: "surface",
    kind: "text",
    usage: "Muted text and eyebrows",
  },
  {
    fg: "ink-600",
    bg: "sand-100",
    kind: "text",
    usage: "Muted text and eyebrows",
  },
  {
    fg: "white",
    bg: "clay-600",
    kind: "text",
    usage: "Primary button label and hover",
  },
  {
    fg: "white",
    bg: "clay-700",
    kind: "text",
    usage: "Primary button label and hover",
  },
  {
    fg: "clay-800",
    bg: "canvas",
    kind: "text",
    usage: "Links and text-with-arrow",
  },
  {
    fg: "clay-800",
    bg: "surface",
    kind: "text",
    usage: "Links and text-with-arrow",
  },
  {
    fg: "clay-800",
    bg: "sand-100",
    kind: "text",
    usage: "Links and text-with-arrow",
  },
  {
    fg: "clay-800",
    bg: "sand-200",
    kind: "text",
    usage: "Links and text-with-arrow",
  },
  { fg: "terracotta-700", bg: "canvas", kind: "text", usage: "Accent text" },
  { fg: "terracotta-700", bg: "surface", kind: "text", usage: "Accent text" },
  { fg: "terracotta-700", bg: "sand-200", kind: "text", usage: "Accent text" },
  { fg: "olive-800", bg: "sage-200", kind: "text", usage: "Pills" },
  {
    fg: "clay-600",
    bg: "canvas",
    kind: "ui",
    usage: "Button fill and outline border against the page",
  },
  {
    fg: "clay-600",
    bg: "surface",
    kind: "ui",
    usage: "Button fill and outline border against the page",
  },
  {
    fg: "clay-600",
    bg: "sand-200",
    kind: "ui",
    usage: "Button fill and outline border against the page",
  },
  {
    fg: "clay-600",
    bg: "canvas",
    kind: "text",
    usage: "Outline button label",
  },
  {
    fg: "clay-600",
    bg: "surface",
    kind: "text",
    usage: "Outline button label",
  },
  {
    fg: "espresso-950",
    bg: "caramel-400",
    kind: "text",
    usage: "Text on the caramel band",
  },
  {
    fg: "canvas",
    bg: "caramel-400",
    kind: "large-text",
    usage: "Accent word of a title on the caramel band",
  },
  {
    fg: "clay-600",
    bg: "caramel-400",
    kind: "ui",
    usage: "Button fill against the caramel band",
  },
  { fg: "clay-800", bg: "canvas", kind: "ui", usage: "Focus ring" },
  {
    fg: "canvas",
    bg: "cocoa-900",
    kind: "ui",
    usage: "Focus ring on the deep brown footer",
  },
  {
    fg: "espresso-950",
    bg: "caramel-400",
    kind: "ui",
    usage: "Footer social glyph and focus ring on the caramel",
  },
  {
    fg: "espresso-950",
    bg: "sand-300",
    kind: "ui",
    usage: "Footer social glyph on hover",
  },
  { fg: "ink-900", bg: "sand-300", kind: "text", usage: "Hero headings" },
  { fg: "ink-700", bg: "sand-300", kind: "text", usage: "Hero body text" },
  {
    fg: "terracotta-700",
    bg: "sand-300",
    kind: "large-text",
    usage: "Accent italic in the hero title",
  },
  {
    fg: "clay-800",
    bg: "sand-300",
    kind: "ui",
    usage: "Focus ring and arrow on the hero",
  },
  {
    fg: "clay-600",
    bg: "sand-300",
    kind: "ui",
    usage: "Hero button fill and location pin",
  },
  { fg: "clay-800", bg: "surface", kind: "ui", usage: "Focus ring" },
  { fg: "clay-800", bg: "sand-200", kind: "ui", usage: "Focus ring" },
  {
    fg: "canvas",
    bg: "cocoa-900",
    kind: "text",
    usage: "Text on the chocolate band",
  },
  {
    fg: "sand-200",
    bg: "cocoa-900",
    kind: "text",
    usage: "Secondary text on the chocolate band",
  },
  {
    fg: "apricot-300",
    bg: "cocoa-900",
    kind: "text",
    usage: "Accent text on the chocolate band",
  },
  {
    fg: "cocoa-900",
    bg: "canvas",
    kind: "text",
    usage: "Button label on canvas",
  },
  {
    fg: "cocoa-900",
    bg: "sand-200",
    kind: "text",
    usage: "Button label on sand",
  },
  { fg: "ink-900", bg: "blush-100", kind: "text", usage: "Headings on blush" },
  { fg: "ink-700", bg: "blush-100", kind: "text", usage: "Body text on blush" },
  {
    fg: "terracotta-700",
    bg: "blush-100",
    kind: "text",
    usage: "Accent text on blush",
  },
  {
    fg: "clay-800",
    bg: "blush-100",
    kind: "text",
    usage: "Clay text on blush",
  },
  {
    fg: "white",
    bg: "moss-600",
    kind: "text",
    usage: "Success button label (create, add, confirm)",
  },
  {
    fg: "white",
    bg: "moss-700",
    kind: "text",
    usage: "Success button label on hover",
  },
  {
    fg: "white",
    bg: "berry-600",
    kind: "text",
    usage: "Destructive button label (remove)",
  },
  {
    fg: "white",
    bg: "berry-700",
    kind: "text",
    usage: "Destructive button label on hover",
  },
  {
    fg: "moss-600",
    bg: "canvas",
    kind: "ui",
    usage: "Success button fill against the page",
  },
  {
    fg: "moss-600",
    bg: "surface",
    kind: "ui",
    usage: "Success button fill against cards",
  },
  {
    fg: "berry-600",
    bg: "canvas",
    kind: "ui",
    usage: "Destructive button fill against the page",
  },
  {
    fg: "berry-600",
    bg: "surface",
    kind: "ui",
    usage: "Destructive button fill against cards",
  },
  {
    fg: "tan-400",
    bg: "canvas",
    kind: "decorative",
    usage: "Ornamental rules",
  },
];

/**
 * Restricted token names (design §3.1). The gate fails if any of these
 * appear in a text pair (kind === "text").
 */
export const RESTRICTED_TOKENS: readonly string[] = ["tan-400"];
