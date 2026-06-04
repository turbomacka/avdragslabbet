import type Decimal from "decimal.js";
import type { VerificationStatus } from "../data/ruleTypes";
import type { CalculationResult } from "./calculateScenario";
import type { AuditEntry, ReductionResult } from "./types";

export function buildReductionSummaryAuditResult(
  result: CalculationResult
): ReductionResult<Record<string, Decimal>> {
  const breakdown: Record<string, Decimal> = {};

  for (const reduction of result.reductions) {
    breakdown[reduction.ruleId] = reduction.usableAmount;
  }

  return {
    assumptions: unique(result.reductions.flatMap((reduction) => reduction.assumptions)),
    auditEntries: [
      buildSummaryAuditEntry(result),
      ...result.reductions.flatMap((reduction) => reduction.auditEntries)
    ],
    breakdown,
    calculatedBeforeTaxCapacityLimit: result.totalGeneratedReduction,
    descriptionKey: "summary.auditExplanation",
    labelKey: "summary.reductionsTitle",
    locked: false,
    requiredInputAmount: result.taxPool.totalReducibleTax,
    ruleId: "allReductions",
    simplified: result.reductions.some((reduction) => reduction.simplified),
    theoreticalMax: result.totalGeneratedReduction,
    unusedAmount: result.totalUnusedReduction,
    usableAmount: result.totalUsableReduction,
    verificationStatus: strictestVerificationStatus(
      result.reductions.map((reduction) => reduction.verificationStatus)
    ),
    warnings: unique([
      ...result.warnings,
      ...result.reductions.flatMap((reduction) => reduction.warnings)
    ])
  };
}

function buildSummaryAuditEntry(result: CalculationResult): AuditEntry {
  return {
    constants: [],
    finalContribution: result.totalUsableReduction,
    inputs: {
      reductionCount: String(result.reductions.length),
      scenarioId: result.scenario.id,
      taxCapacity: result.taxPool.totalReducibleTax.toString(),
      totalGeneratedReduction: result.totalGeneratedReduction.toString(),
      totalUnusedReduction: result.totalUnusedReduction.toString()
    },
    intermediateResult: result.totalGeneratedReduction,
    positionInReductionOrder: null,
    ruleId: "allReductions",
    ruleVersion: "derived-from-reduction-results",
    step: "summary.allReductions.usableAfterTaxCapacity"
  };
}

function strictestVerificationStatus(statuses: VerificationStatus[]): VerificationStatus {
  if (statuses.includes("unverified")) {
    return "unverified";
  }

  if (statuses.includes("simplified")) {
    return "simplified";
  }

  return "verified";
}

function unique(values: string[]) {
  return [...new Set(values)];
}
