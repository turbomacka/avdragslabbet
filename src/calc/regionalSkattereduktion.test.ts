import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { regionalSkattereduktion } from "./regionalSkattereduktion";

describe("regionalSkattereduktion", () => {
  it("grants 1,675 SEK per adult for eligible municipalities with municipal tax", () => {
    const result = regionalSkattereduktion(true, 2, 100000, taxRules2026);

    expect(result.calculatedBeforeTaxCapacityLimit.toString()).toBe("3350");
    expect(result.auditEntries[0]?.positionInReductionOrder).toBe(6);
  });

  it("locks outside eligible municipalities", () => {
    const result = regionalSkattereduktion(false, 1, 100000, taxRules2026);

    expect(result.locked).toBe(true);
    expect(result.calculatedBeforeTaxCapacityLimit.toString()).toBe("0");
    expect(result.lockedReasonKey).toBe("regionalSkattereduktion.locked.notEligibleMunicipality");
  });

  it("locks without municipal tax even if the municipality is eligible", () => {
    const result = regionalSkattereduktion(true, 1, 0, taxRules2026);

    expect(result.locked).toBe(true);
    expect(result.lockedReasonKey).toBe("regionalSkattereduktion.locked.noMunicipalTax");
  });
});
