import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { fastighetsavgift } from "./fastighetsavgift";

describe("fastighetsavgift", () => {
  it("returns zero for rental and condominium scenarios", () => {
    expect(fastighetsavgift("rental", 2000000, taxRules2026).amount.toString()).toBe("0");
    expect(fastighetsavgift("condominium", 2000000, taxRules2026).amount.toString()).toBe("0");
  });

  it("returns zero for a house without assessed value", () => {
    expect(fastighetsavgift("house", 0, taxRules2026).amount.toString()).toBe("0");
  });

  it("calculates 0.75 percent for small houses below the ceiling", () => {
    expect(fastighetsavgift("house", 1000000, taxRules2026).amount.toString()).toBe("7500");
  });

  it("caps small house property fee at the 2026 maximum", () => {
    expect(fastighetsavgift("house", 2000000, taxRules2026).amount.toString()).toBe("10425");
  });

  it("never exceeds the 2026 maximum for non-negative assessed values", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 20000000 }), (assessedValue) => {
        const result = fastighetsavgift("house", assessedValue, taxRules2026);

        expect(result.amount.lessThanOrEqualTo(10425)).toBe(true);
        expect(result.amount.greaterThanOrEqualTo(0)).toBe(true);
      })
    );
  });

  it("emits audit constants for the rate and cap", () => {
    const result = fastighetsavgift("house", 2000000, taxRules2026);

    expect(result.auditEntries[0].constants.map((constant) => constant.name)).toEqual([
      "propertyFee.smallHouse.rate",
      "propertyFee.smallHouse.max"
    ]);
  });
});
