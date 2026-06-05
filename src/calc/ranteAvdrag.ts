import type Decimal from "decimal.js";
import type { RuleSet } from "../data/ruleTypes";
import { maxSek, nonNegativeSek, splitEqually, sumSek, toSekDecimal, zeroSek } from "./money";
import {
  getRuleAuditConstant,
  getRuleDecimal,
  getStrictestVerificationStatus
} from "./rules";
import {
  getIskKfAuditConstants,
  iskKfSchablon
} from "./iskKfSchablon";
import type { AuditConstant, AuditEntry, ReductionResult } from "./types";

const ruleIds = [
  "capitalDeficit.breakpoint.perPerson",
  "capitalDeficit.rate.upToBreakpoint",
  "capitalDeficit.rate.aboveBreakpoint"
];

export type CapitalDeficitResult = {
  deficit: Decimal;
  capitalBalance: Decimal;
};

export type InterestHouseholdInput = {
  mortgageAmount: Decimal.Value;
  interestRate: Decimal.Value;
  otherCapitalExpenses?: Decimal.Value;
  annualCapitalIncome?: Decimal.Value;
  iskKfCapital?: Decimal.Value;
  adultIskKfCapital?: Decimal.Value[];
};

export type InterestBreakdown = {
  deficit: Decimal;
  lowerTierReduction: Decimal;
  upperTierReduction: Decimal;
  annualCapitalIncome: Decimal;
  iskKfCapital: Decimal;
  iskKfSchablonintakt: Decimal;
  iskKfTax: Decimal;
};

type InterestAuditContext = {
  annualCapitalIncome?: Decimal;
  auditConstants?: AuditConstant[];
  iskKfCapital?: Decimal;
  iskKfSchablonintakt?: Decimal;
  iskKfTax?: Decimal;
  mortgageInterest?: Decimal;
  otherCapitalExpenses?: Decimal;
};

export function kapitalUnderskott(
  mortgageInterest: Decimal.Value,
  otherCapitalExpenses: Decimal.Value,
  capitalIncome: Decimal.Value
): CapitalDeficitResult {
  const capitalExpenses = nonNegativeSek(mortgageInterest).plus(nonNegativeSek(otherCapitalExpenses));
  const income = nonNegativeSek(capitalIncome);
  const capitalBalance = capitalExpenses.minus(income);

  return {
    capitalBalance,
    deficit: maxSek(capitalBalance, zeroSek())
  };
}

export function ranteAvdrag(
  personalCapitalDeficit: Decimal.Value,
  ruleSet: RuleSet,
  auditContext: InterestAuditContext = {}
): ReductionResult<InterestBreakdown> {
  const deficit = nonNegativeSek(personalCapitalDeficit);
  const breakpoint = getRuleDecimal(ruleSet, "capitalDeficit.breakpoint.perPerson");
  const lowerRate = getRuleDecimal(ruleSet, "capitalDeficit.rate.upToBreakpoint");
  const upperRate = getRuleDecimal(ruleSet, "capitalDeficit.rate.aboveBreakpoint");
  const lowerTierBase = decimalMin(deficit, breakpoint);
  const upperTierBase = maxSek(deficit.minus(breakpoint), zeroSek());
  const lowerTierReduction = lowerTierBase.times(lowerRate);
  const upperTierReduction = upperTierBase.times(upperRate);
  const calculated = lowerTierReduction.plus(upperTierReduction);

  return {
    assumptions: ["assumption.interest.netCapitalDeficit"],
    auditEntries: buildAuditEntries(ruleSet, {
      annualCapitalIncome: auditContext.annualCapitalIncome ?? zeroSek(),
      auditConstants: auditContext.auditConstants ?? [],
      calculated,
      deficit,
      iskKfCapital: auditContext.iskKfCapital ?? zeroSek(),
      iskKfSchablonintakt: auditContext.iskKfSchablonintakt ?? zeroSek(),
      iskKfTax: auditContext.iskKfTax ?? zeroSek(),
      lowerTierReduction,
      mortgageInterest: auditContext.mortgageInterest ?? zeroSek(),
      otherCapitalExpenses: auditContext.otherCapitalExpenses ?? zeroSek(),
      upperTierReduction
    }),
    breakdown: {
      annualCapitalIncome: auditContext.annualCapitalIncome ?? zeroSek(),
      deficit,
      iskKfCapital: auditContext.iskKfCapital ?? zeroSek(),
      iskKfSchablonintakt: auditContext.iskKfSchablonintakt ?? zeroSek(),
      iskKfTax: auditContext.iskKfTax ?? zeroSek(),
      lowerTierReduction,
      upperTierReduction
    },
    calculatedBeforeTaxCapacityLimit: calculated,
    labelKey: "support.interest.label",
    locked: false,
    requiredInputAmount: deficit,
    ruleId: "capitalDeficit",
    simplified: false,
    theoreticalMax: calculated,
    unusedAmount: zeroSek(),
    usableAmount: calculated,
    verificationStatus: getStrictestVerificationStatus(ruleSet, ruleIds),
    warnings: ["warning.interest.taxCapacityAppliedLater"]
  };
}

export function ranteAvdragForHousehold(
  input: InterestHouseholdInput,
  ruleSet: RuleSet,
  adults: number
): ReductionResult<InterestBreakdown> {
  const validatedAdults = validateAdults(adults);
  const mortgageAmount = nonNegativeSek(input.mortgageAmount);
  const interestRate = toSekDecimal(input.interestRate);
  const mortgageInterest = mortgageAmount.times(interestRate);
  const otherCapitalExpenses = nonNegativeSek(input.otherCapitalExpenses ?? 0);
  const otherAnnualCapitalIncome = nonNegativeSek(input.annualCapitalIncome ?? 0);
  const interestShares = splitEqually(mortgageInterest, validatedAdults);
  const otherExpenseShares = splitEqually(otherCapitalExpenses, validatedAdults);
  const otherAnnualCapitalIncomeShares = splitEqually(otherAnnualCapitalIncome, validatedAdults);
  const iskKfPerAdult = buildIskKfPerAdult(input, validatedAdults, ruleSet);
  const auditConstants = iskKfPerAdult.some((entry) => entry.capital.greaterThan(0))
    ? getIskKfAuditConstants(ruleSet)
    : [];
  const reductions = interestShares.map((mortgageInterestShare, index) => {
    const capitalIncomeShare = otherAnnualCapitalIncomeShares[index].plus(
      iskKfPerAdult[index].schablonintakt
    );
    const deficit = kapitalUnderskott(
      mortgageInterestShare,
      otherExpenseShares[index],
      capitalIncomeShare
    ).deficit;

    return ranteAvdrag(deficit, ruleSet, {
      annualCapitalIncome: otherAnnualCapitalIncomeShares[index],
      auditConstants,
      iskKfCapital: iskKfPerAdult[index].capital,
      iskKfSchablonintakt: iskKfPerAdult[index].schablonintakt,
      iskKfTax: iskKfPerAdult[index].tax,
      mortgageInterest: mortgageInterestShare,
      otherCapitalExpenses: otherExpenseShares[index]
    });
  });
  const calculated = sumSek(reductions.map((reduction) => reduction.calculatedBeforeTaxCapacityLimit));
  const deficit = sumSek(reductions.map((reduction) => reduction.breakdown.deficit));
  const annualCapitalIncome = sumSek(reductions.map((reduction) => reduction.breakdown.annualCapitalIncome));
  const iskKfCapital = sumSek(reductions.map((reduction) => reduction.breakdown.iskKfCapital));
  const iskKfSchablonintakt = sumSek(
    reductions.map((reduction) => reduction.breakdown.iskKfSchablonintakt)
  );
  const iskKfTax = sumSek(reductions.map((reduction) => reduction.breakdown.iskKfTax));
  const lowerTierReduction = sumSek(reductions.map((reduction) => reduction.breakdown.lowerTierReduction));
  const upperTierReduction = sumSek(reductions.map((reduction) => reduction.breakdown.upperTierReduction));
  const locked = mortgageAmount.equals(0) && otherCapitalExpenses.equals(0);
  const assumptions = [
    "assumption.interest.equalSplit",
    "assumption.interest.netCapitalDeficit",
    ...(iskKfCapital.greaterThan(0) ? ["assumption.interest.iskKfSchablon"] : [])
  ];
  const baseResult = {
    assumptions,
    auditEntries: reductions.flatMap((reduction) => reduction.auditEntries),
    breakdown: {
      annualCapitalIncome,
      deficit,
      iskKfCapital,
      iskKfSchablonintakt,
      iskKfTax,
      lowerTierReduction,
      upperTierReduction
    },
    calculatedBeforeTaxCapacityLimit: calculated,
    labelKey: "support.interest.label",
    locked,
    requiredInputAmount: mortgageInterest.plus(otherCapitalExpenses),
    ruleId: "capitalDeficit",
    simplified: false,
    theoreticalMax: calculated,
    unusedAmount: zeroSek(),
    usableAmount: calculated,
    verificationStatus: getStrictestVerificationStatus(ruleSet, ruleIds),
    warnings: locked ? [] : ["warning.interest.taxCapacityAppliedLater"]
  } satisfies ReductionResult<InterestBreakdown>;

  if (locked) {
    return {
      ...baseResult,
      lockedReasonKey: "ranteAvdrag.locked.noDebt",
      unlockHintKey: "ranteAvdrag.unlock.addInterestCost"
    };
  }

  return baseResult;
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

function buildIskKfPerAdult(input: InterestHouseholdInput, adults: number, ruleSet: RuleSet) {
  if (input.adultIskKfCapital) {
    if (input.adultIskKfCapital.length !== adults) {
      throw new Error("adultIskKfCapital length must equal adults");
    }

    return input.adultIskKfCapital.map((capital) => iskKfSchablon(capital, 1, ruleSet));
  }

  return splitEqually(nonNegativeSek(input.iskKfCapital ?? 0), adults).map((capital) =>
    iskKfSchablon(capital, 1, ruleSet)
  );
}

function buildAuditEntries(
  ruleSet: RuleSet,
  input: {
    annualCapitalIncome: Decimal;
    auditConstants: AuditConstant[];
    deficit: Decimal;
    iskKfCapital: Decimal;
    iskKfSchablonintakt: Decimal;
    iskKfTax: Decimal;
    lowerTierReduction: Decimal;
    mortgageInterest: Decimal;
    otherCapitalExpenses: Decimal;
    upperTierReduction: Decimal;
    calculated: Decimal;
  }
): AuditEntry[] {
  return [
    {
      constants: [
        ...ruleIds.map((ruleId) => getRuleAuditConstant(ruleSet, ruleId)),
        ...input.auditConstants
      ],
      finalContribution: input.calculated,
      inputs: {
        annualCapitalIncome: input.annualCapitalIncome.toString(),
        capitalDeficit: input.deficit.toString(),
        iskKfCapital: input.iskKfCapital.toString(),
        iskKfSchablonintakt: input.iskKfSchablonintakt.toString(),
        iskKfTax: input.iskKfTax.toString(),
        mortgageInterest: input.mortgageInterest.toString(),
        otherCapitalExpenses: input.otherCapitalExpenses.toString()
      },
      intermediateResult: input.lowerTierReduction.plus(input.upperTierReduction),
      positionInReductionOrder: 7,
      ruleId: "capitalDeficit",
      ruleVersion: ruleSet.version,
      step: "audit.interest.computeDeficitReduction"
    }
  ];
}
