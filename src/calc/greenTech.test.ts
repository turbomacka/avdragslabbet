import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { gronTeknik } from "./greenTech";

function expectSek(actual: { toString: () => string }, expected: string | number) {
  expect(actual.toString()).toBe(String(expected));
}

describe("gronTeknik", () => {
  it.each([
    [{ solarCost: 100000, batteryCost: 0, chargingPointCost: 0 }, 1, 15000],
    [{ solarCost: 400000, batteryCost: 0, chargingPointCost: 0 }, 1, 50000],
    [{ solarCost: 0, batteryCost: 100000, chargingPointCost: 0, existingSolar: true }, 1, 50000],
    [{ solarCost: 0, batteryCost: 0, chargingPointCost: 40000 }, 1, 20000],
    [{ solarCost: 0, batteryCost: 0, chargingPointCost: 200000 }, 1, 50000],
    [{ solarCost: 100000, batteryCost: 100000, chargingPointCost: 0 }, 1, 50000],
    [{ solarCost: 50000, batteryCost: 30000, chargingPointCost: 20000 }, 1, 32500],
    [{ solarCost: 0, batteryCost: 0, chargingPointCost: 200000 }, 2, 100000]
  ] as const)("calculates green technology reduction %#", (input, adults, expected) => {
    const result = gronTeknik(input, taxRules2026, { adults, housingType: "house" });

    expectSek(result.calculatedBeforeTaxCapacityLimit, expected);
    expect(result.auditEntries[0]?.positionInReductionOrder).toBe(9);
  });

  it("locks battery without existing or simultaneous solar", () => {
    const result = gronTeknik(
      { solarCost: 0, batteryCost: 100000, chargingPointCost: 0, existingSolar: false },
      taxRules2026,
      { adults: 1, housingType: "house" }
    );

    expectSek(result.calculatedBeforeTaxCapacityLimit, 0);
    expect(result.locked).toBe(true);
    expect(result.lockedReasonKey).toBe("gronTeknik.battery.requiresSolar");
  });

  it("locks green technology for rental housing when input is attempted", () => {
    const result = gronTeknik(
      { solarCost: 100000, batteryCost: 0, chargingPointCost: 0 },
      taxRules2026,
      { adults: 1, housingType: "rental" }
    );

    expectSek(result.calculatedBeforeTaxCapacityLimit, 0);
    expect(result.locked).toBe(true);
    expect(result.lockedReasonKey).toBe("gronTeknik.locked.notOwner");
  });

  it("keeps zero input unlocked", () => {
    const result = gronTeknik(
      { solarCost: 0, batteryCost: 0, chargingPointCost: 0 },
      taxRules2026,
      { adults: 1, housingType: "house" }
    );

    expectSek(result.calculatedBeforeTaxCapacityLimit, 0);
    expect(result.locked).toBe(false);
  });

  it("does not exceed the per-adult cap", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1000000 }),
        fc.integer({ min: 0, max: 1000000 }),
        fc.integer({ min: 0, max: 1000000 }),
        fc.integer({ min: 1, max: 2 }),
        (solarCost, batteryCost, chargingPointCost, adults) => {
          const result = gronTeknik(
            { batteryCost, chargingPointCost, existingSolar: true, solarCost },
            taxRules2026,
            { adults, housingType: "house" }
          );

          expect(result.calculatedBeforeTaxCapacityLimit.lte(result.theoreticalMax)).toBe(true);
          expect(result.usableAmount.lte(result.calculatedBeforeTaxCapacityLimit)).toBe(true);
        }
      ),
      { numRuns: 1000 }
    );
  });
});
