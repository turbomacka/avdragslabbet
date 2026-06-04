import { describe, expect, it } from "vitest";
import { calculateScenario } from "../calc/calculateScenario";
import { taxRules2026 } from "./tax_rules_2026";
import {
  cloneScenarioForSlot,
  getMaxDeductionsMonthlyIncomeSek,
  scenarioPresets
} from "./scenarioPresets";

describe("scenarioPresets", () => {
  it("contains the core examples", () => {
    expect(scenarioPresets.map((preset) => preset.id)).toEqual([
      "median-swede",
      "unemployed-rental",
      "teacher-villa",
      "max-deductions"
    ]);
  });

  it("models unemployed rental as no work income and no owned-home deductions", () => {
    const preset = scenarioPresets.find((candidate) => candidate.id === "unemployed-rental");
    const result = calculateScenario(preset?.scenario ?? scenarioPresets[0].scenario, taxRules2026);

    expect(result.annualEmploymentIncome.toString()).toBe("0");
    expect(result.reductions.find((reduction) => reduction.ruleId === "rotRut")?.usableAmount.toString()).toBe("0");
    expect(result.reductions.find((reduction) => reduction.ruleId === "greenTech")?.usableAmount.toString()).toBe("0");
  });

  it("uses the lowest equal monthly income for the max deductions preset at 100 SEK precision", () => {
    const preset = scenarioPresets.find((candidate) => candidate.id === "max-deductions");
    const scenario = preset?.scenario ?? scenarioPresets[0].scenario;
    const monthlyIncome = getMaxDeductionsMonthlyIncomeSek();
    const result = calculateScenario(scenario, taxRules2026);

    expect(monthlyIncome).toBeGreaterThan(0);
    ["capitalDeficit", "rotRut", "greenTech", "investor"].forEach((ruleId) => {
      const reduction = result.reductions.find((candidate) => candidate.ruleId === ruleId);
      expect(reduction?.usableAmount.toString()).toBe(
        reduction?.calculatedBeforeTaxCapacityLimit.toString()
      );
    });

    const lowerResult = calculateScenario(
      {
        ...scenario,
        adultMonthlyIncomesSek: [monthlyIncome - 100, monthlyIncome - 100],
        monthlyEmploymentIncomeSek: monthlyIncome - 100
      },
      taxRules2026
    );

    expect(
      ["capitalDeficit", "rotRut", "greenTech", "investor"].some((ruleId) => {
        const reduction = lowerResult.reductions.find((candidate) => candidate.ruleId === ruleId);

        return reduction ? reduction.usableAmount.lessThan(reduction.calculatedBeforeTaxCapacityLimit) : false;
      })
    ).toBe(true);
  });

  it("clones presets before they are edited", () => {
    const clone = cloneScenarioForSlot(scenarioPresets[2].scenario, "custom", "preset.custom");
    clone.adultMonthlyIncomesSek?.splice(0, 1, 1);

    expect(clone.id).toBe("custom");
    expect(clone.labelKey).toBe("preset.custom");
    expect(scenarioPresets[2].scenario.adultMonthlyIncomesSek?.[0]).toBe(42100);
  });
});
