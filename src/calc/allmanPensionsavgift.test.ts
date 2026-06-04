import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { allmanPensionsavgift } from "./allmanPensionsavgift";

describe("allmanPensionsavgift", () => {
  it.each([
    [0, 0],
    [25041, 0],
    [25042, 1800],
    [100000, 7000],
    [181200, 12700],
    [510000, 35700],
    ["672857.1428571429", 47100],
    [1000000, 47100]
  ] as const)("calculates fee and matching reduction for income %s", (income, expected) => {
    const result = allmanPensionsavgift(income, taxRules2026);

    expect(Number(result.fee.toFixed(2))).toBeCloseTo(Number(expected), 2);
    expect(result.reduction.calculatedBeforeTaxCapacityLimit.toFixed(2)).toBe(
      result.fee.toFixed(2)
    );
    expect(result.reduction.auditEntries[0]?.positionInReductionOrder).toBe(2);
  });

  it("never exceeds the annual fee ceiling", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 5000000 }), (income) => {
        const result = allmanPensionsavgift(income, taxRules2026);

        expect(result.fee.lte(47100)).toBe(true);
        expect(result.reduction.calculatedBeforeTaxCapacityLimit.equals(result.fee)).toBe(true);
        expect(result.fee.modulo(100).toString()).toBe("0");
      }),
      { numRuns: 1000 }
    );
  });
});
