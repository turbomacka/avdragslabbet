import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { kapitalUnderskott, ranteAvdrag, ranteAvdragForHousehold } from "./ranteAvdrag";

function expectSek(actual: { toString: () => string }, expected: string | number) {
  expect(actual.toString()).toBe(String(expected));
}

describe("kapitalUnderskott", () => {
  it("nets capital income against capital expenses", () => {
    expectSek(kapitalUnderskott(120000, 0, 20000).deficit, 100000);
    expectSek(kapitalUnderskott(40000, 0, 60000).deficit, 0);
    expectSek(kapitalUnderskott(40000, 10000, 20000).deficit, 30000);
  });
});

describe("ranteAvdrag", () => {
  it.each([
    [0, 0],
    [50000, 15000],
    [100000, 30000],
    [150000, 40500]
  ] as const)("calculates personal deficit reduction for deficit=%s", (deficit, expected) => {
    const result = ranteAvdrag(deficit, taxRules2026);

    expectSek(result.calculatedBeforeTaxCapacityLimit, expected);
    expect(result.auditEntries[0]?.positionInReductionOrder).toBe(7);
  });

  it.each([
    [{ mortgageAmount: 3000000, interestRate: "0.04", adults: 1, annualCapitalIncome: 0 }, 34200],
    [{ mortgageAmount: 3000000, interestRate: "0.04", adults: 2, annualCapitalIncome: 0 }, 36000],
    [{ mortgageAmount: 7000000, interestRate: "0.04", adults: 2, annualCapitalIncome: 0 }, 76800],
    [{ mortgageAmount: 7000000, interestRate: "0.04", adults: 2, annualCapitalIncome: 80000 }, 60000],
    [{ mortgageAmount: 1000000, interestRate: "0.04", adults: 1, annualCapitalIncome: 60000 }, 0]
  ] as const)("calculates household interest case %#", (input, expected) => {
    const result = ranteAvdragForHousehold(
      {
        annualCapitalIncome: input.annualCapitalIncome,
        interestRate: input.interestRate,
        mortgageAmount: input.mortgageAmount
      },
      taxRules2026,
      input.adults
    );

    expectSek(result.calculatedBeforeTaxCapacityLimit, expected);
  });

  it("nets ISK/KF deemed income against capital deficit", () => {
    const result = ranteAvdragForHousehold(
      { interestRate: "0.04", iskKfCapital: 350000, mortgageAmount: 1000000 },
      taxRules2026,
      1
    );

    expectSek(result.breakdown.iskKfSchablonintakt, 1775);
    expectSek(result.breakdown.deficit, 38225);
    expectSek(result.calculatedBeforeTaxCapacityLimit, 11467.5);
    expect(result.assumptions).toContain("assumption.interest.iskKfSchablon");
    expect(result.auditEntries[0]?.constants.map((constant) => constant.name)).toEqual(
      expect.arrayContaining([
        "iskKf.taxFreeCapitalBase.perPerson",
        "iskKf.schablonintaktRate",
        "iskKf.capitalTaxRate"
      ])
    );
  });

  it("applies the ISK/KF tax-free level per adult owner instead of per household", () => {
    const allCapitalOnOneAdult = ranteAvdragForHousehold(
      {
        adultIskKfCapital: [800000, 0],
        interestRate: "0.04",
        mortgageAmount: 1000000
      },
      taxRules2026,
      2
    );
    const capitalSplitAcrossTwoAdults = ranteAvdragForHousehold(
      {
        adultIskKfCapital: [400000, 400000],
        interestRate: "0.04",
        mortgageAmount: 1000000
      },
      taxRules2026,
      2
    );

    expectSek(allCapitalOnOneAdult.breakdown.iskKfSchablonintakt, 17750);
    expectSek(capitalSplitAcrossTwoAdults.breakdown.iskKfSchablonintakt, 7100);
    expect(allCapitalOnOneAdult.calculatedBeforeTaxCapacityLimit.lt(
      capitalSplitAcrossTwoAdults.calculatedBeforeTaxCapacityLimit
    )).toBe(true);
  });

  it("requires one ISK/KF capital value per adult when separate values are provided", () => {
    expect(() =>
      ranteAvdragForHousehold(
        { adultIskKfCapital: [100000], interestRate: "0.04", mortgageAmount: 1000000 },
        taxRules2026,
        2
      )
    ).toThrow("adultIskKfCapital length must equal adults");
  });

  it("locks household interest deduction when no interest cost exists", () => {
    const result = ranteAvdragForHousehold(
      { annualCapitalIncome: 0, interestRate: "0.04", mortgageAmount: 0 },
      taxRules2026,
      1
    );

    expectSek(result.calculatedBeforeTaxCapacityLimit, 0);
    expect(result.locked).toBe(true);
    expect(result.lockedReasonKey).toBe("ranteAvdrag.locked.noDebt");
  });

  it("does not increase when capital income increases", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 10000000 }),
        fc.integer({ min: 0, max: 500000 }),
        fc.integer({ min: 0, max: 500000 }),
        (mortgageAmount, firstIncome, secondIncome) => {
          const lowIncome = Math.min(firstIncome, secondIncome);
          const highIncome = Math.max(firstIncome, secondIncome);
          const lowResult = ranteAvdragForHousehold(
            { annualCapitalIncome: lowIncome, interestRate: "0.04", mortgageAmount },
            taxRules2026,
            1
          );
          const highResult = ranteAvdragForHousehold(
            { annualCapitalIncome: highIncome, interestRate: "0.04", mortgageAmount },
            taxRules2026,
            1
          );

          expect(highResult.calculatedBeforeTaxCapacityLimit.lte(lowResult.calculatedBeforeTaxCapacityLimit)).toBe(true);
        }
      ),
      { numRuns: 1000 }
    );
  });

  it("does not increase when ISK/KF capital increases", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 10000000 }),
        fc.integer({ min: 0, max: 5000000 }),
        fc.integer({ min: 0, max: 5000000 }),
        (mortgageAmount, firstCapital, secondCapital) => {
          const lowCapital = Math.min(firstCapital, secondCapital);
          const highCapital = Math.max(firstCapital, secondCapital);
          const lowResult = ranteAvdragForHousehold(
            { interestRate: "0.04", iskKfCapital: lowCapital, mortgageAmount },
            taxRules2026,
            1
          );
          const highResult = ranteAvdragForHousehold(
            { interestRate: "0.04", iskKfCapital: highCapital, mortgageAmount },
            taxRules2026,
            1
          );

          expect(highResult.calculatedBeforeTaxCapacityLimit.lte(lowResult.calculatedBeforeTaxCapacityLimit)).toBe(true);
        }
      ),
      { numRuns: 1000 }
    );
  });
});
