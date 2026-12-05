import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { STAND_IN_ASSETS } from "~/modules/site-content/infrastructure/content/stand-in-assets";

const fontsDirectory = join(process.cwd(), "public/fonts");
const fontsCss = join(process.cwd(), "src/app/ui/styles/fonts.css");

async function fontFiles(): Promise<string[]> {
  return (await readdir(fontsDirectory))
    .filter((file) => file.endsWith(".woff2"))
    .map((file) => `/fonts/${file}`)
    .toSorted();
}

async function declaredFonts(): Promise<string[]> {
  const css = await readFile(fontsCss, "utf8");
  return [...css.matchAll(/url\("([^"]+\.woff2)"\)/g)]
    .map((match) => match[1] ?? "")
    .toSorted();
}

describe("font registry", () => {
  it("ships exactly the font files that fonts.css declares", async () => {
    expect(await fontFiles()).toEqual(await declaredFonts());
  });

  it("lists only the Títulos 1 stand-in among the font stand-ins", () => {
    const fonts = STAND_IN_ASSETS.filter((asset) => asset.kind === "font");

    expect(fonts.map((asset) => asset.path)).toEqual([
      "/fonts/italiana-latin-400-normal.woff2",
    ]);
  });

  it("points every font stand-in at a shipped file", async () => {
    const files = await fontFiles();
    for (const asset of STAND_IN_ASSETS.filter(
      (candidate) => candidate.kind === "font",
    )) {
      expect(files, asset.id).toContain(asset.path);
    }
  });
});
