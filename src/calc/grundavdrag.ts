import type Decimal from "decimal.js";
import type { RuleSet } from "../data/ruleTypes";
import {
  ceilSekToIncrement,
  minSek,
  nonNegativeSek,
  zeroSek
} from "./money";
import { getRuleAuditConstant, getRuleDecimal } from "./rules";
import type { AuditEntry } from "./types";

const ordinaryRuleIds = [
  "priceBaseAmount",
  "basicDeduction.roundingIncrement",
  "basicDeduction.ordinary.threshold.0_99",
  "basicDeduction.ordinary.threshold.2_72",
  "basicDeduction.ordinary.threshold.3_11",
  "basicDeduction.ordinary.threshold.7_88",
  "basicDeduction.ordinary.lowBase",
  "basicDeduction.ordinary.increaseRate",
  "basicDeduction.ordinary.maximumBase",
  "basicDeduction.ordinary.phaseDownRate",
  "basicDeduction.ordinary.highIncomeBase"
] as const;

const enhancedRuleIds = [
  "basicDeduction.enhanced.threshold.0_91",
  "basicDeduction.enhanced.threshold.1_11",
  "basicDeduction.enhanced.threshold.1_965",
  "basicDeduction.enhanced.threshold.2_72",
  "basicDeduction.enhanced.threshold.3_11",
  "basicDeduction.enhanced.threshold.3_24",
  "basicDeduction.enhanced.threshold.5_00",
  "basicDeduction.enhanced.threshold.7_88",
  "basicDeduction.enhanced.threshold.8_08",
  "basicDeduction.enhanced.threshold.11_16",
  "basicDeduction.enhanced.threshold.12_84",
  "basicDeduction.enhanced.base.0_687",
  "basicDeduction.enhanced.base.0_885",
  "basicDeduction.enhanced.base.0_600",
  "basicDeduction.enhanced.base.0_333",
  "basicDeduction.enhanced.base.0_212",
  "basicDeduction.enhanced.base.0_523",
  "basicDeduction.enhanced.base.0_073",
  "basicDeduction.enhanced.base.0_017",
  "basicDeduction.enhanced.base.0_703",
  "basicDeduction.enhanced.base.2_732",
  "basicDeduction.enhanced.base.9_651",
  "basicDeduction.enhanced.base.1_691",
  "basicDeduction.enhanced.rate.0_20",
  "basicDeduction.enhanced.rate.0_057",
  "basicDeduction.enhanced.rate.0_1949",
  "basicDeduction.enhanced.rate.0_3949",
  "basicDeduction.enhanced.rate.0_4949",
  "basicDeduction.enhanced.rate.0_356",
  "basicDeduction.enhanced.rate.0_338",
  "basicDeduction.enhanced.rate.0_251",
  "basicDeduction.enhanced.rate.0_62"
] as const;

export type BasicDeductionResult = {
  amount: Decimal;
  ordinaryBeforeRounding: Decimal;
  enhancedBeforeRounding: Decimal;
  cappedBeforeRounding: Decimal;
  auditEntries: AuditEntry[];
};

export function grundavdrag(
  faststalldForvarvsinkomst: Decimal.Value,
  age: number,
  ruleSet: RuleSet
): BasicDeductionResult {
  const income = nonNegativeSek(faststalldForvarvsinkomst);
  const pbb = getRuleDecimal(ruleSet, "priceBaseAmount");
  const increment = getRuleDecimal(ruleSet, "basicDeduction.roundingIncrement");
  const ordinaryBeforeRounding = ordinaryBasicDeduction(income, pbb, ruleSet);
  const enhancedBeforeRounding =
    age >= 66 ? enhancedBasicDeductionPart(income, pbb, ruleSet) : zeroSek();
  const cappedBeforeRounding = minSek(
    income,
    ordinaryBeforeRounding.plus(enhancedBeforeRounding)
  );
  const amount = cappedBeforeRounding.equals(income)
    ? cappedBeforeRounding
    : ceilSekToIncrement(cappedBeforeRounding, increment);

  return {
    amount,
    auditEntries: [
      {
        constants: [...ordinaryRuleIds, ...(age >= 66 ? enhancedRuleIds : [])].map((ruleId) =>
          getRuleAuditConstant(ruleSet, ruleId)
        ),
        finalContribution: amount,
        inputs: {
          age: String(age),
          faststalldForvarvsinkomst: income.toString()
        },
        intermediateResult: cappedBeforeRounding,
        positionInReductionOrder: null,
        ruleId: "basicDeduction",
        ruleVersion: ruleSet.version,
        step:
          age >= 66
            ? "audit.basicDeduction.computeOrdinaryAndEnhanced"
            : "audit.basicDeduction.computeOrdinary"
      }
    ],
    cappedBeforeRounding,
    enhancedBeforeRounding,
    ordinaryBeforeRounding
  };
}

function ordinaryBasicDeduction(income: Decimal, pbb: Decimal, ruleSet: RuleSet) {
  const threshold0_99 = pbb.times(getRuleDecimal(ruleSet, "basicDeduction.ordinary.threshold.0_99"));
  const threshold2_72 = pbb.times(getRuleDecimal(ruleSet, "basicDeduction.ordinary.threshold.2_72"));
  const threshold3_11 = pbb.times(getRuleDecimal(ruleSet, "basicDeduction.ordinary.threshold.3_11"));
  const threshold7_88 = pbb.times(getRuleDecimal(ruleSet, "basicDeduction.ordinary.threshold.7_88"));
  const lowBase = pbb.times(getRuleDecimal(ruleSet, "basicDeduction.ordinary.lowBase"));
  const increaseRate = getRuleDecimal(ruleSet, "basicDeduction.ordinary.increaseRate");
  const maximumBase = pbb.times(getRuleDecimal(ruleSet, "basicDeduction.ordinary.maximumBase"));
  const phaseDownRate = getRuleDecimal(ruleSet, "basicDeduction.ordinary.phaseDownRate");
  const highIncomeBase = pbb.times(getRuleDecimal(ruleSet, "basicDeduction.ordinary.highIncomeBase"));

  if (income.lessThanOrEqualTo(threshold0_99)) {
    return minSek(income, lowBase);
  }

  if (income.lessThanOrEqualTo(threshold2_72)) {
    return lowBase.plus(income.minus(threshold0_99).times(increaseRate));
  }

  if (income.lessThanOrEqualTo(threshold3_11)) {
    return maximumBase;
  }

  if (income.lessThanOrEqualTo(threshold7_88)) {
    return maximumBase.minus(income.minus(threshold3_11).times(phaseDownRate));
  }

  return highIncomeBase;
}

function enhancedBasicDeductionPart(income: Decimal, pbb: Decimal, ruleSet: RuleSet) {
  const t = (ruleId: string) => pbb.times(getRuleDecimal(ruleSet, ruleId));
  const r = (ruleId: string) => getRuleDecimal(ruleSet, ruleId);

  if (income.lessThanOrEqualTo(t("basicDeduction.enhanced.threshold.0_91"))) {
    return t("basicDeduction.enhanced.base.0_687");
  }

  if (income.lessThanOrEqualTo(t("basicDeduction.enhanced.threshold.1_11"))) {
    return t("basicDeduction.enhanced.base.0_885").minus(
      income.times(r("basicDeduction.enhanced.rate.0_20"))
    );
  }

  if (income.lessThanOrEqualTo(t("basicDeduction.enhanced.threshold.1_965"))) {
    return t("basicDeduction.enhanced.base.0_600").plus(
      income.times(r("basicDeduction.enhanced.rate.0_057"))
    );
  }

  if (income.lessThanOrEqualTo(t("basicDeduction.enhanced.threshold.2_72"))) {
    return t("basicDeduction.enhanced.base.0_333").plus(
      income.times(r("basicDeduction.enhanced.rate.0_1949"))
    );
  }

  if (income.lessThanOrEqualTo(t("basicDeduction.enhanced.threshold.3_11"))) {
    return income
      .times(r("basicDeduction.enhanced.rate.0_3949"))
      .minus(t("basicDeduction.enhanced.base.0_212"));
  }

  if (income.lessThanOrEqualTo(t("basicDeduction.enhanced.threshold.3_24"))) {
    return income
      .times(r("basicDeduction.enhanced.rate.0_4949"))
      .minus(t("basicDeduction.enhanced.base.0_523"));
  }

  if (income.lessThanOrEqualTo(t("basicDeduction.enhanced.threshold.5_00"))) {
    return income
      .times(r("basicDeduction.enhanced.rate.0_356"))
      .minus(t("basicDeduction.enhanced.base.0_073"));
  }

  if (income.lessThanOrEqualTo(t("basicDeduction.enhanced.threshold.7_88"))) {
    return t("basicDeduction.enhanced.base.0_017").plus(
      income.times(r("basicDeduction.enhanced.rate.0_338"))
    );
  }

  if (income.lessThanOrEqualTo(t("basicDeduction.enhanced.threshold.8_08"))) {
    return t("basicDeduction.enhanced.base.0_703").plus(
      income.times(r("basicDeduction.enhanced.rate.0_251"))
    );
  }

  if (income.lessThanOrEqualTo(t("basicDeduction.enhanced.threshold.11_16"))) {
    return t("basicDeduction.enhanced.base.2_732");
  }

  if (income.lessThanOrEqualTo(t("basicDeduction.enhanced.threshold.12_84"))) {
    return t("basicDeduction.enhanced.base.9_651").minus(
      income.times(r("basicDeduction.enhanced.rate.0_62"))
    );
  }

  return t("basicDeduction.enhanced.base.1_691");
}

export function taxableEarnedIncomeAfterBasicDeduction(
  faststalldForvarvsinkomst: Decimal.Value,
  age: number,
  ruleSet: RuleSet
) {
  const income = nonNegativeSek(faststalldForvarvsinkomst);
  const deduction = grundavdrag(income, age, ruleSet).amount;

  return income.minus(deduction).lessThanOrEqualTo(0)
    ? zeroSek()
    : income.minus(deduction);
}
