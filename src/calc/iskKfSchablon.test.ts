import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { iskKfSchablon } from "./iskKfSchablon";

function expectSek(actual: { toString: () => string }, expected: string | number) {
  expect(actual.toString()).toBe(String(expected));
}

describe("iskKfSchablon", () => {
  it("does not create taxable deemed income below the 2026 tax-free base", () => {
    const result = iskKfSchablon(250000, 1, taxRules2026);

    expectSek(result.taxableCapitalBase, 0);
    expectSek(result.schablonintakt, 0);
    expectSek(result.tax, 0);
  });

  it("calculates 2026 deemed income and tax above the tax-free base", () => {
    const result = iskKfSchablon(350000, 1, taxRules2026);

    expectSek(result.taxableCapitalBase, 50000);
    expectSek(result.schablonintakt, 1775);
    expectSek(result.tax, 532.5);
  });

  it("applies the tax-free base per adult for household input", () => {
    const result = iskKfSchablon(800000, 2, taxRules2026);

    expectSek(result.taxableCapitalBase, 200000);
    expectSek(result.schablonintakt, 7100);
    expectSek(result.tax, 2130);
  });
});
