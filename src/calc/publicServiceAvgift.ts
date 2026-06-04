import type Decimal from "decimal.js";
import type { RuleSet } from "../data/ruleTypes";
import { nonNegativeSek } from "./money";
import { getRuleAuditConstant, getRuleDecimal } from "./rules";
import type { AuditEntry } from "./types";

const ruleIds = [
  "publicServiceFee.rate",
  "publicServiceFee.maxPerPerson",
  "publicServiceFee.threshold"
];

export type PublicServiceFeeResult = {
  amount: Decimal;
  auditEntries: AuditEntry[];
};

export function publicServiceAvgift(
  beskattningsbarForvarvsinkomst: Decimal.Value,
  age: number,
  ruleSet: RuleSet
): PublicServiceFeeResult {
  const taxableIncome = nonNegativeSek(beskattningsbarForvarvsinkomst);
  const rate = getRuleDecimal(ruleSet, "publicServiceFee.rate");
  const maxFee = getRuleDecimal(ruleSet, "publicServiceFee.maxPerPerson");
  const threshold = getRuleDecimal(ruleSet, "publicServiceFee.threshold");
  const rawFee = taxableIncome.greaterThanOrEqualTo(threshold)
    ? maxFee
    : taxableIncome.times(rate);
  const amount = rawFee.lessThan(maxFee) ? rawFee : maxFee;

  return {
    amount,
    auditEntries: [
      {
        constants: ruleIds.map((ruleId) => getRuleAuditConstant(ruleSet, ruleId)),
        finalContribution: amount,
        inputs: {
          age: String(age),
          beskattningsbarForvarvsinkomst: taxableIncome.toString()
        },
        intermediateResult: rawFee,
        positionInReductionOrder: null,
        ruleId: "publicServiceFee",
        ruleVersion: ruleSet.version,
        step: "audit.publicServiceFee.computeOnePercentOrMax"
      }
    ]
  };
}

