import { fireEvent, render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "~/testing/ui/axe";
import AdminWorkshopPeriodDetail from "./workshop-period-detail";
import AdminWorkshopPeriods from "./workshop-periods";

function stub({
  rows = [
    {
      id: "p1",
      period: "2026-10",
      label: "octubre 2026",
      href: "/admin/talleres/w1/periodos/2026-10",
      status: "open",
      fee: "40000",
      totalCapacity: 14,
    },
  ],
  actionData,
}: {
  rows?: {
    id: string;
    period: string;
    label: string;
    href: string;
    status: "open";
    fee: string;
    totalCapacity: number;
  }[];
  actionData?: {
    values: { period: string };
    errors: { period?: string };
    formError: string;
  };
} = {}) {
  const Stub = createRoutesStub([
    {
      path: "/admin/talleres/:id/periodos",
      Component: AdminWorkshopPeriods,
      id: "periods",
    },
  ]);
  return (
    <Stub
      initialEntries={["/admin/talleres/w1/periodos"]}
      hydrationData={{
        loaderData: {
          periods: {
            workshopId: "w1",
            workshopName: "Cerámica Creativa",
            periods: rows,
            suggestedNext: "2026-11",
            openable: ["2026-11", "2026-12"],
          },
        },
        ...(actionData ? { actionData: { periods: actionData } } : {}),
      }}
    />
  );
}

describe("workshop periods admin screen", () => {
  it("lists periods as mobile cards with status, fee and seats", async () => {
    const { container } = render(stub());
    const table = await screen.findByRole("list", {
      name: "Períodos del taller",
    });
    expect(screen.queryByRole("table")).toBeNull();
    const periodLink = within(table).getByRole("link", {
      name: "octubre 2026",
    });
    expect(periodLink).toBeVisible();
    const seen = { prevented: false };
    const observe = (event: Event) => {
      seen.prevented = event.defaultPrevented;
      event.preventDefault();
    };
    document.addEventListener("click", observe);
    fireEvent.click(periodLink);
    document.removeEventListener("click", observe);
    expect(seen.prevented).toBe(false);
    expect(within(table).getByText("Abierto")).toBeVisible();
    expect(within(table).getByText("40000")).toBeVisible();
    expect(within(table).getByText("14")).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Volver al taller" }),
    ).toHaveAttribute("href", "/admin/talleres/w1");
    expect(
      screen.getByRole("heading", { name: "Abrir inscripciones" }),
    ).toBeVisible();
    expect(screen.getByLabelText("Mes")).toHaveValue("2026-11");
    expect(screen.getByText(/Podés abrir: noviembre, diciembre/)).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Abrir inscripciones de noviembre" }),
    ).toBeVisible();
    expect(
      screen.getByRole("navigation", { name: "Migas de pan" }),
    ).toBeVisible();
    expect(container.querySelector("form")).toHaveAttribute("method", "post");
    await expectNoAxeViolations(container);
  });

  it("shows an accessible empty state", async () => {
    const { container } = render(stub({ rows: [] }));
    expect(await screen.findByText("Todavía no hay períodos")).toBeVisible();
    await expectNoAxeViolations(container);
  });

  it("preserves the rejected submitted month and explains the conflict", async () => {
    render(
      stub({
        actionData: {
          values: { period: "2026-13" },
          errors: { period: "Ya existe un período para ese mes." },
          formError: "Revisá el mes para abrir el período.",
        },
      }),
    );
    expect(await screen.findByLabelText("Mes")).toHaveValue("2026-13");
    expect(
      screen.getByText("Ya existe un período para ese mes."),
    ).toBeVisible();
    expect(
      screen.getByText("Revisá el mes para abrir el período."),
    ).toBeVisible();
  });
});

function detailStub(
  status: "draft" | "open" | "closed" = "draft",
  feedback?: string,
  project: { title: string; description: string } = {
    title: "Tazas",
    description: "Esmaltes",
  },
  images: readonly { alt: string }[] = [{ alt: "Taza terminada" }],
) {
  const Stub = createRoutesStub([
    {
      path: "/admin/talleres/:id/periodos/:period",
      Component: AdminWorkshopPeriodDetail,
      id: "period-detail",
    },
  ]);
  return (
    <Stub
      initialEntries={["/admin/talleres/w1/periodos/2026-11"]}
      hydrationData={{
        loaderData: {
          "period-detail": {
            feedback: feedback ?? null,
            workshopId: "w1",
            workshopName: "Cerámica Creativa",
            totalCapacity: 8,
            period: "2026-11",
            status,
            values: {
              fee: "40000",
              projectTitle: project.title,
              projectDescription: project.description,
              capacities: [{ turnoId: "t1", label: "Mañana", capacity: "8" }],
              snapshotPercentage: "35",
            },
            images,
            snapshot: {
              teacherName: "Cami",
              modality: "third_party",
              percentage: "35",
            },
            audit: {
              updatedBy: "admin@example.test",
              updatedAt: "5 oct 2026, 09:00",
            },
          },
        },
      }}
    />
  );
}

describe("workshop period detail admin screen", () => {
  it("shows the fee as money and says when no project or image was loaded", async () => {
    render(detailStub("closed", undefined, { title: "", description: "" }, []));
    expect(
      await screen.findByRole("heading", { name: "Período noviembre 2026" }),
    ).toBeVisible();
    expect(screen.getByText(/^\$\s40\.000$/)).toBeVisible();
    expect(screen.getByText("Sin proyecto cargado.")).toBeVisible();
    expect(screen.queryByText("Título")).toBeNull();
    expect(screen.getByText("Sin imágenes cargadas.")).toBeVisible();
  });

  it("explains the public consequence, confirms the last change and offers back paths", async () => {
    const { container } = render(detailStub("draft", "opened"));
    expect((await screen.findAllByRole("status")).length).toBe(2);
    expect(
      screen.getByText("Mes abierto. Ahora revisá los cupos."),
    ).toBeVisible();
    expect(screen.getByText("Todavía no acepta inscripciones")).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Volver a inscripciones del taller" }),
    ).toHaveAttribute("href", "/admin/talleres/w1/periodos");
    expect(
      screen.getByRole("navigation", { name: "Migas de pan" }),
    ).toBeVisible();
    await expectNoAxeViolations(container);
  });

  it("renders draft editing plus native publish and confirmed delete controls", async () => {
    const { container } = render(detailStub());
    expect(
      await screen.findByRole("heading", { name: "Período noviembre 2026" }),
    ).toBeVisible();
    expect(
      screen.getByRole("textbox", { name: "Arancel mensual" }),
    ).toHaveValue("40000");
    expect(
      screen.queryByRole("checkbox", { name: "Requiere materiales" }),
    ).toBeNull();
    expect(screen.queryByText("Requiere materiales")).toBeNull();
    expect(screen.queryByRole("group", { name: "Materiales" })).toBeNull();
    expect(screen.getByRole("textbox", { name: "Título" })).toHaveValue(
      "Tazas",
    );
    expect(screen.getByRole("textbox", { name: "Descripción" })).toHaveValue(
      "Esmaltes",
    );
    expect(screen.getByRole("textbox", { name: "Mañana" })).toHaveValue("8");
    expect(
      screen.getByRole("button", { name: "Guardar cambios" }),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Publicar período" }),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Eliminar borrador" }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Acciones del período" })
        .nextElementSibling,
    ).toHaveClass("flex-wrap");
    expect(screen.getByText("Taza terminada")).toBeVisible();
    expect(screen.getByText("Docente al abrir:")).toBeVisible();
    expect(screen.getByText("Cami")).toBeVisible();
    expect(screen.getByText("Modalidad al abrir:")).toBeVisible();
    expect(screen.getByText("De terceros")).toBeVisible();
    await expectNoAxeViolations(container);
  });

  it("renders an editable open period with a confirmed close control", async () => {
    const { container } = render(detailStub("open"));
    expect(
      await screen.findByRole("button", { name: "Cerrar período" }),
    ).toBeVisible();
    expect(
      screen.getByRole("textbox", { name: "Arancel mensual" }),
    ).toBeVisible();
    expect(screen.queryByRole("group", { name: "Materiales" })).toBeNull();
    await expectNoAxeViolations(container);
  });

  it("renders an axe-clean closed historical summary without mutation controls", async () => {
    const { container } = render(detailStub("closed"));
    expect(await screen.findByText("Cerrado")).toBeVisible();
    expect(
      screen.queryByRole("textbox", { name: "Arancel mensual" }),
    ).toBeNull();
    expect(screen.queryByRole("group", { name: "Materiales" })).toBeNull();
    expect(
      screen.queryByRole("button", {
        name: /Guardar|Publicar|Cerrar|Eliminar/,
      }),
    ).toBeNull();
    expect(screen.getByText("Docente al abrir:")).toBeVisible();
    await expectNoAxeViolations(container);
  });
});
