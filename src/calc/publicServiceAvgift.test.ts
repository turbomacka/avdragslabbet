import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { publicServiceAvgift } from "./publicServiceAvgift";

function expectSek(actual: { toString: () => string }, expected: string | number) {
  expect(actual.toString()).toBe(String(expected));
}

describe("publicServiceAvgift", () => {
  it.each([
    [0, 19, 0],
    [4200, 19, 42],
    [39500, 75, 395],
    [118300, 35, 1183],
    [118428, 35, 1184],
    [332000, 35, 1184]
  ] as const)("calculates public service fee for taxable income %s", (income, age, expected) => {
    const result = publicServiceAvgift(income, age, taxRules2026);

    expectSek(result.amount, expected);
    expect(result.auditEntries[0]?.ruleId).toBe("publicServiceFee");
  });
});
