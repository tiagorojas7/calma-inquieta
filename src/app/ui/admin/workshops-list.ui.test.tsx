import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WorkshopsList, type WorkshopRow } from "./workshops-list";

const row = (id: string, name: string): WorkshopRow => ({
  id,
  name,
  teacherName: "Camila Ferreyra",
  status: "published",
  activeTurnos: 2,
  enrollment: {
    open: true,
    summary: "Inscripciones abiertas para diciembre",
    cta: null,
    href: null,
  },
});

describe("WorkshopsList on a desktop", () => {
  it("lays the talleres in the shared card grid, one column on a phone", () => {
    render(
      <WorkshopsList
        rows={[row("w1", "Cerámica en torno"), row("w2", "Pintura textil")]}
        filter="vigentes"
      />,
    );

    expect(screen.getByRole("list", { name: "Talleres" })).toHaveClass(
      "grid",
      "grid-cols-1",
      "lg:grid-cols-2",
      "xl:grid-cols-3",
    );
  });
});
