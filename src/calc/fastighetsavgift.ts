import type Decimal from "decimal.js";
import type { RuleSet } from "../data/ruleTypes";
import { minSek, nonNegativeSek, zeroSek } from "./money";
import { getRuleAuditConstant, getRuleDecimal } from "./rules";
import type { AuditEntry, HousingType } from "./types";

const ruleIds = ["propertyFee.smallHouse.rate", "propertyFee.smallHouse.max"];

export type PropertyFeeResult = {
  amount: Decimal;
  auditEntries: AuditEntry[];
};

export function fastighetsavgift(
  housingType: HousingType,
  taxeringsvarde: Decimal.Value,
  ruleSet: RuleSet
): PropertyFeeResult {
  const assessedValue = nonNegativeSek(taxeringsvarde);

  if (housingType !== "house" || assessedValue.equals(0)) {
    return {
      amount: zeroSek(),
      auditEntries: [
        buildAuditEntry(ruleSet, housingType, assessedValue, zeroSek(), zeroSek())
      ]
    };
  }

  const rate = getRuleDecimal(ruleSet, "propertyFee.smallHouse.rate");
  const maxFee = getRuleDecimal(ruleSet, "propertyFee.smallHouse.max");
  const rawFee = assessedValue.times(rate);
  const amount = minSek(rawFee, maxFee);

  return {
    amount,
    auditEntries: [buildAuditEntry(ruleSet, housingType, assessedValue, rawFee, amount)]
  };
}

function buildAuditEntry(
  ruleSet: RuleSet,
  housingType: HousingType,
  assessedValue: Decimal,
  rawFee: Decimal,
  amount: Decimal
): AuditEntry {
  return {
    constants: ruleIds.map((ruleId) => getRuleAuditConstant(ruleSet, ruleId)),
    finalContribution: amount,
    inputs: {
      housingType,
      taxeringsvarde: assessedValue.toString()
    },
    intermediateResult: rawFee,
    positionInReductionOrder: null,
    ruleId: "propertyFee",
    ruleVersion: ruleSet.version,
    step: "audit.propertyFee.smallHouseRateAndCap"
  };
}
