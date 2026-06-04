import type Decimal from "decimal.js";
import type { RuleSet } from "../data/ruleTypes";
import { floorSekToKrona, maxSek, nonNegativeSek, zeroSek } from "./money";
import {
  getRuleAuditConstant,
  getRuleDecimal,
  getStrictestVerificationStatus
} from "./rules";
import type { AuditEntry, ReductionResult } from "./types";

const ruleIds = [
  "earnedIncomeReduction.threshold.low",
  "earnedIncomeReduction.threshold.full",
  "earnedIncomeReduction.rate",
  "earnedIncomeReduction.max"
];

export type EarnedIncomeReductionBreakdown = {
  taxableEarnedIncome: Decimal;
  reductionBase: Decimal;
};

export function forvarvsinkomstAvdrag(
  beskattningsbarForvarvsinkomst: Decimal.Value,
  ruleSet: RuleSet
): ReductionResult<EarnedIncomeReductionBreakdown> {
  const taxableIncome = nonNegativeSek(beskattningsbarForvarvsinkomst);
  const lowThreshold = getRuleDecimal(ruleSet, "earnedIncomeReduction.threshold.low");
  const fullThreshold = getRuleDecimal(ruleSet, "earnedIncomeReduction.threshold.full");
  const rate = getRuleDecimal(ruleSet, "earnedIncomeReduction.rate");
  const maxReduction = getRuleDecimal(ruleSet, "earnedIncomeReduction.max");
  const reductionBase = maxSek(taxableIncome.minus(lowThreshold), zeroSek());
  const calculated = taxableIncome.greaterThan(fullThreshold)
    ? maxReduction
    : floorSekToKrona(reductionBase.times(rate));
  const locked = calculated.equals(0);

  const baseResult = {
    assumptions: ["assumption.earnedIncomeReduction.taxableEarnedIncomeOnly"],
    auditEntries: buildAuditEntries(ruleSet, {
      calculated,
      reductionBase,
      taxableIncome
    }),
    breakdown: {
      reductionBase,
      taxableEarnedIncome: taxableIncome
    },
    calculatedBeforeTaxCapacityLimit: calculated,
    labelKey: "support.earnedIncomeReduction.label",
    locked,
    requiredInputAmount: taxableIncome,
    ruleId: "earnedIncomeReduction",
    simplified: false,
    theoreticalMax: maxReduction,
    unusedAmount: zeroSek(),
    usableAmount: calculated,
    verificationStatus: getStrictestVerificationStatus(ruleSet, ruleIds),
    warnings: ["warning.earnedIncomeReduction.municipalTaxPoolOnly"]
  } satisfies ReductionResult<EarnedIncomeReductionBreakdown>;

  if (locked) {
    return {
      ...baseResult,
      lockedReasonKey: "forvarvsinkomstAvdrag.locked.lowTaxableIncome",
      unlockHintKey: "forvarvsinkomstAvdrag.unlock.higherTaxableIncome"
    };
  }

  return baseResult;
}

function buildAuditEntries(
  ruleSet: RuleSet,
  input: {
    taxableIncome: Decimal;
    reductionBase: Decimal;
    calculated: Decimal;
  }
): AuditEntry[] {
  return [
    {
      constants: ruleIds.map((ruleId) => getRuleAuditConstant(ruleSet, ruleId)),
      finalContribution: input.calculated,
      inputs: {
        beskattningsbarForvarvsinkomst: input.taxableIncome.toString(),
        reductionBase: input.reductionBase.toString()
      },
      intermediateResult: input.reductionBase,
      positionInReductionOrder: 5,
      ruleId: "earnedIncomeReduction",
      ruleVersion: ruleSet.version,
      step: "audit.earnedIncomeReduction.computeThresholdRateAndMax"
    }
  ];
}
