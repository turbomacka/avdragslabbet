import type Decimal from "decimal.js";
import type { RuleSet } from "../data/ruleTypes";
import { maxSek, nonNegativeSek, splitEqually, sumSek, zeroSek } from "./money";
import {
  getRuleAuditConstant,
  getRuleDecimal,
  getStrictestVerificationStatus
} from "./rules";
import type { AuditEntry, PerPersonContext, ReductionResult } from "./types";

const ruleIds = [
  "rotRut.rate.rot",
  "rotRut.rate.rut",
  "rotRut.ceiling.rot.perPerson",
  "rotRut.ceiling.combined.perPerson"
];

export type RotRutBreakdown = {
  rotReduction: Decimal;
  rutReduction: Decimal;
  rotLocked: boolean;
  rutLocked: boolean;
};

export function rotRut(
  rotLabourCost: Decimal.Value,
  rutLabourCost: Decimal.Value,
  ruleSet: RuleSet,
  context: PerPersonContext
): ReductionResult<RotRutBreakdown> {
  const adults = validateAdults(context.adults);
  const rotRate = getRuleDecimal(ruleSet, "rotRut.rate.rot");
  const rutRate = getRuleDecimal(ruleSet, "rotRut.rate.rut");
  const rotCapPerPerson = getRuleDecimal(ruleSet, "rotRut.ceiling.rot.perPerson");
  const combinedCapPerPerson = getRuleDecimal(ruleSet, "rotRut.ceiling.combined.perPerson");
  const rotInput = nonNegativeSek(rotLabourCost);
  const rutInput = nonNegativeSek(rutLabourCost);
  const ownsHome = context.housingType === "house" || context.housingType === "condominium";
  const eligibleRotInput = ownsHome ? rotInput : zeroSek();
  const rotShares = splitEqually(eligibleRotInput, adults);
  const rutShares = splitEqually(rutInput, adults);

  const perPerson = rotShares.map((rotShare, index) => {
    const rawRot = rotShare.times(rotRate);
    const rotReduction = DecimalMin(rawRot, rotCapPerPerson);
    const remainingCombinedCap = maxSek(combinedCapPerPerson.minus(rotReduction), zeroSek());
    const rawRut = rutShares[index].times(rutRate);
    const rutReduction = DecimalMin(rawRut, remainingCombinedCap);

    return {
      rawRot,
      rawRut,
      rotReduction,
      rutReduction
    };
  });

  const rotReduction = sumSek(perPerson.map((entry) => entry.rotReduction));
  const rutReduction = sumSek(perPerson.map((entry) => entry.rutReduction));
  const calculated = rotReduction.plus(rutReduction);
  const theoreticalMax = combinedCapPerPerson.times(adults);
  const rotLocked = !ownsHome && rotInput.greaterThan(0);
  const auditEntries = buildAuditEntries(ruleSet, {
    adults,
    calculated,
    combinedCapPerPerson,
    eligibleRotInput,
    rotCapPerPerson,
    rotInput,
    rotRate,
    rutInput,
    rutRate
  });

  const baseResult = {
    assumptions: [
      "assumption.rotRut.labourOnly",
      "assumption.rotRut.rotBeforeRutWhenCombinedCapBinds"
    ],
    auditEntries,
    breakdown: {
      rotLocked,
      rotReduction,
      rutLocked: false,
      rutReduction
    },
    calculatedBeforeTaxCapacityLimit: calculated,
    labelKey: "support.rotRut.label",
    locked: rotLocked,
    requiredInputAmount: rotInput.plus(rutInput),
    ruleId: "rotRut",
    simplified: false,
    theoreticalMax,
    unusedAmount: zeroSek(),
    usableAmount: calculated,
    verificationStatus: getStrictestVerificationStatus(ruleSet, ruleIds),
    warnings: ["warning.rotRut.taxCapacityAppliedLater"]
  } satisfies ReductionResult<RotRutBreakdown>;

  if (rotLocked) {
    return {
      ...baseResult,
      lockedReasonKey: "rot.locked.notOwner",
      unlockHintKey: "rot.unlock.becomeOwner"
    };
  }

  return baseResult;
}

function DecimalMin(first: Decimal, second: Decimal) {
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
    rotInput: Decimal;
    eligibleRotInput: Decimal;
    rutInput: Decimal;
    rotRate: Decimal;
    rutRate: Decimal;
    rotCapPerPerson: Decimal;
    combinedCapPerPerson: Decimal;
    calculated: Decimal;
  }
): AuditEntry[] {
  return [
    {
      constants: ruleIds.map((ruleId) => getRuleAuditConstant(ruleSet, ruleId)),
      finalContribution: input.calculated,
      inputs: {
        adults: String(input.adults),
        eligibleRotLabourCost: input.eligibleRotInput.toString(),
        rotLabourCost: input.rotInput.toString(),
        rutLabourCost: input.rutInput.toString()
      },
      intermediateResult: input.calculated,
      positionInReductionOrder: 8,
      ruleId: "rotRut",
      ruleVersion: ruleSet.version,
      step: "audit.rotRut.computeRatesAndCeilings"
    }
  ];
}
