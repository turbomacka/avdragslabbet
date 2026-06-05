import type Decimal from "decimal.js";
import type { Municipality2026 } from "../data/municipalities_2026";
import { getMunicipality2026 } from "../data/municipalities_2026";
import type { RuleSet } from "../data/ruleTypes";
import { allmanPensionsavgift } from "./allmanPensionsavgift";
import { fastighetsavgift } from "./fastighetsavgift";
import { forvarvsinkomstAvdrag } from "./forvarvsinkomstAvdrag";
import { gronTeknik } from "./greenTech";
import { grundavdrag, taxableEarnedIncomeAfterBasicDeduction } from "./grundavdrag";
import { investeraravdrag } from "./investeraravdrag";
import { jobbskatteavdrag } from "./jobbskatteavdrag";
import { kommunalskatt } from "./kommunalskatt";
import { nonNegativeSek, sumSek, toSekDecimal, zeroSek } from "./money";
import { publicServiceAvgift } from "./publicServiceAvgift";
import { ranteAvdragForHousehold } from "./ranteAvdrag";
import { regionalSkattereduktion } from "./regionalSkattereduktion";
import {
  reduktionsordning,
  type AppliedReduction,
  type ReductionCategory,
  type ReductionInput,
  type ReductionOrderResult
} from "./reduktionsordning";
import { rotRut } from "./rotRut";
import type { AuditEntry, HousingType, ReductionResult } from "./types";
import { statligInkomstskatt } from "./statligInkomstskatt";

export type ScenarioInput = {
  id: string;
  labelKey: string;
  adults: number;
  age: number;
  monthlyEmploymentIncomeSek?: Decimal.Value;
  adultMonthlyIncomesSek?: Decimal.Value[];
  municipalityId: string;
  housingType: HousingType;
  mortgageAmountSek: Decimal.Value;
  mortgageInterestRate: Decimal.Value;
  propertyAssessmentValueSek: Decimal.Value;
  iskKfCapitalSek?: Decimal.Value;
  adultIskKfCapitalSek?: Decimal.Value[];
  otherCapitalExpensesSek: Decimal.Value;
  annualCapitalIncomeSek: Decimal.Value;
  rotLabourCostSek: Decimal.Value;
  rutLabourCostSek: Decimal.Value;
  solarCostSek: Decimal.Value;
  batteryCostSek: Decimal.Value;
  chargingPointCostSek: Decimal.Value;
  existingSolar: boolean;
  qualifiedInvestmentSek: Decimal.Value;
  availableInvestableCapitalSek: Decimal.Value;
};

export type TaxPoolResult = {
  incomeTax: Decimal;
  municipalIncomeTax: Decimal;
  propertyFee: Decimal;
  stateIncomeTax: Decimal;
  publicServiceFee: Decimal;
  totalReducibleTax: Decimal;
};

export type CalculationResult = {
  scenario: ScenarioInput;
  municipality: Municipality2026;
  annualEmploymentIncome: Decimal;
  taxableEarnedIncome: Decimal;
  taxPool: TaxPoolResult;
  reductions: ReductionResult[];
  reductionOrder: ReductionOrderResult;
  totalGeneratedReduction: Decimal;
  totalUsableReduction: Decimal;
  totalUnusedReduction: Decimal;
  auditEntries: AuditEntry[];
  warnings: string[];
  blockedPublicReleaseReasons: string[];
};

const orderedReductionCategories: Record<string, ReductionCategory> = {
  capitalDeficit: "capitalDeficit",
  earnedIncomeReduction: "earnedIncome",
  generalPensionFeeReduction: "generalPensionFee",
  greenTech: "greenTech",
  jobTaxCredit: "jobTaxCredit",
  regionalTaxReduction: "regionalTaxReduction",
  rotRut: "rotRut"
};

export function calculateScenario(
  scenario: ScenarioInput,
  ruleSet: RuleSet
): CalculationResult {
  const municipality = getVerifiedMunicipality(scenario.municipalityId);
  const adults = validateAdults(scenario.adults);
  const annualIncomes = getAnnualIncomesForAdults(scenario, adults);
  const annualEmploymentIncome = sumSek(annualIncomes);
  const municipalityTaxRate = toSekDecimal(municipality.kommunalskattRate).plus(
    municipality.regionskattRate
  );
  const perPersonCore = annualIncomes.map((annualIncome) =>
    calculateCoreForAdult(annualIncome, scenario.age, municipalityTaxRate, municipality, ruleSet)
  );
  const taxableEarnedIncome = sumSek(perPersonCore.map((core) => core.taxableEarnedIncome));
  const propertyFee = fastighetsavgift(
    scenario.housingType,
    scenario.propertyAssessmentValueSek,
    ruleSet
  );
  const incomeTax = sumSek(
    perPersonCore.map((core) => core.municipalIncomeTax.plus(core.stateIncomeTax))
  );
  const taxPool = {
    incomeTax,
    municipalIncomeTax: sumSek(perPersonCore.map((core) => core.municipalIncomeTax)),
    propertyFee: propertyFee.amount,
    publicServiceFee: sumSek(perPersonCore.map((core) => core.publicServiceFee)),
    stateIncomeTax: sumSek(perPersonCore.map((core) => core.stateIncomeTax)),
    totalReducibleTax: incomeTax.plus(propertyFee.amount)
  };
  const jobTaxCredit = aggregateReductionResults(
    "jobTaxCredit",
    "support.jobTaxCredit.label",
    perPersonCore.map((core) => core.jobTaxCredit)
  );
  const generalPensionFeeReduction = aggregateReductionResults(
    "generalPensionFeeReduction",
    "support.generalPensionFeeReduction.label",
    perPersonCore.map((core) => core.generalPensionFeeReduction)
  );
  const earnedIncomeReduction = aggregateReductionResults(
    "earnedIncomeReduction",
    "support.earnedIncomeReduction.label",
    perPersonCore.map((core) => core.earnedIncomeReduction)
  );
  const regionalTaxReduction = regionalSkattereduktion(
    municipality.regionalTaxReductionEligible,
    adults,
    taxPool.municipalIncomeTax,
    ruleSet
  );
  const interest = ranteAvdragForHousehold(
    {
      annualCapitalIncome: scenario.annualCapitalIncomeSek,
      ...(scenario.adultIskKfCapitalSek
        ? { adultIskKfCapital: scenario.adultIskKfCapitalSek }
        : {}),
      interestRate: scenario.mortgageInterestRate,
      iskKfCapital: scenario.iskKfCapitalSek ?? 0,
      mortgageAmount: scenario.mortgageAmountSek,
      otherCapitalExpenses: scenario.otherCapitalExpensesSek
    },
    ruleSet,
    adults
  );
  const rotRutReduction = rotRut(scenario.rotLabourCostSek, scenario.rutLabourCostSek, ruleSet, {
    adults,
    housingType: scenario.housingType
  });
  const greenTechReduction = gronTeknik(
    {
      batteryCost: scenario.batteryCostSek,
      chargingPointCost: scenario.chargingPointCostSek,
      existingSolar: scenario.existingSolar,
      solarCost: scenario.solarCostSek
    },
    ruleSet,
    {
      adults,
      housingType: scenario.housingType
    }
  );
  const investor = investeraravdrag(scenario.qualifiedInvestmentSek, ruleSet, {
    adults,
    availableInvestableCapital: scenario.availableInvestableCapitalSek
  });
  const capitalDeficitOrderInput = buildCombinedCapitalDeficitInput(interest, investor);
  const orderedReductions = [
    generalPensionFeeReduction,
    jobTaxCredit,
    earnedIncomeReduction,
    regionalTaxReduction,
    rotRutReduction,
    greenTechReduction
  ];
  const reductionOrder = reduktionsordning(
    [
      ...orderedReductions.map(toReductionInput),
      capitalDeficitOrderInput
    ],
    {
      incomeTax: taxPool.incomeTax,
      municipalTax: taxPool.municipalIncomeTax,
      totalTax: taxPool.totalReducibleTax
    }
  );
  const capitalDeficitCapacity = reductionOrder.reductions.find(
    (entry) => entry.id === capitalDeficitOrderInput.id
  );
  const [interestWithCapacity, investorWithCapacity] = applySharedCapitalDeficitCapacity(
    [interest, investor],
    capitalDeficitCapacity
  );
  const appliedOrderedReductions = orderedReductions.map((reduction) =>
    applyReductionOrder(reduction, reductionOrder)
  );
  const reductions = [
    ...appliedOrderedReductions.slice(0, 4),
    interestWithCapacity,
    ...appliedOrderedReductions.slice(4),
    investorWithCapacity
  ];
  const totalGeneratedReduction = sumSek(
    reductions.map((reduction) => reduction.calculatedBeforeTaxCapacityLimit)
  );
  const totalUsableReduction = sumSek(reductions.map((reduction) => reduction.usableAmount));
  const totalUnusedReduction = sumSek(reductions.map((reduction) => reduction.unusedAmount));
  const auditEntries = [
    ...perPersonCore.flatMap((core) => core.auditEntries),
    ...propertyFee.auditEntries,
    ...reductions.flatMap((reduction) => reduction.auditEntries)
  ];

  return {
    annualEmploymentIncome,
    auditEntries,
    blockedPublicReleaseReasons: [
      "blocked.referenceCases.notCapturedForAllScenarioFields"
    ],
    municipality,
    reductionOrder,
    reductions,
    scenario,
    taxableEarnedIncome,
    taxPool,
    totalGeneratedReduction,
    totalUnusedReduction,
    totalUsableReduction,
    warnings: [
      ...reductionOrder.warnings,
      "warning.scenario.publicLaunchBlockedUntilReferenceCases"
    ]
  };
}

function calculateCoreForAdult(
  annualIncome: Decimal,
  age: number,
  municipalityTaxRate: Decimal,
  municipality: Municipality2026,
  ruleSet: RuleSet
) {
  const basicDeduction = grundavdrag(annualIncome, age, ruleSet);
  const taxableEarnedIncome = taxableEarnedIncomeAfterBasicDeduction(annualIncome, age, ruleSet);
  const municipalIncomeTax = kommunalskatt(taxableEarnedIncome, {
    id: municipality.id,
    kommunalskattRate: municipality.kommunalskattRate,
    regionskattRate: municipality.regionskattRate
  });
  const stateIncomeTax = statligInkomstskatt(taxableEarnedIncome, age, ruleSet);
  const publicServiceFee = publicServiceAvgift(taxableEarnedIncome, age, ruleSet);
  const pensionFee = allmanPensionsavgift(annualIncome, ruleSet);
  const jobTaxCredit = jobbskatteavdrag(annualIncome, age, municipalityTaxRate, ruleSet, {
    basicDeductionAmount: basicDeduction.amount
  });
  const earnedIncomeReduction = forvarvsinkomstAvdrag(taxableEarnedIncome, ruleSet);

  return {
    auditEntries: [
      ...basicDeduction.auditEntries,
      buildMunicipalIncomeTaxAuditEntry(
        taxableEarnedIncome,
        municipalityTaxRate,
        municipality,
        municipalIncomeTax,
        ruleSet
      ),
      ...stateIncomeTax.auditEntries,
      ...publicServiceFee.auditEntries
    ],
    earnedIncomeReduction,
    generalPensionFeeReduction: pensionFee.reduction,
    jobTaxCredit,
    municipalIncomeTax,
    publicServiceFee: publicServiceFee.amount,
    stateIncomeTax: stateIncomeTax.amount,
    taxableEarnedIncome
  };
}

function buildMunicipalIncomeTaxAuditEntry(
  taxableEarnedIncome: Decimal,
  municipalityTaxRate: Decimal,
  municipality: Municipality2026,
  amount: Decimal,
  ruleSet: RuleSet
): AuditEntry {
  return {
    constants: [
      {
        name: `${municipality.id}.kommunalskattRate`,
        retrievedAt: municipality.source.retrievedAt,
        sourceUrl: municipality.source.url,
        value: municipality.kommunalskattRate
      },
      {
        name: `${municipality.id}.regionskattRate`,
        retrievedAt: municipality.source.retrievedAt,
        sourceUrl: municipality.source.url,
        value: municipality.regionskattRate
      }
    ],
    finalContribution: amount,
    inputs: {
      beskattningsbarForvarvsinkomst: taxableEarnedIncome.toString(),
      kommun: municipality.id
    },
    intermediateResult: taxableEarnedIncome.times(municipalityTaxRate),
    positionInReductionOrder: null,
    ruleId: "municipalIncomeTax",
    ruleVersion: ruleSet.version,
    step: "audit.municipalIncomeTax.taxableIncomeTimesRate"
  };
}

function aggregateReductionResults(
  ruleId: string,
  labelKey: string,
  reductions: ReductionResult[]
): ReductionResult {
  const calculated = sumSek(reductions.map((reduction) => reduction.calculatedBeforeTaxCapacityLimit));
  const usableAmount = sumSek(reductions.map((reduction) => reduction.usableAmount));
  const unusedAmount = sumSek(reductions.map((reduction) => reduction.unusedAmount));

  return {
    assumptions: [...new Set(reductions.flatMap((reduction) => reduction.assumptions))],
    auditEntries: reductions.flatMap((reduction) => reduction.auditEntries),
    breakdown: {},
    calculatedBeforeTaxCapacityLimit: calculated,
    labelKey,
    locked: reductions.every((reduction) => reduction.locked),
    requiredInputAmount: sumSek(reductions.map((reduction) => reduction.requiredInputAmount)),
    ruleId,
    simplified: reductions.some((reduction) => reduction.simplified),
    theoreticalMax: sumSek(reductions.map((reduction) => reduction.theoreticalMax)),
    unusedAmount,
    usableAmount,
    verificationStatus: reductions.some((reduction) => reduction.verificationStatus === "unverified")
      ? "unverified"
      : reductions.some((reduction) => reduction.verificationStatus === "simplified")
        ? "simplified"
        : "verified",
    warnings: [...new Set(reductions.flatMap((reduction) => reduction.warnings))]
  };
}

function toReductionInput(reduction: ReductionResult): ReductionInput {
  const category = orderedReductionCategories[reduction.ruleId];

  if (!category) {
    throw new Error(`Missing reduction order category for ${reduction.ruleId}`);
  }

  return {
    category,
    generatedAmount: reduction.calculatedBeforeTaxCapacityLimit,
    id: reduction.ruleId,
    theoreticalMax: reduction.theoreticalMax
  };
}

function buildCombinedCapitalDeficitInput(
  interest: ReductionResult,
  investor: ReductionResult
): ReductionInput {
  const generatedAmount = interest.calculatedBeforeTaxCapacityLimit.plus(
    investor.calculatedBeforeTaxCapacityLimit
  );

  return {
    category: "capitalDeficit",
    generatedAmount,
    id: "capitalDeficitCombined",
    theoreticalMax: interest.theoreticalMax.plus(investor.theoreticalMax)
  };
}

function applySharedCapitalDeficitCapacity(
  reductions: [ReductionResult, ReductionResult],
  applied: AppliedReduction | undefined
): [ReductionResult, ReductionResult] {
  if (!applied) {
    return reductions;
  }

  const totalGenerated = sumSek(
    reductions.map((reduction) => reduction.calculatedBeforeTaxCapacityLimit)
  );

  if (totalGenerated.equals(0)) {
    return reductions.map((reduction) => ({
      ...reduction,
      unusedAmount: zeroSek(),
      usableAmount: zeroSek()
    })) as [ReductionResult, ReductionResult];
  }

  let allocatedUsable = zeroSek();
  const allocated = reductions.map((reduction, index) => {
    const generated = reduction.calculatedBeforeTaxCapacityLimit;
    const remainingUsable = decimalMax(applied.usableAmount.minus(allocatedUsable), zeroSek());
    const usableAmount =
      index === reductions.length - 1
        ? decimalMin(generated, remainingUsable)
        : decimalMin(generated, applied.usableAmount.times(generated).dividedBy(totalGenerated));
    allocatedUsable = allocatedUsable.plus(usableAmount);
    const unusedAmount = generated.minus(usableAmount);

    return {
      ...reduction,
      unusedAmount,
      usableAmount,
      warnings: unusedAmount.greaterThan(0)
        ? [...reduction.warnings, "warning.reductionOrder.insufficientTaxCapacity"]
        : reduction.warnings
    };
  });

  return allocated as [ReductionResult, ReductionResult];
}

function applyReductionOrder(
  reduction: ReductionResult,
  reductionOrder: ReductionOrderResult
): ReductionResult {
  const applied = reductionOrder.reductions.find((entry) => entry.id === reduction.ruleId);

  if (!applied) {
    return reduction;
  }

  return {
    ...reduction,
    unusedAmount: applied.unusedAmount,
    usableAmount: applied.usableAmount,
    warnings: applied.unusedAmount.greaterThan(0)
      ? [...reduction.warnings, "warning.reductionOrder.insufficientTaxCapacity"]
      : reduction.warnings
  };
}

function decimalMin(first: Decimal, second: Decimal) {
  return first.lessThan(second) ? first : second;
}

function decimalMax(first: Decimal, second: Decimal) {
  return first.greaterThan(second) ? first : second;
}

function getVerifiedMunicipality(id: string) {
  const municipality = getMunicipality2026(id);

  if (!municipality || !municipality.publicDropdown || municipality.verificationStatus !== "verified") {
    throw new Error(`Municipality is not verified for public calculation: ${id}`);
  }

  return municipality;
}

function validateAdults(adults: number) {
  if (!Number.isInteger(adults) || adults < 1) {
    throw new Error("adults must be a positive integer");
  }

  return adults;
}

function getAnnualIncomesForAdults(scenario: ScenarioInput, adults: number) {
  if (scenario.adultMonthlyIncomesSek) {
    if (scenario.adultMonthlyIncomesSek.length !== adults) {
      throw new Error("adultMonthlyIncomesSek length must equal adults");
    }

    return scenario.adultMonthlyIncomesSek.map((monthlyIncome) =>
      nonNegativeSek(monthlyIncome).times(12)
    );
  }

  const monthlyIncome = nonNegativeSek(scenario.monthlyEmploymentIncomeSek ?? 0);

  return Array.from({ length: adults }, () => monthlyIncome.times(12));
}
