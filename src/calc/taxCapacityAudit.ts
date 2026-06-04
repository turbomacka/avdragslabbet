import type { CalculationResult } from "./calculateScenario";
import type { ReductionResult } from "./types";
import { zeroSek } from "./money";

const taxCapacityRuleIds = new Set(["municipalIncomeTax", "stateIncomeTax", "propertyFee"]);

export type TaxPoolComponent =
  | "municipalIncomeTax"
  | "propertyFee"
  | "publicServiceFee"
  | "stateIncomeTax";

const taxPoolComponents = {
  municipalIncomeTax: {
    labelKey: "taxCapacity.municipalIncomeTax",
    ruleId: "municipalIncomeTax"
  },
  propertyFee: {
    labelKey: "taxCapacity.propertyFee",
    ruleId: "propertyFee"
  },
  publicServiceFee: {
    labelKey: "taxCapacity.publicServiceFeeExcluded",
    ruleId: "publicServiceFee"
  },
  stateIncomeTax: {
    labelKey: "taxCapacity.stateIncomeTax",
    ruleId: "stateIncomeTax"
  }
} satisfies Record<TaxPoolComponent, { labelKey: string; ruleId: string }>;

export function buildTaxCapacityAuditResult(result: CalculationResult): ReductionResult {
  const warnings = result.totalUnusedReduction.greaterThan(0)
    ? ["warning.reductionOrder.insufficientTaxCapacity"]
    : [];

  return {
    assumptions: [],
    auditEntries: result.auditEntries.filter((entry) => taxCapacityRuleIds.has(entry.ruleId)),
    breakdown: {
      incomeTax: result.taxPool.incomeTax,
      municipalIncomeTax: result.taxPool.municipalIncomeTax,
      propertyFee: result.taxPool.propertyFee,
      publicServiceFeeExcluded: result.taxPool.publicServiceFee,
      stateIncomeTax: result.taxPool.stateIncomeTax
    },
    calculatedBeforeTaxCapacityLimit: result.taxPool.totalReducibleTax,
    labelKey: "taxCapacity.label",
    locked: false,
    requiredInputAmount: result.taxableEarnedIncome,
    ruleId: "taxCapacity",
    simplified: false,
    theoreticalMax: result.taxPool.totalReducibleTax,
    unusedAmount: zeroSek(),
    usableAmount: result.taxPool.totalReducibleTax,
    verificationStatus: result.municipality.verificationStatus,
    warnings
  };
}

export function buildTaxPoolComponentAuditResult(
  result: CalculationResult,
  component: TaxPoolComponent
): ReductionResult {
  const config = taxPoolComponents[component];
  const amount = result.taxPool[component];

  return {
    assumptions: [],
    auditEntries: result.auditEntries.filter((entry) => entry.ruleId === config.ruleId),
    breakdown: {},
    calculatedBeforeTaxCapacityLimit: amount,
    labelKey: config.labelKey,
    locked: false,
    requiredInputAmount: result.taxableEarnedIncome,
    ruleId: config.ruleId,
    simplified: false,
    theoreticalMax: amount,
    unusedAmount: zeroSek(),
    usableAmount: amount,
    verificationStatus: result.municipality.verificationStatus,
    warnings: []
  };
}
