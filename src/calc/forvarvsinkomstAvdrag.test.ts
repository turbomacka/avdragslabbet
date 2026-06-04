import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { forvarvsinkomstAvdrag } from "./forvarvsinkomstAvdrag";

describe("forvarvsinkomstAvdrag", () => {
  it.each([
    [0, 0],
    [40000, 0],
    [200000, 1200],
    [240000, 1500],
    [400000, 1500]
  ] as const)("calculates earned-income reduction for taxable income %s", (income, expected) => {
    const result = forvarvsinkomstAvdrag(income, taxRules2026);

    expect(result.calculatedBeforeTaxCapacityLimit.toString()).toBe(String(expected));
    expect(result.auditEntries[0]?.positionInReductionOrder).toBe(5);
  });

  it("locks with an explanation when taxable earned income is too low", () => {
    const result = forvarvsinkomstAvdrag(39999, taxRules2026);

    expect(result.locked).toBe(true);
    expect(result.lockedReasonKey).toBe("forvarvsinkomstAvdrag.locked.lowTaxableIncome");
  });

  it("is monotone and capped at 1,500 SEK", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1000000 }),
        fc.integer({ min: 0, max: 1000000 }),
        (first, second) => {
          const lower = Math.min(first, second);
          const higher = Math.max(first, second);
          const lowerResult = forvarvsinkomstAvdrag(lower, taxRules2026);
          const higherResult = forvarvsinkomstAvdrag(higher, taxRules2026);

          expect(lowerResult.calculatedBeforeTaxCapacityLimit.lte(higherResult.calculatedBeforeTaxCapacityLimit)).toBe(true);
          expect(higherResult.calculatedBeforeTaxCapacityLimit.lte(1500)).toBe(true);
        }
      ),
      { numRuns: 1000 }
    );
  });
});
