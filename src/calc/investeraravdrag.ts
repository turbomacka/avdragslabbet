import type Decimal from "decimal.js";
import type { RuleSet } from "../data/ruleTypes";
import { nonNegativeSek, splitEqually, sumSek, zeroSek } from "./money";
import {
  getRuleAuditConstant,
  getRuleDecimal,
  getStrictestVerificationStatus
} from "./rules";
import type { AuditEntry, ReductionResult } from "./types";

const ruleIds = [
  "investor.maxInvestment.perPerson",
  "investor.deductionBaseRate",
  "investor.taxEffectRate"
];

export type InvestorContext = {
  adults: number;
  availableInvestableCapital?: Decimal.Value;
  investmentSplits?: Decimal.Value[];
};

export type InvestorBreakdown = {
  deductionBase: Decimal;
  cappedInvestment: Decimal;
  taxEffectRate: Decimal;
};

export function investeraravdrag(
  qualifiedInvestment: Decimal.Value,
  ruleSet: RuleSet,
  context: InvestorContext
): ReductionResult<InvestorBreakdown> {
  const adults = validateAdults(context.adults);
  const investment = nonNegativeSek(qualifiedInvestment);
  const maxInvestmentPerPerson = getRuleDecimal(ruleSet, "investor.maxInvestment.perPerson");
  const baseRate = getRuleDecimal(ruleSet, "investor.deductionBaseRate");
  const taxEffectRate = getRuleDecimal(ruleSet, "investor.taxEffectRate");
  const investmentShares = getInvestmentShares(investment, adults, context.investmentSplits);

  const perPerson = investmentShares.map((share) => {
    const cappedInvestment = decimalMin(share, maxInvestmentPerPerson);
    const deductionBase = cappedInvestment.times(baseRate);
    const reduction = deductionBase.times(taxEffectRate);

    return {
      cappedInvestment,
      deductionBase,
      reduction
    };
  });

  const cappedInvestment = sumSek(perPerson.map((entry) => entry.cappedInvestment));
  const deductionBase = sumSek(perPerson.map((entry) => entry.deductionBase));
  const calculated = sumSek(perPerson.map((entry) => entry.reduction));
  const theoreticalMax = maxInvestmentPerPerson.times(baseRate).times(taxEffectRate).times(adults);
  const availableCapital = context.availableInvestableCapital;
  const locked =
    availableCapital !== undefined &&
    nonNegativeSek(availableCapital).equals(0) &&
    investment.equals(0);
  const auditEntries = buildAuditEntries(ruleSet, {
    adults,
    calculated,
    cappedInvestment,
    deductionBase,
    investment
  });

  const baseResult = {
    assumptions: ["assumption.investor.qualifiedInvestment"],
    auditEntries,
    breakdown: {
      cappedInvestment,
      deductionBase,
      taxEffectRate
    },
    calculatedBeforeTaxCapacityLimit: calculated,
    labelKey: "support.investor.label",
    locked,
    requiredInputAmount: investment,
    ruleId: "investor",
    simplified: false,
    theoreticalMax,
    unusedAmount: zeroSek(),
    usableAmount: calculated,
    verificationStatus: getStrictestVerificationStatus(ruleSet, ruleIds),
    warnings: ["investerar.warning.aterforing.notModelled", "warning.investor.viaCapitalDeficit"]
  } satisfies ReductionResult<InvestorBreakdown>;

  if (locked) {
    return {
      ...baseResult,
      lockedReasonKey: "investerar.locked.noCapital",
      unlockHintKey: "investerar.unlock.addQualifiedInvestment"
    };
  }

  return baseResult;
}

function getInvestmentShares(
  investment: Decimal,
  adults: number,
  investmentSplits: Decimal.Value[] | undefined
) {
  if (!investmentSplits) {
    return splitEqually(investment, adults);
  }

  if (investmentSplits.length !== adults) {
    throw new Error("investmentSplits length must equal adults");
  }

  return investmentSplits.map((value) => nonNegativeSek(value));
}

function decimalMin(first: Decimal, second: Decimal) {
  return first.lessThan(second) ? first : second;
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
    adults: number;
    investment: Decimal;
    cappedInvestment: Decimal;
    deductionBase: Decimal;
    calculated: Decimal;
  }
): AuditEntry[] {
  return [
    {
      constants: ruleIds.map((ruleId) => getRuleAuditConstant(ruleSet, ruleId)),
      finalContribution: input.calculated,
      inputs: {
        adults: String(input.adults),
        qualifiedInvestment: input.investment.toString()
      },
      intermediateResult: input.deductionBase,
      positionInReductionOrder: 7,
      ruleId: "investor",
      ruleVersion: ruleSet.version,
      step: "audit.investor.computeBaseAndTaxEffect"
    }
  ];
}
