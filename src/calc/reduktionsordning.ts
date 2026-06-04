import type Decimal from "decimal.js";
import { maxSek, nonNegativeSek, zeroSek } from "./money";

export type ReductionCategory =
  | "sicknessActivityCompensation"
  | "earnedIncome"
  | "jobTaxCredit"
  | "generalPensionFee"
  | "regionalTaxReduction"
  | "seafarerIncome"
  | "capitalDeficit"
  | "rotRut"
  | "gift"
  | "greenTech"
  | "unemploymentFundFee";

export type ReductionPool = "fullTaxPool" | "incomeTaxOnly" | "municipalTaxOnly";

export type ReductionInput = {
  id: string;
  category: ReductionCategory;
  generatedAmount: Decimal.Value;
  theoreticalMax: Decimal.Value;
  pool?: ReductionPool;
};

export type AppliedReduction = Omit<ReductionInput, "generatedAmount" | "theoreticalMax"> & {
  order: number;
  generatedAmount: Decimal;
  theoreticalMax: Decimal;
  usableAmount: Decimal;
  unusedAmount: Decimal;
};

export type TaxPoolInput = {
  totalTax: Decimal.Value;
  incomeTax?: Decimal.Value;
  municipalTax: Decimal.Value;
};

export type ReductionOrderResult = {
  reductions: AppliedReduction[];
  totalUsableReduction: Decimal;
  totalUnusedReduction: Decimal;
  remainingTotalTax: Decimal;
  remainingMunicipalTax: Decimal;
  warnings: string[];
};

const categoryOrder: Record<ReductionCategory, number> = {
  sicknessActivityCompensation: 4,
  earnedIncome: 5,
  jobTaxCredit: 3,
  generalPensionFee: 2,
  regionalTaxReduction: 6,
  seafarerIncome: 1,
  capitalDeficit: 7,
  rotRut: 8,
  gift: 10,
  greenTech: 9,
  unemploymentFundFee: 11
};

const defaultPoolByCategory: Record<ReductionCategory, ReductionPool> = {
  sicknessActivityCompensation: "fullTaxPool",
  earnedIncome: "municipalTaxOnly",
  jobTaxCredit: "municipalTaxOnly",
  generalPensionFee: "incomeTaxOnly",
  regionalTaxReduction: "municipalTaxOnly",
  seafarerIncome: "fullTaxPool",
  capitalDeficit: "fullTaxPool",
  rotRut: "fullTaxPool",
  gift: "fullTaxPool",
  greenTech: "fullTaxPool",
  unemploymentFundFee: "fullTaxPool"
};

export function reduktionsordning(
  reductions: ReductionInput[],
  taxPool: TaxPoolInput
): ReductionOrderResult {
  let remainingTotalTax = nonNegativeSek(taxPool.totalTax);
  let remainingIncomeTax = nonNegativeSek(taxPool.incomeTax ?? taxPool.totalTax);
  let remainingMunicipalTax = nonNegativeSek(taxPool.municipalTax);
  const applied: AppliedReduction[] = [];

  for (const reduction of [...reductions].sort(compareReductionOrder)) {
    const generated = nonNegativeSek(reduction.generatedAmount);
    const theoreticalMax = nonNegativeSek(reduction.theoreticalMax);
    const cappedGenerated = generated.lessThan(theoreticalMax) ? generated : theoreticalMax;
    const pool = reduction.pool ?? defaultPoolByCategory[reduction.category];
    const availablePool = getAvailablePool(
      pool,
      remainingTotalTax,
      remainingIncomeTax,
      remainingMunicipalTax
    );
    const usableAmount = DecimalMin(cappedGenerated, availablePool);
    const unusedAmount = maxSek(cappedGenerated.minus(usableAmount), zeroSek());

    remainingTotalTax = maxSek(remainingTotalTax.minus(usableAmount), zeroSek());
    if (pool === "incomeTaxOnly" || pool === "municipalTaxOnly") {
      remainingIncomeTax = maxSek(remainingIncomeTax.minus(usableAmount), zeroSek());
    } else {
      remainingIncomeTax = maxSek(remainingIncomeTax.minus(usableAmount), zeroSek());
    }
    if (pool === "municipalTaxOnly") {
      remainingMunicipalTax = maxSek(remainingMunicipalTax.minus(usableAmount), zeroSek());
    } else {
      remainingMunicipalTax = maxSek(remainingMunicipalTax.minus(usableAmount), zeroSek());
    }

    applied.push({
      ...reduction,
      generatedAmount: cappedGenerated,
      order: categoryOrder[reduction.category],
      theoreticalMax,
      unusedAmount,
      usableAmount
    });
  }

  const totalUsableReduction = applied.reduce(
    (sum, reduction) => sum.plus(reduction.usableAmount),
    zeroSek()
  );
  const totalUnusedReduction = applied.reduce(
    (sum, reduction) => sum.plus(reduction.unusedAmount),
    zeroSek()
  );

  return {
    reductions: applied,
    remainingMunicipalTax,
    remainingTotalTax,
    totalUnusedReduction,
    totalUsableReduction,
    warnings: totalUnusedReduction.greaterThan(0)
      ? ["warning.reductionOrder.insufficientTaxCapacity"]
      : []
  };
}

function compareReductionOrder(left: ReductionInput, right: ReductionInput) {
  return categoryOrder[left.category] - categoryOrder[right.category];
}

function DecimalMin(first: Decimal, second: Decimal) {
  return first.lessThan(second) ? first : second;
}

function getAvailablePool(
  pool: ReductionPool,
  remainingTotalTax: Decimal,
  remainingIncomeTax: Decimal,
  remainingMunicipalTax: Decimal
) {
  if (pool === "municipalTaxOnly") {
    return DecimalMin(DecimalMin(remainingMunicipalTax, remainingIncomeTax), remainingTotalTax);
  }

  if (pool === "incomeTaxOnly") {
    return DecimalMin(remainingIncomeTax, remainingTotalTax);
  }

  return remainingTotalTax;
}
