import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "~/testing/ui/axe";
import {
  HERO_DESKTOP_MEDIA,
  HERO_LEAD_MOBILE_SIZES,
  HERO_LEAD_SIZES,
  HERO_MOBILE_MEDIA,
  HeroSection,
} from "./hero-section";

const photo = (name: string, width: number, height: number) => ({
  src: `/media/home/${name}-960.webp`,
  srcSet: `/media/home/${name}-480.webp 480w, /media/home/${name}-960.webp 960w`,
  alt: `Foto ${name}`,
  width,
  height,
});

const collage = [
  photo("lead", 720, 1280),
  photo("left", 720, 720),
  photo("right", 720, 720),
];

const loop = {
  poster: {
    src: "/media/video/home-loop-fan-poster-360.0a1b2c3d.webp",
    srcSet: "/media/video/home-loop-fan-poster-360.0a1b2c3d.webp 360w",
    alt: "",
    width: 360,
    height: 640,
  },
  sources: [
    { src: "/media/video/home-loop-fan-360.0a1b2c3d.webm", type: "video/webm" },
    { src: "/media/video/home-loop-fan-360.0a1b2c3d.mp4", type: "video/mp4" },
  ],
  width: 360,
  height: 640,
};

function renderHero({
  withLoop,
  photos = collage,
  subtitle = "Un espacio para encontrarnos.",
}: {
  withLoop?: typeof loop;
  photos?: typeof collage;
  subtitle?: string;
} = {}) {
  return render(
    <MemoryRouter>
      <HeroSection
        eyebrow="Calma Inquieta"
        title={
          <>
            Crear con <em>calma</em>
          </>
        }
        subtitle={subtitle}
        collage={photos}
        note="Crear también es una forma de volver a vos"
        keywords={["Arte", "Manos", "Encuentro", "Bienestar"]}
        loop={withLoop}
        bajada="Equilibrio entre serenidad y movimiento"
      />
    </MemoryRouter>,
  );
}

const imgByAlt = (alt: string) => screen.getByAltText(alt);
const motifsCss = readFileSync("src/app/ui/styles/motifs.css", "utf8");

describe("HeroSection structure", () => {
  it("is a full-bleed warm sand band with brown ink labelled by the h1, with the kraft note standing out on it", () => {
    const { container } = renderHero();
    const band = container.querySelector("section");

    expect(band).toHaveAttribute("data-bleed", "true");
    expect(band).toHaveAttribute("data-tone", "sand");
    expect(band).toHaveClass("bg-sand-100", "text-ink-700");
    expect(band?.className).not.toMatch(/caramel/);
    expect(container.querySelector(".hero-bajada")).toHaveClass(
      "text-terracotta-700",
    );
    expect(container.querySelector(".hero-note .paper-torn")).toHaveClass(
      "bg-sand-300",
    );
    expect(band).toHaveClass("band-torn");
    expect(band).toHaveAttribute("aria-labelledby", "hero-title");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute(
      "id",
      "hero-title",
    );
    expect(
      screen.getByRole("heading", { level: 1 }).querySelector("em"),
    ).toBeTruthy();
  });

  it("opens on the heading and names the place in a location line below the CTAs, never as a kicker", () => {
    const { container } = renderHero();
    const copy = container.querySelector(".hero-copy");

    expect(copy?.firstElementChild).toBe(
      screen.getByRole("heading", { level: 1 }),
    );
    expect(container.querySelector("[data-eyebrow]")).toBeNull();
    const place = screen.getByText("Calma Inquieta");
    expect(place.closest("[data-hero-location]")).not.toBeNull();
    const cta = screen.getByRole("link", { name: "Ver workshops" });
    expect(
      cta.compareDocumentPosition(place) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("sets each line of a multi-line subtitle on its own row", () => {
    const { container } = renderHero({
      subtitle: "Una línea.\nOtra línea.\n¡Bienvenida!",
    });

    const lines = container.querySelectorAll(".hero-subtitle > span");
    expect([...lines].map((line) => line.textContent)).toEqual([
      "Una línea.",
      "Otra línea.",
      "¡Bienvenida!",
    ]);
    for (const line of lines) expect(line).toHaveClass("block");
  });

  it("keeps subtitle, bajada and the two CTAs", () => {
    renderHero();

    expect(
      screen.getByText("Un espacio para encontrarnos."),
    ).toBeInTheDocument();
    const bajada = screen.getByText("Equilibrio entre serenidad y movimiento");
    expect(bajada).toBeInTheDocument();
    expect(bajada).toHaveClass("hero-bajada");
    expect(screen.getByRole("link", { name: "Ver talleres" })).toHaveAttribute(
      "href",
      "/talleres",
    );
    expect(screen.getByRole("link", { name: "Ver workshops" })).toHaveAttribute(
      "href",
      "/intensivos",
    );
  });

  it("centres the copy on one axis, between the wings from lg and above them on phones, with the place line closing the band", () => {
    const rule = (selector: string, css = motifsCss) =>
      css.match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`))?.[1] ?? "";
    const desktop =
      motifsCss.match(/@media \(min-width: 64rem\)\s*\{([\s\S]*?)\n\}/)?.[1] ??
      "";

    expect(rule("\\.hero-copy")).toMatch(/text-align: center/);
    expect(rule("\\.hero-copy")).toMatch(/align-items: center/);
    expect(rule("\\.hero-stage > div")).toMatch(
      /grid-template-areas:\s*"copy copy"\s*"left right"\s*"note note"\s*"tags tags"\s*"place place"/,
    );
    expect(rule("\\.hero-stage > div", desktop)).toMatch(
      /grid-template-areas:\s*"left copy right"\s*"left place right"/,
    );
    expect(rule("\.hero-location")).toMatch(/grid-area: place/);
  });

  it("exports the shared media and sizes", () => {
    expect(HERO_DESKTOP_MEDIA).toBe("(min-width: 64rem)");
    expect(HERO_MOBILE_MEDIA).toBe("not all and (min-width: 64rem)");
    expect(HERO_LEAD_MOBILE_SIZES).toMatch(/vw$/);
    expect(HERO_LEAD_SIZES).toMatch(/vw$/);
  });
});

describe("HeroSection collage", () => {
  const wing = (container: HTMLElement, side: "left" | "right") =>
    container.querySelector(`.hero-wing[data-side="${side}"]`);

  it("builds two mirrored wings: the tall photo and a square on the left, the loop and a square on the right", () => {
    const { container } = renderHero({ withLoop: loop });
    const left = wing(container, "left");
    const right = wing(container, "right");

    expect(left).toContainElement(imgByAlt("Foto lead"));
    expect(left).toContainElement(imgByAlt("Foto left"));
    expect(right).toContainElement(imgByAlt("Foto right"));
    expect(
      right?.querySelector(`img[src="${loop.poster.src}"]`),
    ).not.toBeNull();
    expect(motifsCss).toMatch(
      /\.hero-wing\[data-side="right"\]\s*\{[^}]*--wing-dir:\s*-1/,
    );
  });

  it("prints every photo on white paper held by tape, each frame reserving its ratio", () => {
    const { container } = renderHero({ withLoop: loop });

    for (const alt of ["Foto lead", "Foto left", "Foto right"]) {
      const frame = imgByAlt(alt).closest(".bg-surface");
      expect(frame, alt).not.toBeNull();
      expect(frame, alt).toHaveClass("tape");
      expect(imgByAlt(alt)).toHaveAttribute("width");
      expect(imgByAlt(alt)).toHaveAttribute("height");
    }
    expect(imgByAlt("Foto lead")).toHaveClass("aspect-9/16");
    expect(imgByAlt("Foto left")).toHaveClass("aspect-square");
    expect(imgByAlt("Foto right")).toHaveClass("aspect-square");
    const loopFrame = container
      .querySelector(`img[src="${loop.poster.src}"]`)
      ?.closest(".bg-surface");
    expect(loopFrame).toHaveClass("tape");
  });

  it("adds the kraft note in the script face and the four keywords as paper tags", () => {
    const { container } = renderHero();
    const note = screen.getByText("Crear también es una forma de volver a vos");

    expect(note).toHaveAttribute("data-script", "true");
    expect(note.closest(".hero-note")).not.toBeNull();
    const tags = container.querySelector("ul.hero-tags");
    const words = [...(tags?.querySelectorAll("li") ?? [])].map(
      (item) => item.textContent,
    );
    expect(words).toEqual(["Arte", "Manos", "Encuentro", "Bienestar"]);
    for (const item of tags?.querySelectorAll("li") ?? []) {
      expect(item).toHaveClass("paper-tag");
    }
  });

  it("draws no sprig and no butterfly", () => {
    const { container } = renderHero({ withLoop: loop });

    expect(container.querySelector("[data-variant]")).toBeNull();
    expect(container.querySelector(".motif-flight")).toBeNull();
  });

  it("copes with a missing second or third photo", () => {
    renderHero({ photos: collage.slice(0, 1) });

    expect(screen.getByAltText("Foto lead")).toBeInTheDocument();
    expect(screen.queryByAltText("Foto left")).not.toBeInTheDocument();
    expect(screen.queryByAltText("Foto right")).not.toBeInTheDocument();
  });
});

describe("HeroSection loading", () => {
  it("the tall photo is the only eager high priority image, sized per breakpoint", () => {
    const { container } = renderHero({ withLoop: loop });
    const img = imgByAlt("Foto lead");
    const eager = [...container.querySelectorAll("img")].filter(
      (el) => el.getAttribute("loading") === "eager",
    );

    expect(img).toHaveAttribute("fetchpriority", "high");
    expect(img).toHaveAttribute(
      "sizes",
      `${HERO_DESKTOP_MEDIA} ${HERO_LEAD_SIZES}, ${HERO_LEAD_MOBILE_SIZES}`,
    );
    expect(img.parentElement?.querySelectorAll("source")).toHaveLength(0);
    expect(eager).toEqual([img]);
  });

  it("every other image is lazy with no priority hint", () => {
    const { container } = renderHero({ withLoop: loop });

    for (const img of container.querySelectorAll("img")) {
      if (img.getAttribute("alt") === "Foto lead") continue;
      expect(img, img.outerHTML.slice(0, 60)).toHaveAttribute(
        "loading",
        "lazy",
      );
      expect(img).not.toHaveAttribute("fetchpriority");
    }
  });
});

describe("HeroSection loop tile", () => {
  const tile = (container: HTMLElement) =>
    container.querySelector(`img[src="${loop.poster.src}"]`)?.parentElement;

  it("is the right wing's tall print and follows the text in DOM order", () => {
    const { container } = renderHero({ withLoop: loop });
    const element = tile(container);

    expect(
      container.querySelectorAll(`img[src="${loop.poster.src}"]`),
    ).toHaveLength(1);
    expect(element).toHaveStyle({ aspectRatio: "360 / 640" });
    expect(element?.closest(".hero-wing")).toHaveAttribute(
      "data-side",
      "right",
    );
    for (const text of [
      screen.getByRole("heading", { level: 1 }),
      screen.getByRole("link", { name: "Ver workshops" }),
    ]) {
      expect(
        text.compareDocumentPosition(element as Element) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
    expect(container.querySelectorAll("video")).toHaveLength(0);
  });

  it("renders no tile without a loop", () => {
    const { container } = renderHero();

    expect(tile(container)).toBeUndefined();
  });
});

describe("HeroSection accessibility", () => {
  it("has no axe violations", async () => {
    const { container } = renderHero();
    await expectNoAxeViolations(container);
  });

  it("has no axe violations with the loop", async () => {
    const { container } = renderHero({ withLoop: loop });
    await expectNoAxeViolations(container);
  });
});
