import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { kommunalskatt } from "./kommunalskatt";

describe("kommunalskatt", () => {
  it("multiplies taxable income by the supplied municipal rate bundle", () => {
    expect(
      kommunalskatt(500000, {
        begravningsavgiftRate: "0.002",
        id: "example",
        kommunalskattRate: "0.18",
        regionskattRate: "0.12"
      }).toString()
    ).toBe("151000");
  });

  it("floors to whole kronor like Skatteverket's tax calculation", () => {
    expect(
      kommunalskatt(462600, {
        id: "stockholm",
        kommunalskattRate: "0.1822",
        regionskattRate: "0.1233"
      }).toString()
    ).toBe("141324");
  });

  it("is monotone in the supplied tax rate", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 2000000 }),
        fc.double({ min: 0, max: 0.4, noNaN: true }),
        fc.double({ min: 0, max: 0.4, noNaN: true }),
        (income, firstRate, secondRate) => {
          const lowRate = Math.min(firstRate, secondRate).toString();
          const highRate = Math.max(firstRate, secondRate).toString();
          const low = kommunalskatt(income, {
            id: "low",
            kommunalskattRate: lowRate
          });
          const high = kommunalskatt(income, {
            id: "high",
            kommunalskattRate: highRate
          });

          expect(high.gte(low)).toBe(true);
        }
      ),
      { numRuns: 1000 }
    );
  });
});
