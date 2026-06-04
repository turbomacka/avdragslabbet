import type Decimal from "decimal.js";
import type { RuleSet } from "../data/ruleTypes";
import {
  floorSekToIncrement,
  floorSekToKrona,
  maxSek,
  minSek,
  nonNegativeSek,
  zeroSek
} from "./money";
import {
  getRuleAuditConstant,
  getRuleDecimal,
  getStrictestVerificationStatus
} from "./rules";
import type { AuditEntry, ReductionResult } from "./types";
import { grundavdrag } from "./grundavdrag";

const ruleIds = [
  "priceBaseAmount",
  "jobTaxCredit.roundingIncrement",
  "jobTaxCredit.under66.threshold.0_91",
  "jobTaxCredit.under66.threshold.3_24",
  "jobTaxCredit.under66.threshold.8_08",
  "jobTaxCredit.under66.factor.1_813",
  "jobTaxCredit.under66.factor.3_027",
  "jobTaxCredit.under66.rate.0_3874",
  "jobTaxCredit.under66.rate.0_251",
  "jobTaxCredit.over66.threshold.1_75",
  "jobTaxCredit.over66.threshold.5_24",
  "jobTaxCredit.over66.rate.low",
  "jobTaxCredit.over66.factor.0_2635",
  "jobTaxCredit.over66.rate.middle",
  "jobTaxCredit.over66.factor.0_6293"
];

export type JobTaxCreditBreakdown = {
  roundedWorkIncome: Decimal;
  basicDeduction: Decimal;
  formulaBase: Decimal;
  municipalIncomeTaxLimit: Decimal;
};

export type JobTaxCreditOptions = {
  basicDeductionAmount?: Decimal.Value;
};

export function jobbskatteavdrag(
  arbetsinkomst: Decimal.Value,
  age: number,
  kommunalInkomstskattRate: Decimal.Value,
  ruleSet: RuleSet,
  options: JobTaxCreditOptions = {}
): ReductionResult<JobTaxCreditBreakdown> {
  const workIncome = nonNegativeSek(arbetsinkomst);
  const pbb = getRuleDecimal(ruleSet, "priceBaseAmount");
  const increment = getRuleDecimal(ruleSet, "jobTaxCredit.roundingIncrement");
  const roundedWorkIncome = floorSekToIncrement(workIncome, increment);
  const basicDeduction = nonNegativeSek(
    options.basicDeductionAmount ?? grundavdrag(workIncome, age, ruleSet).amount
  );
  const rate = nonNegativeSek(kommunalInkomstskattRate);
  const formulaBase =
    age >= 66
      ? formulaBaseOver66(roundedWorkIncome, pbb, ruleSet)
      : formulaBaseUnder66(roundedWorkIncome, basicDeduction, pbb, ruleSet);
  const rawAmount = floorSekToKrona(
    age >= 66 ? maxSek(formulaBase, zeroSek()) : maxSek(formulaBase, zeroSek()).times(rate)
  );
  const municipalIncomeTaxLimit = floorSekToKrona(
    maxSek(roundedWorkIncome.minus(basicDeduction), zeroSek()).times(rate)
  );
  const calculated = minSek(rawAmount, municipalIncomeTaxLimit);
  const locked = roundedWorkIncome.equals(0);

  const baseResult = {
    assumptions: [
      "assumption.jobTaxCredit.workIncomeOnly",
      "assumption.jobTaxCredit.municipalTaxOnly"
    ],
    auditEntries: buildAuditEntries(ruleSet, {
      age,
      basicDeduction,
      calculated,
      formulaBase,
      municipalIncomeTaxLimit,
      rate,
      roundedWorkIncome,
      workIncome
    }),
    breakdown: {
      basicDeduction,
      formulaBase,
      municipalIncomeTaxLimit,
      roundedWorkIncome
    },
    calculatedBeforeTaxCapacityLimit: calculated,
    labelKey: "support.jobTaxCredit.label",
    locked,
    requiredInputAmount: workIncome,
    ruleId: "jobTaxCredit",
    simplified: false,
    theoreticalMax: calculated,
    unusedAmount: zeroSek(),
    usableAmount: calculated,
    verificationStatus: getStrictestVerificationStatus(ruleSet, ruleIds),
    warnings: ["warning.jobTaxCredit.municipalTaxPoolOnly"]
  } satisfies ReductionResult<JobTaxCreditBreakdown>;

  if (locked) {
    return {
      ...baseResult,
      lockedReasonKey: "jobbskatteavdrag.locked.noWorkIncome",
      unlockHintKey: "jobbskatteavdrag.unlock.addWorkIncome"
    };
  }

  return baseResult;
}

function formulaBaseUnder66(
  workIncome: Decimal,
  basicDeduction: Decimal,
  pbb: Decimal,
  ruleSet: RuleSet
) {
  const threshold0_91 = pbb.times(getRuleDecimal(ruleSet, "jobTaxCredit.under66.threshold.0_91"));
  const threshold3_24 = pbb.times(getRuleDecimal(ruleSet, "jobTaxCredit.under66.threshold.3_24"));
  const threshold8_08 = pbb.times(getRuleDecimal(ruleSet, "jobTaxCredit.under66.threshold.8_08"));
  const rate0_3874 = getRuleDecimal(ruleSet, "jobTaxCredit.under66.rate.0_3874");
  const rate0_251 = getRuleDecimal(ruleSet, "jobTaxCredit.under66.rate.0_251");

  if (workIncome.lessThanOrEqualTo(threshold0_91)) {
    return workIncome.minus(basicDeduction);
  }

  if (workIncome.lessThanOrEqualTo(threshold3_24)) {
    return threshold0_91
      .plus(workIncome.minus(threshold0_91).times(rate0_3874))
      .minus(basicDeduction);
  }

  if (workIncome.lessThanOrEqualTo(threshold8_08)) {
    return pbb
      .times(getRuleDecimal(ruleSet, "jobTaxCredit.under66.factor.1_813"))
      .plus(workIncome.minus(threshold3_24).times(rate0_251))
      .minus(basicDeduction);
  }

  return pbb
    .times(getRuleDecimal(ruleSet, "jobTaxCredit.under66.factor.3_027"))
    .minus(basicDeduction);
}

function formulaBaseOver66(workIncome: Decimal, pbb: Decimal, ruleSet: RuleSet) {
  const threshold1_75 = pbb.times(getRuleDecimal(ruleSet, "jobTaxCredit.over66.threshold.1_75"));
  const threshold5_24 = pbb.times(getRuleDecimal(ruleSet, "jobTaxCredit.over66.threshold.5_24"));

  if (workIncome.lessThanOrEqualTo(threshold1_75)) {
    return workIncome.times(getRuleDecimal(ruleSet, "jobTaxCredit.over66.rate.low"));
  }

  if (workIncome.lessThanOrEqualTo(threshold5_24)) {
    return pbb
      .times(getRuleDecimal(ruleSet, "jobTaxCredit.over66.factor.0_2635"))
      .plus(workIncome.times(getRuleDecimal(ruleSet, "jobTaxCredit.over66.rate.middle")));
  }

  return pbb.times(getRuleDecimal(ruleSet, "jobTaxCredit.over66.factor.0_6293"));
}

function buildAuditEntries(
  ruleSet: RuleSet,
  input: {
    age: number;
    workIncome: Decimal;
    roundedWorkIncome: Decimal;
    basicDeduction: Decimal;
    rate: Decimal;
    formulaBase: Decimal;
    municipalIncomeTaxLimit: Decimal;
    calculated: Decimal;
  }
): AuditEntry[] {
  return [
    {
      constants: ruleIds.map((ruleId) => getRuleAuditConstant(ruleSet, ruleId)),
      finalContribution: input.calculated,
      inputs: {
        age: String(input.age),
        arbetsinkomst: input.workIncome.toString(),
        grundavdrag: input.basicDeduction.toString(),
        kommunalInkomstskattRate: input.rate.toString(),
        roundedArbetsinkomst: input.roundedWorkIncome.toString()
      },
      intermediateResult: input.formulaBase,
      positionInReductionOrder: 3,
      ruleId: "jobTaxCredit",
      ruleVersion: ruleSet.version,
      step: "audit.jobTaxCredit.computeFormulaAndMunicipalTaxLimit"
    }
  ];
}
