import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { grundavdrag } from "./grundavdrag";
import { jobbskatteavdrag } from "./jobbskatteavdrag";

const table34IncomeTaxRate = "0.3284";

describe("jobbskatteavdrag", () => {
  it.each([
    [90000, 31400, 11976],
    [240000, 40000, 26083]
  ] as const)(
    "matches Skatteverket technical examples for under-66 income %s",
    (income, basicDeduction, expected) => {
      const result = jobbskatteavdrag(income, 35, table34IncomeTaxRate, taxRules2026, {
        basicDeductionAmount: basicDeduction
      });

      expect(result.calculatedBeforeTaxCapacityLimit.toString()).toBe(String(expected));
      expect(result.auditEntries[0]?.positionInReductionOrder).toBe(3);
    }
  );

  it.each([
    [100000, 22000],
    [200000, 29599],
    [400000, 37254]
  ] as const)("applies the over-66 statutory formula for income %s", (income, expected) => {
    const result = jobbskatteavdrag(income, 67, 1, taxRules2026, {
      basicDeductionAmount: 0
    });

    expect(result.calculatedBeforeTaxCapacityLimit.toString()).toBe(String(expected));
  });

  it("generates the over-66 statutory amount before municipal tax capacity is applied", () => {
    const result = jobbskatteavdrag(300000, 67, "0.3055", taxRules2026);

    expect(result.calculatedBeforeTaxCapacityLimit.toString()).toBe("36599");
    expect(result.calculatedBeforeTaxCapacityLimit.greaterThan(11181)).toBe(true);
  });

  it("uses computed grundavdrag when no override is provided", () => {
    const basicDeduction = grundavdrag(240000, 35, taxRules2026).amount;
    const result = jobbskatteavdrag(240000, 35, table34IncomeTaxRate, taxRules2026);

    expect(basicDeduction.toString()).toBe("40000");
    expect(result.breakdown.basicDeduction.toString()).toBe("40000");
  });

  it("locks when there is no work income", () => {
    const result = jobbskatteavdrag(0, 35, table34IncomeTaxRate, taxRules2026);

    expect(result.locked).toBe(true);
    expect(result.calculatedBeforeTaxCapacityLimit.toString()).toBe("0");
    expect(result.lockedReasonKey).toBe("jobbskatteavdrag.locked.noWorkIncome");
  });

  it("never exceeds municipal income tax on earned income after grundavdrag", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2000000 }), (income) => {
        const result = jobbskatteavdrag(income, 35, table34IncomeTaxRate, taxRules2026);

        expect(result.calculatedBeforeTaxCapacityLimit.lte(result.breakdown.municipalIncomeTaxLimit)).toBe(true);
      }),
      { numRuns: 1000 }
    );
  });

  it("documents local rounding dips when the basic deduction changes", () => {
    const lowerResult = jobbskatteavdrag(108200, 35, table34IncomeTaxRate, taxRules2026);
    const higherResult = jobbskatteavdrag(108401, 35, table34IncomeTaxRate, taxRules2026);

    expect(higherResult.breakdown.roundedWorkIncome.toString()).toBe("108400");
    expect(higherResult.breakdown.basicDeduction.greaterThan(lowerResult.breakdown.basicDeduction)).toBe(true);
    expect(higherResult.calculatedBeforeTaxCapacityLimit.lessThan(lowerResult.calculatedBeforeTaxCapacityLimit)).toBe(true);
  });
});
