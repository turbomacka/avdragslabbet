import { calculateScenario, type ScenarioInput } from "../calc/calculateScenario";
import { taxRules2026 } from "./tax_rules_2026";

export type ScenarioPreset = {
  id: string;
  labelKey: string;
  descriptionKey: string;
  scenario: ScenarioInput;
};

const maxDeductionSupportRuleIds = ["capitalDeficit", "rotRut", "greenTech", "investor"] as const;

const medianSwede = {
  adults: 1,
  adultMonthlyIncomesSek: [35700],
  age: 35,
  annualCapitalIncomeSek: 0,
  availableInvestableCapitalSek: 0,
  batteryCostSek: 0,
  chargingPointCostSek: 0,
  existingSolar: false,
  housingType: "rental",
  id: "median-swede",
  labelKey: "preset.medianSwede",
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

const unemployedRental = {
  ...medianSwede,
  adultMonthlyIncomesSek: [0],
  id: "unemployed-rental",
  labelKey: "preset.unemployedRental"
} satisfies ScenarioInput;

const teacherVilla = {
  adults: 2,
  adultMonthlyIncomesSek: [42100, 42100],
  age: 35,
  annualCapitalIncomeSek: 0,
  availableInvestableCapitalSek: 0,
  batteryCostSek: 0,
  chargingPointCostSek: 0,
  existingSolar: false,
  housingType: "house",
  id: "teacher-villa",
  labelKey: "preset.teacherVilla",
  mortgageAmountSek: 3000000,
  mortgageInterestRate: "0.04",
  municipalityId: "goteborg",
  otherCapitalExpensesSek: 0,
  propertyAssessmentValueSek: 2000000,
  qualifiedInvestmentSek: 0,
  rotLabourCostSek: 80000,
  rutLabourCostSek: 20000,
  solarCostSek: 120000
} satisfies ScenarioInput;

const maxDeductionsTemplate = {
  adults: 2,
  adultMonthlyIncomesSek: [0, 0],
  age: 35,
  annualCapitalIncomeSek: 0,
  availableInvestableCapitalSek: 2600000,
  batteryCostSek: 0,
  chargingPointCostSek: 0,
  existingSolar: false,
  housingType: "house",
  id: "max-deductions",
  labelKey: "preset.maxDeductions",
  mortgageAmountSek: 5000000,
  mortgageInterestRate: "0.04",
  municipalityId: "stockholm",
  otherCapitalExpensesSek: 0,
  propertyAssessmentValueSek: 2000000,
  qualifiedInvestmentSek: 2600000,
  rotLabourCostSek: 400000,
  rutLabourCostSek: 300000,
  solarCostSek: 700000
} satisfies ScenarioInput;

const maxDeductionsScenario = buildMaxDeductionsScenario();

export const scenarioPresets = [
  {
    descriptionKey: "preset.medianSwede.description",
    id: "median-swede",
    labelKey: "preset.medianSwede",
    scenario: medianSwede
  },
  {
    descriptionKey: "preset.unemployedRental.description",
    id: "unemployed-rental",
    labelKey: "preset.unemployedRental",
    scenario: unemployedRental
  },
  {
    descriptionKey: "preset.teacherVilla.description",
    id: "teacher-villa",
    labelKey: "preset.teacherVilla",
    scenario: teacherVilla
  },
  {
    descriptionKey: "preset.maxDeductions.description",
    id: "max-deductions",
    labelKey: "preset.maxDeductions",
    scenario: maxDeductionsScenario
  }
] as const satisfies readonly ScenarioPreset[];

export const customScenarioStart = {
  ...medianSwede,
  id: "custom",
  labelKey: "preset.custom"
} satisfies ScenarioInput;

export function cloneScenarioForSlot(scenario: ScenarioInput, id: string, labelKey = scenario.labelKey) {
  const clone = {
    ...scenario,
    id,
    labelKey
  } satisfies ScenarioInput;

  if (scenario.adultMonthlyIncomesSek) {
    clone.adultMonthlyIncomesSek = [...scenario.adultMonthlyIncomesSek];
  }

  if (scenario.adultIskKfCapitalSek) {
    clone.adultIskKfCapitalSek = [...scenario.adultIskKfCapitalSek];
  }

  return clone;
}

export function getMaxDeductionsMonthlyIncomeSek() {
  return maxDeductionsScenario.adultMonthlyIncomesSek?.[0] ?? 0;
}

function buildMaxDeductionsScenario() {
  const monthlyIncome = findLowestEqualMonthlyIncome(maxDeductionsTemplate);

  return {
    ...maxDeductionsTemplate,
    adultMonthlyIncomesSek: [monthlyIncome, monthlyIncome],
    monthlyEmploymentIncomeSek: monthlyIncome
  } satisfies ScenarioInput;
}

function findLowestEqualMonthlyIncome(template: ScenarioInput) {
  const step = 100;
  let high = 10000;

  while (!controlledSupportsFullyUsable(withEqualIncome(template, high))) {
    high += 10000;

    if (high > 500000) {
      throw new Error("Could not find tax capacity for max deductions preset");
    }
  }

  let low = 0;
  while (low < high) {
    const mid = Math.floor((low + high) / (2 * step)) * step;

    if (mid <= low) {
      break;
    }

    if (controlledSupportsFullyUsable(withEqualIncome(template, mid))) {
      high = mid;
    } else {
      low = mid;
    }
  }

  while (high - step >= 0 && controlledSupportsFullyUsable(withEqualIncome(template, high - step))) {
    high -= step;
  }

  return high;
}

function withEqualIncome(template: ScenarioInput, monthlyIncome: number) {
  return {
    ...template,
    adultMonthlyIncomesSek: Array.from({ length: template.adults }, () => monthlyIncome),
    monthlyEmploymentIncomeSek: monthlyIncome
  } satisfies ScenarioInput;
}

function controlledSupportsFullyUsable(scenario: ScenarioInput) {
  const result = calculateScenario(scenario, taxRules2026);

  return maxDeductionSupportRuleIds.every((ruleId) => {
    const reduction = result.reductions.find((candidate) => candidate.ruleId === ruleId);

    return (
      reduction !== undefined &&
      reduction.calculatedBeforeTaxCapacityLimit.greaterThan(0) &&
      reduction.usableAmount.equals(reduction.calculatedBeforeTaxCapacityLimit)
    );
  });
}
