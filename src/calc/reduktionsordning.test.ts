import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { reduktionsordning, type ReductionInput } from "./reduktionsordning";

function reduction(
  category: ReductionInput["category"],
  generatedAmount: number,
  theoreticalMax = generatedAmount
): ReductionInput {
  return {
    category,
    generatedAmount,
    id: category,
    theoreticalMax
  };
}

describe("reduktionsordning", () => {
  it("applies every reduction when the tax pool is sufficient", () => {
    const result = reduktionsordning(
      [
        reduction("jobTaxCredit", 30000),
        reduction("capitalDeficit", 20000),
        reduction("rotRut", 25000),
        reduction("greenTech", 15000)
      ],
      { municipalTax: 120000, totalTax: 200000 }
    );

    expect(result.totalUsableReduction.toString()).toBe("90000");
    expect(result.totalUnusedReduction.toString()).toBe("0");
    expect(result.warnings).toEqual([]);
  });

  it("partially applies the last reduction when tax capacity is tight", () => {
    const result = reduktionsordning(
      [
        reduction("greenTech", 15000),
        reduction("rotRut", 25000),
        reduction("jobTaxCredit", 30000),
        reduction("capitalDeficit", 20000)
      ],
      { municipalTax: 80000, totalTax: 80000 }
    );

    const green = result.reductions.find((entry) => entry.category === "greenTech");

    expect(result.totalUsableReduction.toString()).toBe("80000");
    expect(green?.usableAmount.toString()).toBe("5000");
    expect(green?.unusedAmount.toString()).toBe("10000");
    expect(result.warnings).toContain("warning.reductionOrder.insufficientTaxCapacity");
  });

  it("makes later reductions unusable when capacity is exhausted", () => {
    const result = reduktionsordning(
      [
        reduction("jobTaxCredit", 30000),
        reduction("capitalDeficit", 20000),
        reduction("rotRut", 25000),
        reduction("greenTech", 15000)
      ],
      { municipalTax: 60000, totalTax: 60000 }
    );
    const rotRut = result.reductions.find((entry) => entry.category === "rotRut");
    const green = result.reductions.find((entry) => entry.category === "greenTech");

    expect(rotRut?.usableAmount.toString()).toBe("10000");
    expect(rotRut?.unusedAmount.toString()).toBe("15000");
    expect(green?.usableAmount.toString()).toBe("0");
    expect(green?.unusedAmount.toString()).toBe("15000");
  });

  it("limits jobbskatteavdrag to municipal tax even when total tax is higher", () => {
    const result = reduktionsordning(
      [
        {
          category: "jobTaxCredit",
          generatedAmount: 40000,
          id: "job",
          theoreticalMax: 40000
        }
      ],
      { municipalTax: 25000, totalTax: 80000 }
    );

    expect(result.reductions[0]?.usableAmount.toString()).toBe("25000");
    expect(result.reductions[0]?.unusedAmount.toString()).toBe("15000");
  });

  it("does not let property-fee capacity unlock allmän pensionsavgift", () => {
    const result = reduktionsordning(
      [reduction("generalPensionFee", 10000)],
      { incomeTax: 4000, municipalTax: 4000, totalTax: 14000 }
    );

    expect(result.reductions[0]?.usableAmount.toString()).toBe("4000");
    expect(result.reductions[0]?.unusedAmount.toString()).toBe("6000");
  });

  it("lets later full-pool reductions use property-fee capacity", () => {
    const result = reduktionsordning(
      [reduction("capitalDeficit", 10000), reduction("rotRut", 10000)],
      { incomeTax: 4000, municipalTax: 4000, totalTax: 14000 }
    );

    const capitalDeficit = result.reductions.find(
      (entry) => entry.category === "capitalDeficit"
    );
    const rotRut = result.reductions.find((entry) => entry.category === "rotRut");

    expect(capitalDeficit?.usableAmount.toString()).toBe("10000");
    expect(rotRut?.usableAmount.toString()).toBe("4000");
    expect(rotRut?.unusedAmount.toString()).toBe("6000");
  });

  it("uses the verified statutory order for modelled 2026 reductions", () => {
    const result = reduktionsordning(
      [
        reduction("greenTech", 1),
        reduction("earnedIncome", 1),
        reduction("generalPensionFee", 1),
        reduction("regionalTaxReduction", 1),
        reduction("rotRut", 1),
        reduction("capitalDeficit", 1),
        reduction("jobTaxCredit", 1)
      ],
      { municipalTax: 100000, totalTax: 100000 }
    );

    expect(result.reductions.map((item) => [item.category, item.order])).toEqual([
      ["generalPensionFee", 2],
      ["jobTaxCredit", 3],
      ["earnedIncome", 5],
      ["regionalTaxReduction", 6],
      ["capitalDeficit", 7],
      ["rotRut", 8],
      ["greenTech", 9]
    ]);
  });

  it("enforces usable <= generated <= theoretical max", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            category: fc.constantFrom(
              "generalPensionFee",
              "jobTaxCredit",
              "earnedIncome",
              "regionalTaxReduction",
              "capitalDeficit",
              "rotRut",
              "greenTech"
            ),
            generatedAmount: fc.integer({ min: 0, max: 200000 }),
            theoreticalMax: fc.integer({ min: 0, max: 200000 })
          }),
          { minLength: 1, maxLength: 12 }
        ),
        fc.integer({ min: 0, max: 500000 }),
        (rawReductions, totalTax) => {
          const result = reduktionsordning(
            rawReductions.map((item, index) => ({
              category: item.category,
              generatedAmount: item.generatedAmount,
              id: `${item.category}-${index}`,
              theoreticalMax: Math.max(item.generatedAmount, item.theoreticalMax)
            })),
            { municipalTax: totalTax, totalTax }
          );

          for (const item of result.reductions) {
            expect(item.usableAmount.lte(item.generatedAmount)).toBe(true);
            expect(item.generatedAmount.lte(item.theoreticalMax)).toBe(true);
            expect(item.usableAmount.gte(0)).toBe(true);
          }
          expect(result.totalUsableReduction.lte(totalTax)).toBe(true);
        }
      ),
      { numRuns: 1000 }
    );
  });
});
