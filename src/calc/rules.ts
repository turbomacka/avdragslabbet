import Decimal from "decimal.js";
import type { RuleSet, TaxRule } from "../data/ruleTypes";

export function getRule(ruleSet: RuleSet, ruleId: string): TaxRule {
  const rule = ruleSet.rules.find((candidate) => candidate.id === ruleId);

  if (!rule) {
    throw new Error(`Missing tax rule: ${ruleId}`);
  }

  return rule;
}

export function getRuleDecimal(ruleSet: RuleSet, ruleId: string) {
  return new Decimal(getRule(ruleSet, ruleId).value);
}

export function getRuleAuditConstant(ruleSet: RuleSet, ruleId: string) {
  const rule = getRule(ruleSet, ruleId);

  return {
    name: rule.id,
    retrievedAt: rule.source.retrievedAt,
    sourceUrl: rule.source.url,
    value: String(rule.value)
  };
}

export function getStrictestVerificationStatus(ruleSet: RuleSet, ruleIds: string[]) {
  const statuses = ruleIds.map((ruleId) => getRule(ruleSet, ruleId).verificationStatus);

  if (statuses.includes("unverified")) {
    return "unverified";
  }

  if (statuses.includes("simplified")) {
    return "simplified";
  }

  return "verified";
}
