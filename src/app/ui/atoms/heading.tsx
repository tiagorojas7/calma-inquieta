/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import type { ElementType, HTMLAttributes, PropsWithChildren } from "react";

const headingClasses: Record<string, string> = {
  // Line heights and tracking come from the --text-* tokens. Títulos 1
  // (display, h1, h2) is the one-weight headline face in capitals; Títulos 2
  // (h3) is the medium sans, so the two levels never read alike.
  display: "font-headline text-display font-normal uppercase text-ink-900",
  h1: "font-headline text-display font-normal uppercase text-ink-900",
  h2: "font-headline text-h2 font-normal uppercase text-ink-900",
  h3: "font-display text-h3 font-medium text-ink-900",
  h4: "font-sans text-base font-semibold leading-tight text-ink-900",
};
const textClasses: Record<string, string> = {
  default: "text-base text-ink-700",
  strong: "text-base text-ink-900",
  muted: "text-base text-ink-600",
  accent: "text-base text-clay-800",
};

export function Heading({
  level = 2,
  size = `h${String(level)}`,
  className = "",
  children,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLHeadingElement>> & {
  level?: 1 | 2 | 3 | 4;
  size?: string;
}) {
  const Tag = `h${String(level)}` as ElementType;
  const headingClass = headingClasses[size as string] ?? headingClasses.h2;
  return (
    <Tag
      {...props}
      className={`${headingClass as string} ${className as string}`}
      data-size={size}
    >
      {children}
    </Tag>
  );
}
export function Text({
  as: Tag = "p",
  tone = "default",
  className = "",
  children,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLElement>> & {
  as?: "p" | "span";
  tone?: string;
}) {
  const textClass = textClasses[tone as string] ?? textClasses.default;
  return (
    <Tag
      {...props}
      className={`${textClass as string} ${className as string}`}
      data-tone={tone}
    >
      {children}
    </Tag>
  );
}
export function Eyebrow({
  className = "",
  children,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLSpanElement>>) {
  return (
    <span
      {...props}
      className={`font-sans eyebrow-mark text-eyebrow font-semibold uppercase tracking-eyebrow text-terracotta-700 ${className as string}`}
      data-eyebrow="true"
    >
      {children}
    </span>
  );
}
