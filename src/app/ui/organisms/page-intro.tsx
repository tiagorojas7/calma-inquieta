import type { PropsWithChildren, ReactNode } from "react";
import { Heading } from "../atoms/heading";
import { Text } from "../atoms/text";
import { Section } from "./section";

/**
 * The opening band of an interior page (brand refresh S2, S4): the h1 and its
 * lead on the caramel, the brand's primary brown, so every page opens the way
 * Inicio does. The bottom edge is torn like paper (motifs.css `.band-torn`).
 * Actions, when given, follow the lead.
 */
export function PageIntro({
  heading,
  intro,
  children,
}: PropsWithChildren<{ heading: ReactNode; intro: string }>) {
  return (
    <Section bleed tone="caramel" spacing="intro" className="band-torn">
      <header className="flex max-w-3xl flex-col items-start gap-4">
        <Heading level={1}>{heading}</Heading>
        <Text className="text-lead">{intro}</Text>
        {children}
      </header>
    </Section>
  );
}
