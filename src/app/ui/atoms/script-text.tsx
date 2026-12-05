import type { HTMLAttributes, PropsWithChildren } from "react";

/**
 * Handwritten accent (S3, branding "Detalles"): Qwitcher Grypen for notes
 * and highlighted phrases. The `text-script` token never goes below 2.25rem
 * (36 px), because the script's x-height is tiny. Decorative emphasis only: keep the surrounding sentence readable
 * without it.
 */
const toneClasses = {
  accent: "text-terracotta-700",
  ink: "text-ink-900",
  espresso: "text-espresso-950",
  light: "text-canvas",
} as const;

export type ScriptTextTone = keyof typeof toneClasses;

export function ScriptText({
  as: Tag = "span",
  tone = "accent",
  className = "",
  children,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLElement>> & {
  as?: "span" | "p" | "div";
  /** accent: terracotta on canvas/sand; ink: ink-900; espresso: on caramel paper; light: canvas on a clay band. */
  tone?: ScriptTextTone;
}) {
  return (
    <Tag
      {...props}
      data-script="true"
      className={`font-script text-script font-bold ${toneClasses[tone]} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}
