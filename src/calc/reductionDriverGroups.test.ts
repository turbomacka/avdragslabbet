import { describe, expect, it } from "vitest";
import { calculateScenario } from "./calculateScenario";
import { buildReductionDriverGroups } from "./reductionDriverGroups";
import { customScenarioStart, scenarioPresets } from "../data/scenarioPresets";
import { taxRules2026 } from "../data/tax_rules_2026";

describe("buildReductionDriverGroups", () => {
  it("groups income-related reductions into one public-facing driver", () => {
    const result = calculateScenario(customScenarioStart, taxRules2026);
    const groups = buildReductionDriverGroups(result);
    const incomeGroup = groups.find((group) => group.ruleId === "driver.workIncome");

    expect(incomeGroup?.labelKey).toBe("drivers.group.workIncome");
    expect(incomeGroup?.descriptionKey).toBe("drivers.group.workIncome.description");
    expect(Object.keys(incomeGroup?.breakdown ?? {})).toEqual(
      expect.arrayContaining([
        "earnedIncomeReduction",
        "generalPensionFeeReduction",
        "jobTaxCredit"
      ])
    );
    expect(incomeGroup?.usableAmount.greaterThan(0)).toBe(true);
    expect(incomeGroup?.auditEntries[0]?.ruleId).toBe("driver.workIncome");
  });

  it("groups home-related deductions for the teacher villa example", () => {
    const teacherPreset = scenarioPresets.find((preset) => preset.id === "teacher-villa");
    const result = calculateScenario(teacherPreset?.scenario ?? customScenarioStart, taxRules2026);
    const groups = buildReductionDriverGroups(result);
    const housingGroup = groups.find((group) => group.ruleId === "driver.housing");

    expect(housingGroup?.labelKey).toBe("drivers.group.housing");
    expect(Object.keys(housingGroup?.breakdown ?? {})).toEqual(
      expect.arrayContaining(["capitalDeficit", "rotRut"])
    );
    expect(housingGroup?.usableAmount.greaterThan(0)).toBe(true);
  });
});
