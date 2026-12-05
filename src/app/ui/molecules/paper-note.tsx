import type { HTMLAttributes, PropsWithChildren } from "react";
import { ScriptText } from "../atoms/script-text";

const tiltClasses = { left: "-rotate-3", right: "rotate-3" } as const;

/** kraft: sand sheet, ink script; caramel: for sand grounds, espresso script (4.93:1). */
const paperClasses = {
  kraft: { sheet: "bg-sand-300", ink: "ink" },
  caramel: { sheet: "bg-caramel-400", ink: "espresso" },
} as const;

/**
 * A handwritten note on a torn piece of kraft paper (S2, S9): the text is in
 * the script face (ink-900 on sand-300 is AA), the paper has a ragged edge (`paper-torn`, motifs.css), a
 * strip of tape holds it (`paper-note`) and the whole card is turned a few
 * degrees. The shadow lives on the outer element because a clip-path would
 * cut it; the tape sits there too, outside the clipped sheet.
 */
export function PaperNote({
  tilt = "left",
  paper = "kraft",
  className = "",
  children,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>> & {
  tilt?: keyof typeof tiltClasses;
  paper?: keyof typeof paperClasses;
}) {
  return (
    <div
      {...props}
      className={`paper-note drop-shadow-md ${tiltClasses[tilt]} ${className}`.trim()}
    >
      <div
        className={`paper-torn ${paperClasses[paper].sheet} px-6 py-6 lg:px-7 lg:py-9`}
      >
        <ScriptText as="p" tone={paperClasses[paper].ink}>
          {children}
        </ScriptText>
      </div>
    </div>
  );
}
