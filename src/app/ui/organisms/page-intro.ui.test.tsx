import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "~/testing/ui/axe";
import { PageIntro } from "./page-intro";

const motifsCss = readFileSync("src/app/ui/styles/motifs.css", "utf8");

describe("PageIntro", () => {
  it("opens the page on a full-bleed caramel band with the h1 and its lead", () => {
    const { container } = render(
      <main>
        <PageIntro
          heading={
            <>
              Eventos <em>privados</em>
            </>
          }
          intro="Armamos talleres para tu grupo."
        />
      </main>,
    );
    const band = container.querySelector("section");

    expect(band).toHaveAttribute("data-tone", "caramel");
    expect(band).toHaveAttribute("data-bleed", "true");
    expect(band).toHaveClass("pt-page-top", "band-torn");
    expect(band).toContainElement(screen.getByRole("heading", { level: 1 }));
    expect(screen.getByText("Armamos talleres para tu grupo.")).toHaveClass(
      "text-lead",
    );
  });

  it("tears the bottom edge of the band like paper, keeping the top straight", () => {
    const torn = motifsCss.match(/\.band-torn\s*\{([^}]*)\}/)?.[1] ?? "";

    expect(torn).toMatch(/clip-path:\s*polygon\(\s*0 0,\s*100% 0,/);
    expect(torn.match(/calc\(100% - \d+px\)/g)?.length).toBeGreaterThan(8);
    const points =
      torn
        .match(/polygon\(([\s\S]*)\)/)?.[1]
        ?.split(",")
        .map((point) => point.trim()) ?? [];
    for (const point of points) {
      expect(point, point).toMatch(/^(0|\d+%) (0|\d+%|calc\(100% - \d+px\))$/);
    }
  });

  it("places actions after the lead", () => {
    render(
      <PageIntro heading="Contacto" intro="Escribinos.">
        <a href="/talleres">Ver talleres</a>
      </PageIntro>,
    );
    const lead = screen.getByText("Escribinos.");
    const action = screen.getByRole("link", { name: "Ver talleres" });

    expect(
      lead.compareDocumentPosition(action) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("sets a trail above the h1 and leaves out the lead when there is none", () => {
    const { container } = render(
      <PageIntro
        above={<nav aria-label="Migas">Talleres</nav>}
        heading="Cerámica"
      />,
    );
    const trail = screen.getByRole("navigation", { name: "Migas" });

    expect(
      trail.compareDocumentPosition(screen.getByRole("heading", { level: 1 })) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(container.querySelector("section")).toContainElement(trail);
    expect(container.querySelector(".text-lead")).toBeNull();
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <PageIntro heading="Talleres" intro="Propuestas para vos." />,
    );
    await expectNoAxeViolations(container);
  });
});
