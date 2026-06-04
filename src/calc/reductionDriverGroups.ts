import type Decimal from "decimal.js";
import type { VerificationStatus } from "../data/ruleTypes";
import type { CalculationResult } from "./calculateScenario";
import { sumSek } from "./money";
import type { AuditEntry, ReductionResult } from "./types";

type DriverGroupDefinition = {
  ruleId: string;
  labelKey: string;
  descriptionKey: string;
  memberRuleIds: string[];
};

const driverGroupDefinitions = [
  {
    descriptionKey: "drivers.group.workIncome.description",
    labelKey: "drivers.group.workIncome",
    memberRuleIds: [
      "generalPensionFeeReduction",
      "jobTaxCredit",
      "earnedIncomeReduction"
    ],
    ruleId: "driver.workIncome"
  },
  {
    descriptionKey: "drivers.group.housing.description",
    labelKey: "drivers.group.housing",
    memberRuleIds: ["capitalDeficit", "rotRut"],
    ruleId: "driver.housing"
  },
  {
    descriptionKey: "drivers.group.greenTech.description",
    labelKey: "drivers.group.greenTech",
    memberRuleIds: ["greenTech"],
    ruleId: "driver.greenTech"
  },
  {
    descriptionKey: "drivers.group.investments.description",
    labelKey: "drivers.group.investments",
    memberRuleIds: ["investor"],
    ruleId: "driver.investments"
  },
  {
    descriptionKey: "drivers.group.regional.description",
    labelKey: "drivers.group.regional",
    memberRuleIds: ["regionalTaxReduction"],
    ruleId: "driver.regional"
  }
] satisfies DriverGroupDefinition[];

export function buildReductionDriverGroups(result: CalculationResult): ReductionResult<Record<string, Decimal>>[] {
  return driverGroupDefinitions.map((definition) => buildDriverGroup(result, definition));
}

function buildDriverGroup(
  result: CalculationResult,
  definition: DriverGroupDefinition
): ReductionResult<Record<string, Decimal>> {
  const members = definition.memberRuleIds
    .map((ruleId) => result.reductions.find((reduction) => reduction.ruleId === ruleId))
    .filter((reduction): reduction is ReductionResult => reduction !== undefined);
  const breakdown: Record<string, Decimal> = {};

  for (const member of members) {
    breakdown[member.ruleId] = member.usableAmount;
  }

  const usableAmount = sumSek(members.map((member) => member.usableAmount));
  const generatedAmount = sumSek(
    members.map((member) => member.calculatedBeforeTaxCapacityLimit)
  );
  const unusedAmount = sumSek(members.map((member) => member.unusedAmount));

  return {
    assumptions: unique(members.flatMap((member) => member.assumptions)),
    auditEntries: [
      buildDriverGroupAuditEntry(result, definition, generatedAmount, usableAmount, unusedAmount),
      ...members.flatMap((member) => member.auditEntries)
    ],
    breakdown,
    calculatedBeforeTaxCapacityLimit: generatedAmount,
    descriptionKey: definition.descriptionKey,
    labelKey: definition.labelKey,
    locked: members.length === 0 || members.every((member) => member.locked),
    requiredInputAmount: sumSek(members.map((member) => member.requiredInputAmount)),
    ruleId: definition.ruleId,
    simplified: members.some((member) => member.simplified),
    theoreticalMax: sumSek(members.map((member) => member.theoreticalMax)),
    unusedAmount,
    usableAmount,
    verificationStatus: strictestVerificationStatus(
      members.map((member) => member.verificationStatus)
    ),
    warnings: unique(members.flatMap((member) => member.warnings))
  };
}

function buildDriverGroupAuditEntry(
  result: CalculationResult,
  definition: DriverGroupDefinition,
  generatedAmount: Decimal,
  usableAmount: Decimal,
  unusedAmount: Decimal
): AuditEntry {
  return {
    constants: [],
    finalContribution: usableAmount,
    inputs: {
      includedRules: definition.memberRuleIds.join(","),
      scenarioId: result.scenario.id,
      totalGeneratedInGroup: generatedAmount.toString(),
      totalUnusedInGroup: unusedAmount.toString()
    },
    intermediateResult: generatedAmount,
    positionInReductionOrder: null,
    ruleId: definition.ruleId,
    ruleVersion: "derived-from-reduction-results",
    step: "drivers.group.usableAfterTaxCapacity"
  };
}

function strictestVerificationStatus(statuses: VerificationStatus[]): VerificationStatus {
  if (statuses.length === 0) {
    return "verified";
  }

  if (statuses.includes("unverified")) {
    return "unverified";
  }

  if (statuses.includes("simplified")) {
    return "simplified";
  }

  return "verified";
}

function unique(values: string[]) {
  return [...new Set(values)];
}
