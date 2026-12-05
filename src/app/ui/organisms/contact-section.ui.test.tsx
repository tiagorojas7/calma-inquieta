import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "~/testing/ui/axe";
import { ContactSection } from "./contact-section";

const photo = {
  src: "/media/contact/f.webp",
  alt: "Frente del local",
  width: 480,
  height: 640,
} as const;

function setup(withPhoto = true) {
  return render(
    <MemoryRouter>
      <main>
        <ContactSection
          heading="Contacto"
          intro="Escribinos."
          photo={withPhoto ? photo : undefined}
          directionsHref="https://example.test/ruta"
          items={[
            {
              id: "address",
              icon: "pin",
              label: "Dirección",
              value: "Calle 1",
            },
            {
              id: "ig",
              icon: "instagram",
              label: "Instagram",
              value: "@ci",
              href: "https://instagram.test/ci",
            },
          ]}
        />
      </main>
    </MemoryRouter>,
  );
}

describe("ContactSection", () => {
  it("is a full-bleed caramel band with a torn edge, a direct child of main, with no sprig", async () => {
    const { container } = setup();
    const band = container.querySelector("main > section");
    expect(band).toHaveAttribute("data-tone", "caramel");
    expect(band).toHaveClass("band-torn");
    expect(container.querySelector("[data-variant]")).toBeNull();
    expect(band).toHaveAttribute("data-bleed", "true");
    await expectNoAxeViolations(container, { page: true });
  });

  it("lets the photo bleed to the right page edge on desktop", () => {
    const { container } = setup();
    const bleed = container.querySelector("[data-photo-bleed]");
    expect(bleed).not.toBeNull();
    expect(bleed?.className).toMatch(/lg:/);
    expect(bleed?.contains(screen.getByRole("img", { name: photo.alt }))).toBe(
      true,
    );
  });

  it("softens the dark photo with a warm overlay and never prints text on it", () => {
    const { container } = setup();
    const bleed = container.querySelector("[data-photo-bleed]") as HTMLElement;
    const overlay = bleed.querySelector("[data-warm-overlay]");
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    expect(overlay?.firstElementChild).toHaveClass("bg-caramel-400/55");
    expect(overlay?.innerHTML).not.toContain("clay-600");
    expect(bleed.textContent.trim()).toBe("");
  });

  it("decorates the photo without a butterfly", () => {
    const { container } = setup();
    const bleed = container.querySelector("[data-photo-bleed]") as HTMLElement;
    expect(bleed.querySelector(".motif-flight")).toBeNull();
  });

  it("puts the info before the photo in reading order", () => {
    const { container } = setup();
    const heading = screen.getByRole("heading", { level: 1 });
    const img = container.querySelector("img") as HTMLElement;
    expect(
      heading.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("lists Ver talleres before the directions", () => {
    setup();
    const talleres = screen.getByRole("link", { name: "Ver talleres" });
    expect(talleres).toHaveAttribute("href", "/talleres");
    const directions = screen.getByRole("link", { name: /Cómo llegar/ });
    expect(
      talleres.compareDocumentPosition(directions) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("frames the photo in a white paper border with a lifted shadow", () => {
    const { container } = setup();
    const frame = container.querySelector("[data-photo-frame]");
    expect(frame).toHaveClass("border-white", "shadow-lift");
    expect(frame?.contains(screen.getByRole("img", { name: photo.alt }))).toBe(
      true,
    );
  });

  it("puts the address and the directions on a taped paper card that rises over the photo", () => {
    const { container } = setup();
    const card = screen.getByText("Calle 1").closest(".band-card");
    const bleed = container.querySelector("[data-photo-bleed]");

    expect(card).not.toBeNull();
    expect(card).toHaveClass("-mt-16", "bg-canvas", "tape");
    expect(card).not.toHaveClass("glass");
    expect(card).toContainElement(
      screen.getByRole("link", { name: /Cómo llegar/ }),
    );
    // Text sits on the paper card, never on the photo itself.
    expect(bleed).not.toContainElement(card as HTMLElement);
    // The address lives on the card only, not twice.
    expect(screen.getAllByText("Calle 1")).toHaveLength(1);
  });

  it("reads the photo card after Ver talleres", () => {
    setup();
    const talleres = screen.getByRole("link", { name: "Ver talleres" });
    const directions = screen.getByRole("link", { name: /Cómo llegar/ });

    expect(
      talleres.compareDocumentPosition(directions) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("renders the details and the directions link without a photo", () => {
    const { container } = setup(false);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("[data-photo-bleed]")).toBeNull();
    expect(screen.getByRole("link", { name: /Cómo llegar/ })).toBeVisible();
    expect(screen.getByText("Calle 1")).toBeVisible();
  });
});
