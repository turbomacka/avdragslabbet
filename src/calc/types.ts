import type Decimal from "decimal.js";
import type { VerificationStatus } from "../data/ruleTypes";

export type HousingType = "rental" | "condominium" | "house";

export type PerPersonContext = {
  adults: number;
  housingType: HousingType;
};

export type AuditConstant = {
  name: string;
  value: string;
  sourceUrl: string;
  retrievedAt: string;
};

export type AuditEntry = {
  ruleId: string;
  ruleVersion: string;
  step: string;
  inputs: Record<string, string>;
  constants: AuditConstant[];
  intermediateResult: Decimal;
  finalContribution: Decimal;
  positionInReductionOrder: number | null;
};

export type ReductionResult<TBreakdown = Record<string, Decimal | boolean | string>> = {
  ruleId: string;
  labelKey: string;
  descriptionKey?: string;
  theoreticalMax: Decimal;
  calculatedBeforeTaxCapacityLimit: Decimal;
  usableAmount: Decimal;
  unusedAmount: Decimal;
  requiredInputAmount: Decimal;
  assumptions: string[];
  warnings: string[];
  simplified: boolean;
  verificationStatus: VerificationStatus;
  auditEntries: AuditEntry[];
  locked: boolean;
  breakdown: TBreakdown;
  lockedReasonKey?: string;
  unlockHintKey?: string;
};
