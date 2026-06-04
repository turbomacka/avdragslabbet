import type Decimal from "decimal.js";
import type { RuleSet } from "../data/ruleTypes";
import { nonNegativeSek, zeroSek } from "./money";
import {
  getRuleAuditConstant,
  getRuleDecimal,
  getStrictestVerificationStatus
} from "./rules";
import type { AuditEntry, ReductionResult } from "./types";

const ruleIds = ["regionalTaxReduction.maxPerPerson"];

export type RegionalTaxReductionBreakdown = {
  adults: string;
  municipalityEligible: boolean;
  municipalIncomeTax: Decimal;
};

export function regionalSkattereduktion(
  municipalityEligible: boolean,
  adults: number,
  municipalIncomeTax: Decimal.Value,
  ruleSet: RuleSet
): ReductionResult<RegionalTaxReductionBreakdown> {
  const adultCount = validateAdults(adults);
  const municipalTax = nonNegativeSek(municipalIncomeTax);
  const maxPerPerson = getRuleDecimal(ruleSet, "regionalTaxReduction.maxPerPerson");
  const calculated =
    municipalityEligible && municipalTax.greaterThan(0) ? maxPerPerson.times(adultCount) : zeroSek();
  const locked = calculated.equals(0);

  const baseResult = {
    assumptions: ["assumption.regionalTaxReduction.novemberResidence"],
    auditEntries: buildAuditEntries(ruleSet, {
      adultCount,
      calculated,
      municipalTax,
      municipalityEligible
    }),
    breakdown: {
      adults: String(adultCount),
      municipalIncomeTax: municipalTax,
      municipalityEligible
    },
    calculatedBeforeTaxCapacityLimit: calculated,
    labelKey: "support.regionalTaxReduction.label",
    locked,
    requiredInputAmount: municipalTax,
    ruleId: "regionalTaxReduction",
    simplified: false,
    theoreticalMax: maxPerPerson.times(adultCount),
    unusedAmount: zeroSek(),
    usableAmount: calculated,
    verificationStatus: getStrictestVerificationStatus(ruleSet, ruleIds),
    warnings: ["warning.regionalTaxReduction.municipalTaxPoolOnly"]
  } satisfies ReductionResult<RegionalTaxReductionBreakdown>;

  if (locked) {
    return {
      ...baseResult,
      lockedReasonKey: municipalityEligible
        ? "regionalSkattereduktion.locked.noMunicipalTax"
        : "regionalSkattereduktion.locked.notEligibleMunicipality",
      unlockHintKey: municipalityEligible
        ? "regionalSkattereduktion.unlock.municipalTax"
        : "regionalSkattereduktion.unlock.eligibleMunicipality"
    };
  }

  return baseResult;
}

function validateAdults(adults: number) {
  if (!Number.isInteger(adults) || adults < 1) {
    throw new Error("adults must be a positive integer");
  }

  return adults;
}

function buildAuditEntries(
  ruleSet: RuleSet,
  input: {
    adultCount: number;
    municipalityEligible: boolean;
    municipalTax: Decimal;
    calculated: Decimal;
  }
): AuditEntry[] {
  return [
    {
      constants: ruleIds.map((ruleId) => getRuleAuditConstant(ruleSet, ruleId)),
      finalContribution: input.calculated,
      inputs: {
        adults: String(input.adultCount),
        municipalIncomeTax: input.municipalTax.toString(),
        municipalityEligible: String(input.municipalityEligible)
      },
      intermediateResult: input.calculated,
      positionInReductionOrder: 6,
      ruleId: "regionalTaxReduction",
      ruleVersion: ruleSet.version,
      step: "audit.regionalTaxReduction.computeEligibilityAndPerPersonMax"
    }
  ];
}
