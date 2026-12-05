import { ButtonLink } from "../atoms/button";
import { Frame } from "../atoms/frame";
import { Heading } from "../atoms/heading";
import { Image } from "../atoms/image";
import { PaperNote } from "../molecules/paper-note";
import { ScriptText } from "../atoms/script-text";
import { Text } from "../atoms/text";
import { Reveal } from "./reveal";
import { Section } from "./section";

type TeaserImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  srcSet?: string;
};

const TEASER_SIZES = "(min-width: 64rem) 24rem, calc(100vw - 2.5rem)";
const ACCENT_SIZES = "(min-width: 64rem) 16rem, 50vw";

/**
 * Quiénes somos teaser on a full-bleed soft caramel band, like the hero (S7; brand refresh S4):
 * the text and a forest outline button, and two overlapping taped prints of
 * different ratios (4:5 and 4:3). From lg the prints sit left of the copy,
 * mirroring the catalog band above. The handwritten pull phrase is a kraft
 * note pinned to the prints; without a photo it stays in the copy.
 */
export function AboutTeaser({
  heading,
  body,
  image,
  accentImage,
  pull,
}: {
  heading: string;
  body: string;
  image?: TeaserImage;
  accentImage?: TeaserImage;
  pull?: string;
}) {
  return (
    <Section bleed tone="toffee" spacing="lg" className="overflow-x-clip">
      <div
        className={`grid items-center gap-12 ${image ? "lg:grid-cols-2 lg:gap-x-16" : ""}`}
      >
        <Reveal className="flex max-w-prose flex-col items-start gap-4">
          <Heading level={2}>{heading}</Heading>
          {pull && !image ? (
            <ScriptText as="p" tone="ink">
              {pull}
            </ScriptText>
          ) : null}
          <Text>{body}</Text>
          <ButtonLink href="/quienes-somos" variant="secondary">
            Conocé quiénes somos
          </ButtonLink>
        </Reveal>
        {image ? (
          <Reveal
            index={1}
            className="photo-pair lg:order-first"
            data-side="left"
          >
            <Frame className="photo-pair-a tape">
              <Image
                {...image}
                intrinsicRatio={false}
                sizes={TEASER_SIZES}
                className="aspect-4/5 h-auto w-full object-cover"
              />
            </Frame>
            {accentImage ? (
              <Frame className="photo-pair-b tape">
                <Image
                  {...accentImage}
                  intrinsicRatio={false}
                  sizes={ACCENT_SIZES}
                  className="aspect-4/3 h-auto w-full object-cover"
                />
              </Frame>
            ) : null}
            {pull ? (
              <PaperNote tilt="right" className="photo-pair-note">
                {pull}
              </PaperNote>
            ) : null}
          </Reveal>
        ) : null}
      </div>
    </Section>
  );
}
