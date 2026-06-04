import { describe, expect, it } from "vitest";
import { taxRules2026 } from "../data/tax_rules_2026";
import { calculateScenario, type ScenarioInput } from "./calculateScenario";
import { buildTaxCapacityAuditResult, buildTaxPoolComponentAuditResult } from "./taxCapacityAudit";

const scenario = {
  adults: 2,
  age: 35,
  annualCapitalIncomeSek: 0,
  availableInvestableCapitalSek: 0,
  batteryCostSek: 0,
  chargingPointCostSek: 0,
  existingSolar: false,
  housingType: "house",
  id: "capacity-test",
  labelKey: "preset.teacherVilla",
  monthlyEmploymentIncomeSek: 42000,
  mortgageAmountSek: 0,
  mortgageInterestRate: "0.04",
  municipalityId: "goteborg",
  otherCapitalExpensesSek: 0,
  propertyAssessmentValueSek: 2000000,
  qualifiedInvestmentSek: 0,
  rotLabourCostSek: 0,
  rutLabourCostSek: 0,
  solarCostSek: 0
} satisfies ScenarioInput;

describe("buildTaxCapacityAuditResult", () => {
  it("turns the tax pool into an auditable monetary value", () => {
    const result = calculateScenario(scenario, taxRules2026);
    const auditResult = buildTaxCapacityAuditResult(result);

    expect(auditResult.ruleId).toBe("taxCapacity");
    expect(auditResult.usableAmount.toString()).toBe(result.taxPool.totalReducibleTax.toString());
    expect(auditResult.calculatedBeforeTaxCapacityLimit.toString()).toBe(
      result.taxPool.totalReducibleTax.toString()
    );
    expect(auditResult.auditEntries.map((entry) => entry.ruleId)).toEqual(
      expect.arrayContaining(["municipalIncomeTax", "stateIncomeTax", "propertyFee"])
    );
    expect(auditResult.auditEntries.some((entry) => entry.ruleId === "publicServiceFee")).toBe(false);
    expect(auditResult.breakdown.publicServiceFeeExcluded.toString()).toBe(
      result.taxPool.publicServiceFee.toString()
    );
  });

  it("builds audit results for every rendered tax-pool component", () => {
    const result = calculateScenario(scenario, taxRules2026);

    (
      [
        ["municipalIncomeTax", "taxCapacity.municipalIncomeTax"],
        ["stateIncomeTax", "taxCapacity.stateIncomeTax"],
        ["propertyFee", "taxCapacity.propertyFee"],
        ["publicServiceFee", "taxCapacity.publicServiceFeeExcluded"]
      ] as const
    ).forEach(([component, labelKey]) => {
      const auditResult = buildTaxPoolComponentAuditResult(result, component);

      expect(auditResult.labelKey).toBe(labelKey);
      expect(auditResult.usableAmount.toString()).toBe(result.taxPool[component].toString());
      expect(auditResult.auditEntries.length).toBeGreaterThan(0);
      expect(auditResult.auditEntries.every((entry) => entry.ruleId === auditResult.ruleId)).toBe(
        true
      );
    });
  });
});
