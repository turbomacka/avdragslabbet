import type Decimal from "decimal.js";
import type { RuleSet } from "../data/ruleTypes";
import { maxSek, nonNegativeSek, toSekDecimal, zeroSek } from "./money";
import {
  getRuleAuditConstant,
  getRuleDecimal,
  getStrictestVerificationStatus
} from "./rules";
import type { AuditEntry, PerPersonContext, ReductionResult } from "./types";

const ruleIds = [
  "greenTech.rate.solar",
  "greenTech.rate.battery",
  "greenTech.rate.chargingPoint",
  "greenTech.ceiling.perPerson"
];

export type GreenTechInput = {
  solarCost: Decimal.Value;
  batteryCost: Decimal.Value;
  chargingPointCost: Decimal.Value;
  existingSolar?: boolean;
};

export type GreenTechBreakdown = {
  solarReduction: Decimal;
  batteryReduction: Decimal;
  chargingPointReduction: Decimal;
  batteryLocked: boolean;
};

export function gronTeknik(
  input: GreenTechInput,
  ruleSet: RuleSet,
  context: PerPersonContext
): ReductionResult<GreenTechBreakdown> {
  const adults = validateAdults(context.adults);
  const solarCost = nonNegativeSek(input.solarCost);
  const batteryCost = nonNegativeSek(input.batteryCost);
  const chargingPointCost = nonNegativeSek(input.chargingPointCost);
  const ownsHome = context.housingType === "house" || context.housingType === "condominium";
  const attemptedAny = solarCost.plus(batteryCost).plus(chargingPointCost).greaterThan(0);
  const solarRate = getRuleDecimal(ruleSet, "greenTech.rate.solar");
  const batteryRate = getRuleDecimal(ruleSet, "greenTech.rate.battery");
  const chargingPointRate = getRuleDecimal(ruleSet, "greenTech.rate.chargingPoint");
  const cap = getRuleDecimal(ruleSet, "greenTech.ceiling.perPerson").times(adults);

  if (!ownsHome && attemptedAny) {
    return lockedGreenTechResult(input, ruleSet, cap, "gronTeknik.locked.notOwner", "gronTeknik.unlock.becomeOwner");
  }

  const hasSolar = Boolean(input.existingSolar) || solarCost.greaterThan(0);
  const batteryLocked = batteryCost.greaterThan(0) && !hasSolar;
  const eligibleBatteryCost = batteryLocked ? zeroSek() : batteryCost;
  const rawSolar = solarCost.times(solarRate);
  const solarReduction = decimalMin(rawSolar, cap);
  const capAfterSolar = maxSek(cap.minus(solarReduction), zeroSek());
  const rawBattery = eligibleBatteryCost.times(batteryRate);
  const batteryReduction = decimalMin(rawBattery, capAfterSolar);
  const capAfterBattery = maxSek(capAfterSolar.minus(batteryReduction), zeroSek());
  const rawChargingPoint = chargingPointCost.times(chargingPointRate);
  const chargingPointReduction = decimalMin(rawChargingPoint, capAfterBattery);
  const calculated = solarReduction.plus(batteryReduction).plus(chargingPointReduction);
  const auditEntries = buildAuditEntries(ruleSet, input, {
    batteryReduction,
    calculated,
    chargingPointReduction,
    solarReduction
  });

  const baseResult = {
    assumptions: ["assumption.greenTech.sameFirmMaterial", "assumption.greenTech.solarBeforeBatteryBeforeCharging"],
    auditEntries,
    breakdown: {
      batteryLocked,
      batteryReduction,
      chargingPointReduction,
      solarReduction
    },
    calculatedBeforeTaxCapacityLimit: calculated,
    labelKey: "support.greenTech.label",
    locked: batteryLocked && calculated.equals(0),
    requiredInputAmount: solarCost.plus(batteryCost).plus(chargingPointCost),
    ruleId: "greenTech",
    simplified: false,
    theoreticalMax: cap,
    unusedAmount: zeroSek(),
    usableAmount: calculated,
    verificationStatus: getStrictestVerificationStatus(ruleSet, ruleIds),
    warnings: ["warning.greenTech.taxCapacityAppliedLater"]
  } satisfies ReductionResult<GreenTechBreakdown>;

  if (batteryLocked && calculated.equals(0)) {
    return {
      ...baseResult,
      lockedReasonKey: "gronTeknik.battery.requiresSolar",
      unlockHintKey: "gronTeknik.unlock.addSolar"
    };
  }

  return baseResult;
}

function lockedGreenTechResult(
  input: GreenTechInput,
  ruleSet: RuleSet,
  cap: Decimal,
  lockedReasonKey: string,
  unlockHintKey: string
): ReductionResult<GreenTechBreakdown> {
  const requiredInputAmount = nonNegativeSek(input.solarCost)
    .plus(nonNegativeSek(input.batteryCost))
    .plus(nonNegativeSek(input.chargingPointCost));

  return {
    assumptions: ["assumption.greenTech.ownedHomeRequired"],
    auditEntries: buildAuditEntries(ruleSet, input, {
      batteryReduction: zeroSek(),
      calculated: zeroSek(),
      chargingPointReduction: zeroSek(),
      solarReduction: zeroSek()
    }),
    breakdown: {
      batteryLocked: nonNegativeSek(input.batteryCost).greaterThan(0),
      batteryReduction: zeroSek(),
      chargingPointReduction: zeroSek(),
      solarReduction: zeroSek()
    },
    calculatedBeforeTaxCapacityLimit: zeroSek(),
    labelKey: "support.greenTech.label",
    locked: true,
    lockedReasonKey,
    requiredInputAmount,
    ruleId: "greenTech",
    simplified: false,
    theoreticalMax: cap,
    unlockHintKey,
    unusedAmount: zeroSek(),
    usableAmount: zeroSek(),
    verificationStatus: getStrictestVerificationStatus(ruleSet, ruleIds),
    warnings: []
  };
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
  input: GreenTechInput,
  results: {
    solarReduction: Decimal;
    batteryReduction: Decimal;
    chargingPointReduction: Decimal;
    calculated: Decimal;
  }
): AuditEntry[] {
  return [
    {
      constants: ruleIds.map((ruleId) => getRuleAuditConstant(ruleSet, ruleId)),
      finalContribution: results.calculated,
      inputs: {
        batteryCost: toSekDecimal(input.batteryCost).toString(),
        chargingPointCost: toSekDecimal(input.chargingPointCost).toString(),
        existingSolar: String(Boolean(input.existingSolar)),
        solarCost: toSekDecimal(input.solarCost).toString()
      },
      intermediateResult: results.solarReduction
        .plus(results.batteryReduction)
        .plus(results.chargingPointReduction),
      positionInReductionOrder: 9,
      ruleId: "greenTech",
      ruleVersion: ruleSet.version,
      step: "audit.greenTech.computeRatesAndCap"
    }
  ];
}
