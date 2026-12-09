import { ButtonLink } from "../atoms/button";
import { EmphasizedLastWord } from "../atoms/emphasis";
import { Heading } from "../atoms/heading";
import { Icon } from "../atoms/icon";
import { Image } from "../atoms/image";
import { Text } from "../atoms/text";
import { Reveal } from "./reveal";
import { Section } from "./section";

type BandPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  srcSet?: string;
};

type BandAction = {
  href: string;
  label: string;
  /** Leading glyph of the button; omitted for plain navigation. */
  icon?: "whatsapp" | "instagram";
};

const PHOTO_SIZES = "100vw";

/**
 * Shared closing call to action (Inicio and Quiénes somos). The photo, when
 * there is one, fills the whole band and the invitation sits on a solid paper
 * card held by tape (brand refresh S3), so no text ever sits on the photo
 * itself and the photo stays the hero of the band. The card is the canvas
 * paper, so ink-900 text and the forest buttons keep their pairs on any part
 * of the photo, and the same card sits on the flat cocoa band without one.
 * Phones get one column: the heading, the invitation and two full-width solid
 * buttons, each with its glyph, with the photo showing above the card. A
 * half-opaque solid cocoa veil (35 %, 55 % on hover or focus) deepens
 * the photo so the panel stands out. The photo settles into place on its own
 * scroll timeline (motifs.css).
 */
export function ContactBand({
  heading,
  body,
  primary,
  secondary = [],
  image,
}: {
  heading: string;
  body: string;
  primary: BandAction;
  secondary?: readonly BandAction[];
  image?: BandPhoto | undefined;
}) {
  return (
    <Section
      bleed
      tone="cocoa"
      spacing="md"
      className="closing-band group isolate overflow-x-clip"
    >
      {image ? (
        <div className="band-photo absolute inset-0 -z-10 overflow-hidden">
          <Image
            {...image}
            intrinsicRatio={false}
            sizes={PHOTO_SIZES}
            className="size-full object-cover"
          />
          <div
            aria-hidden="true"
            data-band-veil
            className="pointer-events-none absolute inset-0 bg-cocoa-900/35 transition-colors duration-500 ease-calm group-focus-within:bg-cocoa-900/55 group-hover:bg-cocoa-900/55 motion-reduce:transition-none"
          />
        </div>
      ) : null}
      <div
        className={
          image ? "flex min-h-128 items-end lg:min-h-112 lg:items-center" : ""
        }
      >
        <Reveal className="band-card tape flex w-full max-w-xl flex-col items-start gap-6 rounded-sm bg-canvas p-6 text-ink-900 shadow-lift [--em-color:var(--color-terracotta-700)] sm:p-8">
          <Heading level={2}>
            <EmphasizedLastWord text={heading} />
          </Heading>
          <Text tone="strong" className="text-lead">
            {body}
          </Text>
          <div className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
            <ButtonLink href={primary.href} className="w-full gap-2 sm:w-auto">
              {primary.icon ? (
                <Icon
                  name={primary.icon}
                  aria-hidden="true"
                  className="size-5"
                />
              ) : null}
              {primary.label}
            </ButtonLink>
            {secondary.map((action) => (
              <ButtonLink
                key={action.href}
                href={action.href}
                variant="secondary"
                className="w-full gap-2 sm:w-auto"
              >
                {action.icon ? (
                  <Icon
                    name={action.icon}
                    aria-hidden="true"
                    className="size-5"
                  />
                ) : null}
                {action.label}
              </ButtonLink>
            ))}
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
