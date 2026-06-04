import type Decimal from "decimal.js";
import type { RuleSet } from "../data/ruleTypes";
import {
  minSek,
  nonNegativeSek,
  roundSekToNearestIncrementHalfDown,
  zeroSek
} from "./money";
import {
  getRuleAuditConstant,
  getRuleDecimal,
  getStrictestVerificationStatus
} from "./rules";
import type { AuditEntry, ReductionResult } from "./types";

const ruleIds = [
  "generalPensionFee.rate",
  "generalPensionFee.ceiling",
  "generalPensionFee.lowerIncomeThreshold",
  "generalPensionFee.assessmentCeiling",
  "generalPensionFee.roundingIncrement",
  "generalPensionFee.reductionRate"
];

export type GeneralPensionFeeResult = {
  fee: Decimal;
  reduction: ReductionResult<{ fee: Decimal }>;
};

export function allmanPensionsavgift(
  arbetsinkomst: Decimal.Value,
  ruleSet: RuleSet
): GeneralPensionFeeResult {
  const income = nonNegativeSek(arbetsinkomst);
  const rate = getRuleDecimal(ruleSet, "generalPensionFee.rate");
  const maxFee = getRuleDecimal(ruleSet, "generalPensionFee.ceiling");
  const lowerIncomeThreshold = getRuleDecimal(ruleSet, "generalPensionFee.lowerIncomeThreshold");
  const assessmentCeiling = getRuleDecimal(ruleSet, "generalPensionFee.assessmentCeiling");
  const roundingIncrement = getRuleDecimal(ruleSet, "generalPensionFee.roundingIncrement");
  const reductionRate = getRuleDecimal(ruleSet, "generalPensionFee.reductionRate");
  const feeBase = income.lessThan(lowerIncomeThreshold) ? zeroSek() : minSek(income, assessmentCeiling);
  const rawFee = feeBase.times(rate);
  const roundedFee = roundSekToNearestIncrementHalfDown(rawFee, roundingIncrement);
  const fee = roundedFee.lessThan(maxFee) ? roundedFee : maxFee;
  const reductionAmount = fee.times(reductionRate);
  const auditEntries = buildAuditEntries(ruleSet, income, feeBase, rawFee, fee, reductionAmount);

  return {
    fee,
    reduction: {
      assumptions: ["assumption.generalPensionFee.employmentIncomeOnly"],
      auditEntries,
      breakdown: { fee },
      calculatedBeforeTaxCapacityLimit: reductionAmount,
      labelKey: "support.generalPensionFeeReduction.label",
      locked: false,
      requiredInputAmount: income,
      ruleId: "generalPensionFeeReduction",
      simplified: false,
      theoreticalMax: maxFee,
      unusedAmount: zeroSek(),
      usableAmount: reductionAmount,
      verificationStatus: getStrictestVerificationStatus(ruleSet, ruleIds),
      warnings: ["warning.generalPensionFee.taxCapacityAppliedLater"]
    }
  };
}

function buildAuditEntries(
  ruleSet: RuleSet,
  income: Decimal,
  feeBase: Decimal,
  rawFee: Decimal,
  fee: Decimal,
  reductionAmount: Decimal
): AuditEntry[] {
  return [
    {
      constants: ruleIds.map((ruleId) => getRuleAuditConstant(ruleSet, ruleId)),
      finalContribution: reductionAmount,
      inputs: {
        arbetsinkomst: income.toString(),
        feeBase: feeBase.toString()
      },
      intermediateResult: rawFee,
      positionInReductionOrder: 2,
      ruleId: "generalPensionFeeReduction",
      ruleVersion: ruleSet.version,
      step: "audit.generalPensionFee.computeFeeAndReduction"
    }
  ];
}
