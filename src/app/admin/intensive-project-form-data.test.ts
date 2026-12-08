import { describe, expect, it } from "vitest";
import { formatPesos } from "~/app/catalog/format";
import { Money } from "~/modules/_shared";
import type { IntensiveProject } from "~/modules/workshops";
import {
  parseProjectDirection,
  parseProjectDraft,
  parseProjectId,
  projectCards,
  rejectedProject,
} from "./intensive-project-form-data";

const pesos = (amount: number): Money => {
  const money = Money.fromCentavos(amount * 100);
  if (!money.ok) throw new Error("invalid test money");
  return money.value;
};

const project = (id: string, name: string): IntensiveProject => ({
  id,
  intensiveId: "i1",
  position: 0,
  name,
  description: null,
  image: null,
  price: pesos(30000),
  deposit: pesos(10000),
  audit: { updatedBy: "a@x.test", updatedAt: new Date("2026-11-02T12:00:00Z") },
});

function form(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

describe("parseProjectDraft", () => {
  it("reads the typed fields and the chosen image", () => {
    expect(
      parseProjectDraft(
        form({
          name: "Taza",
          price: "30000",
          deposit: "10000",
          description: "Una taza al torno.",
          imageAssetId: "a1",
          imageSrc: "/i.webp",
          imageAlt: "Una taza",
        }),
      ),
    ).toEqual({
      name: "Taza",
      price: "30000",
      deposit: "10000",
      description: "Una taza al torno.",
      image: { assetId: "a1", alt: "Una taza" },
    });
  });

  it("has no image when none was chosen, even if an alt text was typed", () => {
    expect(
      parseProjectDraft(form({ name: "Taza", price: "1", deposit: "1" })).image,
    ).toBeNull();
    expect(
      parseProjectDraft(
        form({ name: "Taza", price: "1", deposit: "1", imageAlt: "x" }),
      ).image,
    ).toBeNull();
  });

  it("drops the image when the owner asked to remove it", () => {
    expect(
      parseProjectDraft(
        form({
          name: "Taza",
          price: "1",
          deposit: "1",
          imageAssetId: "a1",
          imageAlt: "Una taza",
          removeImage: "on",
        }),
      ).image,
    ).toBeNull();
  });

  it("reads missing fields as empty text", () => {
    expect(parseProjectDraft(new FormData())).toEqual({
      name: "",
      price: "",
      deposit: "",
      description: "",
      image: null,
    });
  });
});

describe("project ids and directions", () => {
  it("reads the project id, empty when absent", () => {
    expect(parseProjectId(form({ projectId: "p1" }))).toBe("p1");
    expect(parseProjectId(new FormData())).toBe("");
  });

  it("accepts only up and down", () => {
    expect(parseProjectDirection(form({ direction: "up" }))).toBe("up");
    expect(parseProjectDirection(form({ direction: "down" }))).toBe("down");
    expect(parseProjectDirection(form({ direction: "left" }))).toBeNull();
    expect(parseProjectDirection(new FormData())).toBeNull();
  });
});

describe("rejectedProject", () => {
  it("keeps what was typed, shows the chosen image and words each issue", () => {
    const data = form({
      name: "",
      price: "1000",
      deposit: "2000",
      description: "Mi texto",
      imageAssetId: "a1",
      imageSrc: "/i.webp",
      imageAlt: "",
    });

    const rejected = rejectedProject("p2", parseProjectDraft(data), data, [
      { field: "name", code: "required" },
      { field: "deposit", code: "exceeds-price" },
      { field: "description", code: "too-long" },
      { field: "image", code: "required" },
    ]);

    expect(rejected).toEqual({
      target: "p2",
      values: {
        name: "",
        price: "1000",
        deposit: "2000",
        description: "Mi texto",
        image: { assetId: "a1", src: "/i.webp", alt: "" },
      },
      errors: {
        name: "Completá este campo.",
        deposit: "No puede superar el precio.",
        description: "La descripción es demasiado larga. Acortala.",
        image: "Describí la imagen en el texto alternativo.",
      },
      formError: "Revisá los campos marcados e intentá de nuevo.",
    });
  });

  it("explains an image that no longer exists", () => {
    const data = form({ imageAssetId: "gone", imageAlt: "x" });

    const rejected = rejectedProject("new", parseProjectDraft(data), data, [
      { field: "image", code: "unknown-reference" },
    ]);

    expect(rejected.errors.image).toBe(
      "La imagen ya no existe. Volvé a subirla.",
    );
  });
});

describe("projectCards", () => {
  it("keeps the cards of the existing project fields unchanged", () => {
    const [card] = projectCards([project("p1", "Taza")]);

    expect(card).toMatchObject({
      id: "p1",
      name: "Taza",
      amounts: {
        price: formatPesos(pesos(30000)),
        deposit: formatPesos(pesos(10000)),
      },
      image: null,
      values: {
        name: "Taza",
        price: "30000",
        deposit: "10000",
        description: "",
        image: null,
      },
      description: null,
    });
    // Teachers bring the materials: a project card carries no bill.
    expect(card).not.toHaveProperty("materials");
  });

  it("carries the description on the card and prefills the form with it", () => {
    const [card] = projectCards([
      { ...project("p1", "Taza"), description: "Una taza al torno." },
    ]);

    expect(card?.description).toBe("Una taza al torno.");
    expect(card?.values.description).toBe("Una taza al torno.");
  });
});
