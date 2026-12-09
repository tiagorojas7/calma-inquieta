import { describe, expect, it } from "vitest";
import { requestConditions } from "./conditions";
import { intensiveRequestCopy } from "./copy";

describe("requestConditions", () => {
  it("names the minimum-seat cancellation, the refund and the no-show policy", () => {
    const conditions = requestConditions({
      policyText: "Seña no reembolsable ante inasistencia.",
      minSeats: 4,
    });

    expect(conditions).toEqual({
      label: "Condiciones",
      policyText: "Seña no reembolsable ante inasistencia.",
      minSeats:
        "Si no se alcanza el mínimo de 4 personas, el workshop se cancela y se devuelve lo que corresponde. Ante una inasistencia rige la política indicada en estas condiciones.",
    });
  });

  it("falls back to the general conditions when the owner left the policy blank", () => {
    const conditions = requestConditions({ policyText: "  ", minSeats: 1 });

    expect(conditions.policyText).toBe(
      intensiveRequestCopy.conditions.noPolicy,
    );
    expect(conditions.policyText).toMatch(/^En Calma Inquieta queremos/u);
    expect(conditions.policyText).toContain(
      "deberás abonar una seña del 50% del valor total. En caso de no poder asistir, la misma no se reembolsará.",
    );
    expect(conditions.policyText).toMatch(/Calma Inquieta 🦋$/u);
  });
});
