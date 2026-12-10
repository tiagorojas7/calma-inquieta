import type { ReactNode } from "react";
import { Link } from "react-router";
import { ButtonLink } from "../atoms/button";
import { Heading, Text } from "../atoms/heading";
import { Icon } from "../atoms/icon";
import { DateBadge, type DateBadgeParts } from "../molecules/date-badge";
import {
  HERO_DESKTOP_MEDIA,
  HERO_LEAD_MOBILE_SIZES,
  HERO_LEAD_RESPONSIVE_SIZES,
  HERO_LEAD_SIZES,
  HERO_MOBILE_MEDIA,
  HeroCollage,
  type CollageImg,
  type CollageLoop,
} from "./hero-collage";
import { Section } from "./section";

export {
  HERO_DESKTOP_MEDIA,
  HERO_LEAD_MOBILE_SIZES,
  HERO_LEAD_RESPONSIVE_SIZES,
  HERO_LEAD_SIZES,
  HERO_MOBILE_MEDIA,
};

type Props = {
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  /** The collage photos in slot order (tall, left square, right square). */
  collage: readonly CollageImg[];
  note: string;
  keywords: readonly string[];
  /** The optional decorative loop: the tall print of the right wing. */
  loop?: CollageLoop | undefined;
  bajada: string;
  /** The next open intensivo, so the first screen already holds a date to book. */
  next?:
    | {
        title: string;
        detail?: string | undefined;
        href: string;
        date: DateBadgeParts;
      }
    | undefined;
};

/**
 * Inicio hero (S2, S16; brand refresh S4, S7). A full-bleed band on the warm
 * sand cream with brown ink (owner choice, L10: clean, warm, easy to read),
 * built on one axis: the copy is centred, and
 * the collage is two mirrored wings, beside the copy from lg and below it on
 * phones. The band fills the viewport under the header.
 */
export function HeroSection({
  eyebrow,
  title,
  subtitle,
  collage,
  note,
  keywords,
  loop,
  bajada,
  next,
}: Props) {
  return (
    <Section
      bleed
      spacing="none"
      tone="sand"
      aria-labelledby="hero-title"
      className="hero-stage band-torn"
    >
      <div className="hero-copy">
        <Heading level={1} id="hero-title">
          {title}
        </Heading>
        <Text className="hero-subtitle max-w-prose text-lead">
          {subtitle.split("\n").map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </Text>
        <div className="hero-ctas">
          <ButtonLink href="/talleres" className="hero-cta">
            Ver talleres
          </ButtonLink>
          <ButtonLink
            href="/intensivos"
            variant="secondary"
            className="hero-cta"
          >
            Ver workshops
          </ButtonLink>
        </div>
        {next ? (
          <Link
            to={next.href}
            viewTransition
            className="group flex w-full max-w-prose items-center gap-4 rounded-md bg-surface p-3 pr-5 shadow-raised transition-[transform,box-shadow] duration-300 ease-calm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay-800 motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-lift"
          >
            <span className="rounded-sm bg-sage-200 px-3 py-2">
              <DateBadge {...next.date} tone="olive" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="font-display text-2xl font-semibold leading-tight text-ink-900">
                {next.title}
              </span>
              <span className="text-sm text-ink-700">
                <span className="whitespace-nowrap">Próximo workshop</span>
                {next.detail ? (
                  <>
                    {" · "}
                    <span className="whitespace-nowrap font-semibold tabular-nums text-olive-800">
                      {next.detail}
                    </span>
                  </>
                ) : null}
              </span>
            </span>
            <Icon
              name="arrow"
              aria-hidden="true"
              className="size-6 shrink-0 text-clay-800 transition-transform duration-300 ease-calm motion-safe:group-hover:translate-x-1"
            />
          </Link>
        ) : null}
      </div>
      <HeroCollage
        photos={collage}
        note={note}
        keywords={keywords}
        loop={loop}
      />
      <div className="hero-location">
        <p
          data-hero-location
          className="flex items-center justify-center gap-2 font-sans text-sm font-medium uppercase tracking-wide"
        >
          <Icon
            name="pin"
            aria-hidden="true"
            className="size-5 shrink-0 text-clay-600"
          />
          <span>{eyebrow}</span>
        </p>
        <p className="hero-bajada font-script text-script font-bold text-terracotta-700">
          {bajada}
        </p>
      </div>
    </Section>
  );
}
