import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { statligInkomstskatt } from "./statligInkomstskatt";

function expectSek(actual: { toString: () => string }, expected: string | number) {
  expect(actual.toString()).toBe(String(expected));
}

describe("statligInkomstskatt", () => {
  it.each([
    [400000, 35, 0],
    [643000, 35, 0],
    [643001, 35, "0.2"],
    [743000, 35, 20000],
    [1000000, 35, 71400],
    [700000, 67, 11400]
  ] as const)("calculates state income tax for taxable income %s", (income, age, expected) => {
    const result = statligInkomstskatt(income, age, taxRules2026);

    expectSek(result.amount, expected);
    expect(result.auditEntries).toHaveLength(1);
    expect(result.auditEntries[0]?.ruleId).toBe("stateIncomeTax");
  });
});

