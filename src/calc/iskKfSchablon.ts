import type Decimal from "decimal.js";
import type { RuleSet } from "../data/ruleTypes";
import { getRuleAuditConstant, getRuleDecimal, getStrictestVerificationStatus } from "./rules";
import { maxSek, nonNegativeSek, zeroSek } from "./money";

export const iskKfRuleIds = [
  "iskKf.taxFreeCapitalBase.perPerson",
  "iskKf.schablonintaktRate",
  "iskKf.capitalTaxRate"
] as const;

export type IskKfSchablonResult = {
  capital: Decimal;
  taxFreeCapitalBase: Decimal;
  taxableCapitalBase: Decimal;
  schablonintakt: Decimal;
  tax: Decimal;
  verificationStatus: ReturnType<typeof getStrictestVerificationStatus>;
};

export function iskKfSchablon(
  householdCapital: Decimal.Value,
  adults: number,
  ruleSet: RuleSet
): IskKfSchablonResult {
  const validatedAdults = validateAdults(adults);
  const capital = nonNegativeSek(householdCapital);
  const taxFreeCapitalBase = getRuleDecimal(
    ruleSet,
    "iskKf.taxFreeCapitalBase.perPerson"
  ).times(validatedAdults);
  const schablonintaktRate = getRuleDecimal(ruleSet, "iskKf.schablonintaktRate");
  const capitalTaxRate = getRuleDecimal(ruleSet, "iskKf.capitalTaxRate");
  const taxableCapitalBase = maxSek(capital.minus(taxFreeCapitalBase), zeroSek());
  const schablonintakt = taxableCapitalBase.times(schablonintaktRate);

  return {
    capital,
    schablonintakt,
    tax: schablonintakt.times(capitalTaxRate),
    taxableCapitalBase,
    taxFreeCapitalBase,
    verificationStatus: getStrictestVerificationStatus(ruleSet, [...iskKfRuleIds])
  };
}

export function getIskKfAuditConstants(ruleSet: RuleSet) {
  return iskKfRuleIds.map((ruleId) => getRuleAuditConstant(ruleSet, ruleId));
}

export function annualCapitalIncomeFromIskKf(
  householdCapital: Decimal.Value,
  adults: number,
  ruleSet: RuleSet
) {
  return iskKfSchablon(householdCapital, adults, ruleSet).schablonintakt;
}

function validateAdults(adults: number) {
  if (!Number.isInteger(adults) || adults < 1) {
    throw new Error("adults must be a positive integer");
  }

  return adults;
}
