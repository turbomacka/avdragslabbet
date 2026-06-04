import type Decimal from "decimal.js";
import type { RuleSet } from "../data/ruleTypes";
import { maxSek, nonNegativeSek, zeroSek } from "./money";
import { getRuleAuditConstant, getRuleDecimal } from "./rules";
import type { AuditEntry } from "./types";

const ruleIds = ["stateIncomeTax.threshold", "stateIncomeTax.rate"];

export type StateIncomeTaxResult = {
  amount: Decimal;
  auditEntries: AuditEntry[];
};

export function statligInkomstskatt(
  beskattningsbarForvarvsinkomst: Decimal.Value,
  age: number,
  ruleSet: RuleSet
): StateIncomeTaxResult {
  const taxableIncome = nonNegativeSek(beskattningsbarForvarvsinkomst);
  const threshold = getRuleDecimal(ruleSet, "stateIncomeTax.threshold");
  const rate = getRuleDecimal(ruleSet, "stateIncomeTax.rate");
  const taxableAboveThreshold = maxSek(taxableIncome.minus(threshold), zeroSek());
  const amount = taxableAboveThreshold.times(rate);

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
        intermediateResult: taxableAboveThreshold,
        positionInReductionOrder: null,
        ruleId: "stateIncomeTax",
        ruleVersion: ruleSet.version,
        step: "audit.stateIncomeTax.amountAboveThreshold"
      }
    ]
  };
}

