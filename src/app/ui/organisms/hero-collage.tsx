import { Frame } from "../atoms/frame";
import { Image } from "../atoms/image";
import { Picture } from "../atoms/picture";
import { PaperNote } from "../molecules/paper-note";
import { VideoLoop } from "../molecules/video-loop";

export type CollageImg = {
  src: string;
  alt: string;
  width: number;
  height: number;
  srcSet?: string;
};

export type CollageLoop = {
  poster: CollageImg;
  sources: readonly { src: string; type: string }[];
  width: number;
  height: number;
};

/** The desktop viewport, where the wings flank the copy. */
export const HERO_DESKTOP_MEDIA = "(min-width: 64rem)";
/** The exact complement of the desktop media; the route preload needs it too. */
export const HERO_MOBILE_MEDIA = "not all and (min-width: 64rem)";
/** Layout width of the tall print from lg: about 18 % of the viewport. */
export const HERO_LEAD_SIZES = "18vw";
/** Layout width of the tall print on phones, where the two wings share the page. */
export const HERO_LEAD_MOBILE_SIZES = "40vw";
/** The lead `sizes` attribute; the route preload uses the same string. */
export const HERO_LEAD_RESPONSIVE_SIZES = `${HERO_DESKTOP_MEDIA} ${HERO_LEAD_SIZES}, ${HERO_LEAD_MOBILE_SIZES}`;
/** Layout width of a square print. */
const SQUARE_SIZES = `${HERO_DESKTOP_MEDIA} 11vw, 24vw`;

type Props = {
  /** Slot order: the tall print, the left square, the right square. */
  photos: readonly CollageImg[];
  note: string;
  keywords: readonly string[];
  loop?: CollageLoop | undefined;
};

/**
 * The hero collage (S2, S3): two mirrored wings on the sand ground, so the
 * band reads as one symmetric board. The left wing holds the tall photo and a
 * square print, the right wing the fan loop and the other square; every print
 * is white paper held by a strip of tape and turned away from the axis
 * (motifs.css `.hero-wing`). The caramel note (kraft would vanish on the
 * sand) and the keyword tags are paper
 * stickers laid over the wings. The collage div only groups the pieces: it is
 * `display: contents`, so each piece takes its own area of the hero grid.
 */
export function HeroCollage({ photos, note, keywords, loop }: Props) {
  const [tall, leftSquare, rightSquare] = photos;
  return (
    <div className="hero-collage">
      <div className="hero-wing" data-side="left">
        {tall ? (
          <Frame className="wing-tall tape">
            <Picture
              {...tall}
              className="aspect-9/16 h-auto w-full object-cover"
              aboveTheFold
              fetchPriority="high"
              sizes={HERO_LEAD_RESPONSIVE_SIZES}
              sources={[]}
            />
          </Frame>
        ) : null}
        {leftSquare ? (
          <Frame className="wing-square tape">
            <Image
              {...leftSquare}
              intrinsicRatio={false}
              sizes={SQUARE_SIZES}
              className="aspect-square h-auto w-full object-cover"
            />
          </Frame>
        ) : null}
      </div>
      <div className="hero-wing" data-side="right">
        {loop ? (
          <Frame className="wing-tall tape">
            <VideoLoop
              poster={loop.poster}
              sizes={HERO_LEAD_RESPONSIVE_SIZES}
              sources={loop.sources}
              width={loop.width}
              height={loop.height}
              className="w-full"
            />
          </Frame>
        ) : null}
        {rightSquare ? (
          <Frame className="wing-square tape">
            <Image
              {...rightSquare}
              intrinsicRatio={false}
              sizes={SQUARE_SIZES}
              className="aspect-square h-auto w-full object-cover"
            />
          </Frame>
        ) : null}
      </div>
      <PaperNote tilt="left" paper="caramel" className="hero-note">
        {note}
      </PaperNote>
      <ul className="hero-tags" aria-label="Lo que encontrás">
        {keywords.map((word) => (
          <li key={word} className="paper-tag">
            {word}
          </li>
        ))}
      </ul>
    </div>
  );
}
