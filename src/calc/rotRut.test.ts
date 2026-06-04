import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { rotRut } from "./rotRut";

function expectSek(actual: { toString: () => string }, expected: string | number) {
  expect(actual.toString()).toBe(String(expected));
}

describe("rotRut", () => {
  it.each([
    [100000, 0, 1, "house", 30000, 0, 30000],
    [200000, 0, 1, "house", 50000, 0, 50000],
    [0, 100000, 1, "house", 0, 50000, 50000],
    [0, 200000, 1, "house", 0, 75000, 75000],
    [100000, 100000, 1, "house", 30000, 45000, 75000],
    [200000, 100000, 1, "house", 50000, 25000, 75000],
    [300000, 0, 2, "house", 90000, 0, 90000],
    [400000, 0, 2, "house", 100000, 0, 100000],
    [400000, 300000, 2, "house", 100000, 50000, 150000]
  ] as const)(
    "calculates ROT/RUT for rot=%s rut=%s adults=%s",
    (rotInput, rutInput, adults, housingType, expectedRot, expectedRut, expectedTotal) => {
      const result = rotRut(rotInput, rutInput, taxRules2026, { adults, housingType });

      expectSek(result.breakdown.rotReduction, expectedRot);
      expectSek(result.breakdown.rutReduction, expectedRut);
      expectSek(result.calculatedBeforeTaxCapacityLimit, expectedTotal);
      expect(result.locked).toBe(false);
      expect(result.auditEntries).toHaveLength(1);
      expect(result.auditEntries[0]?.positionInReductionOrder).toBe(8);
    }
  );

  it("locks ROT for rental housing but still allows RUT", () => {
    const rotOnly = rotRut(100000, 0, taxRules2026, { adults: 1, housingType: "rental" });
    const rutOnly = rotRut(0, 80000, taxRules2026, { adults: 1, housingType: "rental" });

    expectSek(rotOnly.breakdown.rotReduction, 0);
    expect(rotOnly.locked).toBe(true);
    expect(rotOnly.lockedReasonKey).toBe("rot.locked.notOwner");
    expectSek(rutOnly.breakdown.rutReduction, 40000);
    expect(rutOnly.locked).toBe(false);
  });

  it("does not allow generated reductions above theoretical max", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1000000 }),
        fc.integer({ min: 0, max: 1000000 }),
        fc.integer({ min: 1, max: 2 }),
        (rotInput, rutInput, adults) => {
          const result = rotRut(rotInput, rutInput, taxRules2026, {
            adults,
            housingType: "house"
          });

          expect(result.calculatedBeforeTaxCapacityLimit.lte(result.theoreticalMax)).toBe(true);
          expect(result.usableAmount.lte(result.calculatedBeforeTaxCapacityLimit)).toBe(true);
          expect(result.calculatedBeforeTaxCapacityLimit.gte(0)).toBe(true);
        }
      ),
      { numRuns: 1000 }
    );
  });
});
