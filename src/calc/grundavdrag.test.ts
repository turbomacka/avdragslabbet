import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { grundavdrag, taxableEarnedIncomeAfterBasicDeduction } from "./grundavdrag";

describe("grundavdrag", () => {
  it.each([
    [25000, 35, 25000],
    [50000, 35, 25100],
    [100000, 35, 33400],
    [120000, 35, 37400],
    [150000, 35, 43400],
    [200000, 35, 44000],
    [250000, 35, 39000],
    [324000, 35, 31600],
    [350000, 35, 29000],
    [500000, 35, 17400],
    [700000, 35, 17400],
    [1500000, 35, 17400]
  ] as const)(
    "matches Skatteverket ordinary 2026 table/formula for income %s",
    (income, age, expected) => {
      expect(grundavdrag(income, age, taxRules2026).amount.toString()).toBe(String(expected));
    }
  );

  it.each([
    [200000, 67, 110900],
    [90000, 67, 72000],
    [390000, 67, 157900],
    [800000, 67, 117500]
  ] as const)(
    "matches Skatteverket enhanced 2026 examples/table for income %s",
    (income, age, expected) => {
      expect(grundavdrag(income, age, taxRules2026).amount.toString()).toBe(String(expected));
    }
  );

  it("emits an audit trail with constants and source links", () => {
    const result = grundavdrag(120000, 35, taxRules2026);

    expect(result.auditEntries[0]?.ruleId).toBe("basicDeduction");
    expect(result.auditEntries[0]?.constants.some((constant) => constant.name === "priceBaseAmount")).toBe(true);
    expect(result.auditEntries[0]?.finalContribution.toString()).toBe("37400");
  });

  it("never creates taxable earned income below zero", () => {
    expect(taxableEarnedIncomeAfterBasicDeduction(10000, 35, taxRules2026).toString()).toBe("0");
  });

  it("keeps taxable income non-negative and rounds uncapped deductions to whole hundreds", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 2000000 }),
        fc.integer({ min: 18, max: 90 }),
        (income, age) => {
          const result = grundavdrag(income, age, taxRules2026);
          const taxableIncome = taxableEarnedIncomeAfterBasicDeduction(income, age, taxRules2026);

          expect(taxableIncome.greaterThanOrEqualTo(0)).toBe(true);
          expect(result.amount.lessThanOrEqualTo(income + 99)).toBe(true);
          if (result.cappedBeforeRounding.equals(income)) {
            expect(result.amount.toString()).toBe(String(income));
          } else {
            expect(result.amount.modulo(100).toString()).toBe("0");
          }
        }
      ),
      { numRuns: 1000 }
    );
  });
});
