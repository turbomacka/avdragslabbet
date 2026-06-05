import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { calculateScenario, type ScenarioInput } from "./calculateScenario";

const baseScenario = {
  adults: 1,
  age: 35,
  annualCapitalIncomeSek: 0,
  availableInvestableCapitalSek: 0,
  batteryCostSek: 0,
  chargingPointCostSek: 0,
  existingSolar: false,
  housingType: "house",
  id: "test",
  labelKey: "preset.medianApartment",
  monthlyEmploymentIncomeSek: 30000,
  mortgageAmountSek: 0,
  mortgageInterestRate: "0.04",
  municipalityId: "stockholm",
  otherCapitalExpensesSek: 0,
  propertyAssessmentValueSek: 0,
  qualifiedInvestmentSek: 0,
  rotLabourCostSek: 0,
  rutLabourCostSek: 0,
  solarCostSek: 0
} satisfies ScenarioInput;

describe("calculateScenario", () => {
  it("orchestrates core tax and all supported reduction cards", () => {
    const result = calculateScenario(
      {
        ...baseScenario,
        mortgageAmountSek: 3000000,
        qualifiedInvestmentSek: 100000,
        rotLabourCostSek: 100000,
        solarCostSek: 100000
      },
      taxRules2026
    );

    expect(result.municipality.id).toBe("stockholm");
    expect(result.annualEmploymentIncome.toString()).toBe("360000");
    expect(result.reductions.map((reduction) => reduction.ruleId)).toEqual([
      "generalPensionFeeReduction",
      "jobTaxCredit",
      "earnedIncomeReduction",
      "regionalTaxReduction",
      "capitalDeficit",
      "rotRut",
      "greenTech",
      "investor"
    ]);
    expect(result.reductions.find((reduction) => reduction.ruleId === "rotRut")?.calculatedBeforeTaxCapacityLimit.toString()).toBe("30000");
    expect(result.reductions.find((reduction) => reduction.ruleId === "greenTech")?.calculatedBeforeTaxCapacityLimit.toString()).toBe("15000");
    expect(result.reductions.find((reduction) => reduction.ruleId === "investor")?.calculatedBeforeTaxCapacityLimit.toString()).toBe("15000");
  });

  it("applies statutory capacity order to modelled reductions", () => {
    const result = calculateScenario(
      {
        ...baseScenario,
        monthlyEmploymentIncomeSek: 10000,
        rotLabourCostSek: 200000,
        solarCostSek: 400000
      },
      taxRules2026
    );

    const rotRut = result.reductions.find((reduction) => reduction.ruleId === "rotRut");
    const greenTech = result.reductions.find((reduction) => reduction.ruleId === "greenTech");

    expect(result.totalUnusedReduction.greaterThan(0)).toBe(true);
    expect(rotRut?.usableAmount.lessThanOrEqualTo(rotRut.calculatedBeforeTaxCapacityLimit)).toBe(true);
    expect(greenTech?.warnings).toContain("warning.reductionOrder.insufficientTaxCapacity");
  });

  it("rejects municipalities that are not in the verified public set", () => {
    expect(() =>
      calculateScenario(
        {
          ...baseScenario,
          municipalityId: "missing"
        },
        taxRules2026
      )
    ).toThrow("Municipality is not verified");
  });

  it("supports separate monthly income for two adults", () => {
    const result = calculateScenario(
      {
        ...baseScenario,
        adults: 2,
        adultMonthlyIncomesSek: [10000, 40000],
        monthlyEmploymentIncomeSek: 999999
      },
      taxRules2026
    );

    expect(result.annualEmploymentIncome.toString()).toBe("600000");
  });

  it("uses ISK/KF schablon income when calculating the interest deduction", () => {
    const withoutIskKf = calculateScenario(
      {
        ...baseScenario,
        mortgageAmountSek: 1000000
      },
      taxRules2026
    );
    const withIskKf = calculateScenario(
      {
        ...baseScenario,
        iskKfCapitalSek: 350000,
        mortgageAmountSek: 1000000
      },
      taxRules2026
    );
    const withoutInterest = withoutIskKf.reductions.find(
      (reduction) => reduction.ruleId === "capitalDeficit"
    );
    const withInterest = withIskKf.reductions.find(
      (reduction) => reduction.ruleId === "capitalDeficit"
    );

    expect(withInterest?.breakdown.iskKfSchablonintakt.toString()).toBe("1775");
    expect(withInterest?.calculatedBeforeTaxCapacityLimit.lt(
      withoutInterest?.calculatedBeforeTaxCapacityLimit ?? 0
    )).toBe(true);
  });

  it("passes separate adult ISK/KF capital values into the capital net", () => {
    const result = calculateScenario(
      {
        ...baseScenario,
        adultIskKfCapitalSek: [800000, 0],
        adults: 2,
        mortgageAmountSek: 1000000
      },
      taxRules2026
    );
    const interest = result.reductions.find((reduction) => reduction.ruleId === "capitalDeficit");

    expect(interest?.breakdown.iskKfSchablonintakt.toString()).toBe("17750");
  });

  it("requires one monthly income per adult when separate incomes are provided", () => {
    expect(() =>
      calculateScenario(
        {
          ...baseScenario,
          adults: 2,
          adultMonthlyIncomesSek: [30000]
        },
        taxRules2026
      )
    ).toThrow("adultMonthlyIncomesSek length must equal adults");
  });

  it("carries audit entries for rendered monetary values", () => {
    const result = calculateScenario(baseScenario, taxRules2026);
    const municipalTaxAudit = result.auditEntries.find(
      (entry) => entry.ruleId === "municipalIncomeTax"
    );

    expect(result.auditEntries.some((entry) => entry.ruleId === "basicDeduction")).toBe(true);
    expect(municipalTaxAudit?.constants.map((constant) => constant.name)).toEqual([
      "stockholm.kommunalskattRate",
      "stockholm.regionskattRate"
    ]);
    expect(municipalTaxAudit?.constants[0]?.sourceUrl).toContain("scb.se");
    expect(result.auditEntries.some((entry) => entry.ruleId === "jobTaxCredit")).toBe(true);
    expect(result.auditEntries.every((entry) => entry.constants.length > 0)).toBe(true);
  });

  it("adds small house property fee to full reduction tax capacity", () => {
    const withoutPropertyFee = calculateScenario(baseScenario, taxRules2026);
    const withPropertyFee = calculateScenario(
      {
        ...baseScenario,
        housingType: "house",
        propertyAssessmentValueSek: 2000000
      },
      taxRules2026
    );

    expect(withPropertyFee.taxPool.propertyFee.toString()).toBe("10425");
    expect(withPropertyFee.taxPool.totalReducibleTax.minus(withoutPropertyFee.taxPool.totalReducibleTax).toString()).toBe("10425");
    expect(withPropertyFee.auditEntries.some((entry) => entry.ruleId === "propertyFee")).toBe(true);
  });

  it("limits investor deduction by the capital-deficit tax-capacity position", () => {
    const result = calculateScenario(
      {
        ...baseScenario,
        monthlyEmploymentIncomeSek: 0,
        qualifiedInvestmentSek: 100000
      },
      taxRules2026
    );
    const investor = result.reductions.find((reduction) => reduction.ruleId === "investor");

    expect(investor?.calculatedBeforeTaxCapacityLimit.toString()).toBe("15000");
    expect(investor?.usableAmount.toString()).toBe("0");
    expect(investor?.unusedAmount.toString()).toBe("15000");
  });

  it("keeps public release blocked while full Skatteverket reference cases are missing", () => {
    const result = calculateScenario(baseScenario, taxRules2026);

    expect(result.blockedPublicReleaseReasons).toContain("blocked.referenceCases.notCapturedForAllScenarioFields");
  });
});
