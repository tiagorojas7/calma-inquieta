import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "~/testing/ui/axe";
import {
  NewProjectBlocks,
  type NewProjectBlockValues,
} from "./intensive-new-projects";

const blank: NewProjectBlockValues = {
  name: "",
  price: "",
  deposit: "",
  description: "",
  image: null,
};
function renderBlocks(
  props: Partial<Parameters<typeof NewProjectBlocks>[0]> = {},
) {
  return render(
    <form method="post">
      <NewProjectBlocks
        initial={[blank]}
        errors={{}}
        upload={() => Promise.resolve({ ok: false, error: "failed" })}
        {...props}
      />
    </form>,
  );
}

const field = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLInputElement>(`[name="${name}"]`);
const block = (n: number) =>
  screen.getByRole("group", { name: `Proyecto ${String(n)}` });

describe("NewProjectBlocks", () => {
  it("starts with one block whose fields carry its index, and offers no way to remove the last one", () => {
    const { container } = renderBlocks();

    for (const name of [
      "project0Name",
      "project0Price",
      "project0Deposit",
      "project0Description",
    ])
      expect(field(container, name)).not.toBeNull();
    expect(screen.getByText("Imagen del proyecto (opcional)")).toBeVisible();
    expect(
      screen.queryByRole("button", { name: /^Quitar proyecto/ }),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Agregar otro proyecto" }),
    ).toHaveAttribute("type", "button");
  });

  it("shows again every block with what was typed", () => {
    const { container } = renderBlocks({
      initial: [
        {
          ...blank,
          name: "Taza",
          price: "45000",
          deposit: "15000",
          description: "Una taza.",
        },
        { ...blank, name: "Plato" },
      ],
    });

    expect(field(container, "project0Name")?.value).toBe("Taza");
    expect(field(container, "project0Price")?.value).toBe("45000");
    expect(field(container, "project0Deposit")?.value).toBe("15000");
    expect(
      container.querySelector<HTMLTextAreaElement>(
        "textarea[name=project0Description]",
      )?.value,
    ).toBe("Una taza.");
    expect(field(container, "project1Name")?.value).toBe("Plato");
  });

  it("adds a block with the next index and then lets any block be removed", async () => {
    const user = userEvent.setup();
    const { container } = renderBlocks();

    await user.click(
      screen.getByRole("button", { name: "Agregar otro proyecto" }),
    );

    expect(field(container, "project1Name")).not.toBeNull();
    expect(
      screen.getByRole("button", { name: "Quitar proyecto 1" }),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Quitar proyecto 2" }),
    ).toBeVisible();
  });

  it("renumbers the blocks that remain and keeps what was typed in them", async () => {
    const user = userEvent.setup();
    const { container } = renderBlocks({
      initial: [
        { ...blank, name: "Taza" },
        { ...blank, name: "Plato" },
        { ...blank, name: "Cuenco" },
      ],
    });

    await user.click(screen.getByRole("button", { name: "Quitar proyecto 1" }));

    expect(field(container, "project0Name")?.value).toBe("Plato");
    expect(field(container, "project1Name")?.value).toBe("Cuenco");
    expect(field(container, "project2Name")).toBeNull();
  });

  it("shows each message beside its own field, inside its own block", () => {
    renderBlocks({
      initial: [blank, blank],
      errors: {
        project0Name: "Completá este campo.",
        project1Deposit: "No puede superar el precio.",
        project1Image: "Describí la imagen en el texto alternativo.",
      },
    });

    expect(
      within(block(1)).getByText("Completá este campo."),
    ).toBeInTheDocument();
    expect(
      within(block(2)).queryByText("Completá este campo."),
    ).not.toBeInTheDocument();
    expect(
      within(block(2)).getByText("No puede superar el precio."),
    ).toBeInTheDocument();
    expect(
      within(block(2)).getByText("Describí la imagen en el texto alternativo."),
    ).toBeInTheDocument();
    expect(within(block(1)).getByLabelText("Seña (en pesos)")).toHaveAttribute(
      "name",
      "project0Deposit",
    );
  });

  it("drops the messages once a block is removed, because their numbers no longer match", async () => {
    const user = userEvent.setup();
    renderBlocks({
      initial: [blank, blank],
      errors: { project1Deposit: "No puede superar el precio." },
    });

    await user.click(screen.getByRole("button", { name: "Quitar proyecto 1" }));

    expect(
      screen.queryByText("No puede superar el precio."),
    ).not.toBeInTheDocument();
  });

  it("submits the image of a block under its own name, with its description", () => {
    const { container } = renderBlocks({
      initial: [
        {
          ...blank,
          image: { assetId: "img-1", src: "/imagenes/img-1.webp", alt: "Taza" },
        },
      ],
    });

    expect(field(container, "project0ImageAssetId")?.value).toBe("img-1");
    expect(field(container, "project0ImageSrc")?.value).toBe(
      "/imagenes/img-1.webp",
    );
    expect(field(container, "project0ImageAlt")?.value).toBe("Taza");
  });

  it("offers no materials picker: teachers bring the materials", () => {
    const { container } = renderBlocks();

    expect(
      screen.queryByText("Materiales por participante (opcional)"),
    ).toBeNull();
    expect(screen.queryByText("Agregar material")).toBeNull();
    expect(container.querySelector('[name^="project0Material"]')).toBeNull();
  });

  it("has no accessibility violations with two blocks and messages", async () => {
    const { container } = renderBlocks({
      initial: [blank, blank],
      errors: { project1Name: "Completá este campo." },
    });

    await expectNoAxeViolations(container);
  });
});
