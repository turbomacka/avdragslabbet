import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { investeraravdrag } from "./investeraravdrag";

function expectSek(actual: { toString: () => string }, expected: string | number) {
  expect(actual.toString()).toBe(String(expected));
}

describe("investeraravdrag", () => {
  it.each([
    [0, 1, 0],
    [100000, 1, 15000],
    [650000, 1, 97500],
    [1300000, 1, 195000],
    [2000000, 1, 195000],
    [2600000, 2, 390000],
    [200000, 2, 30000]
  ] as const)("calculates investor deduction for investment=%s adults=%s", (investment, adults, expected) => {
    const result = investeraravdrag(investment, taxRules2026, {
      adults
    });

    expectSek(result.calculatedBeforeTaxCapacityLimit, expected);
    expect(result.warnings).toContain("investerar.warning.aterforing.notModelled");
    expect(result.auditEntries[0]?.positionInReductionOrder).toBe(7);
  });

  it("supports explicit unequal split between adults", () => {
    const result = investeraravdrag(2000000, taxRules2026, {
      adults: 2,
      investmentSplits: [1300000, 700000]
    });

    expectSek(result.calculatedBeforeTaxCapacityLimit, 300000);
  });

  it("locks conceptually when no capital and no investment are present", () => {
    const result = investeraravdrag(0, taxRules2026, {
      adults: 1,
      availableInvestableCapital: 0
    });

    expect(result.locked).toBe(true);
    expect(result.lockedReasonKey).toBe("investerar.locked.noCapital");
  });

  it("is monotone in investment until the ceiling and never exceeds max effect", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 5000000 }),
        fc.integer({ min: 0, max: 5000000 }),
        (first, second) => {
          const low = Math.min(first, second);
          const high = Math.max(first, second);
          const lowResult = investeraravdrag(low, taxRules2026, { adults: 1 });
          const highResult = investeraravdrag(high, taxRules2026, { adults: 1 });

          expect(highResult.calculatedBeforeTaxCapacityLimit.gte(lowResult.calculatedBeforeTaxCapacityLimit)).toBe(true);
          expect(highResult.calculatedBeforeTaxCapacityLimit.lte(highResult.theoreticalMax)).toBe(true);
        }
      ),
      { numRuns: 1000 }
    );
  });
});
