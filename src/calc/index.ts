import { taxRules2026 } from "../data/tax_rules_2026";
import { getLanguageDirection as getConfiguredLanguageDirection } from "../i18n/publicLanguages";
import type { SupportedLanguageCode } from "../i18n/types";
import { gronTeknik } from "./greenTech";
import { investeraravdrag } from "./investeraravdrag";
import { jobbskatteavdrag } from "./jobbskatteavdrag";
import { minSek, maxSek, nonNegativeSek, zeroSek } from "./money";
import { ranteAvdragForHousehold } from "./ranteAvdrag";
import { rotRut } from "./rotRut";

export type RotRutFacitInput = {
  adults: number;
  rotEligibleCost: number;
  rutEligibleCost: number;
};

export type GreenTechFacitInput = {
  adults: number;
  solarCost: number;
  batteryCost: number;
  chargerCost: number;
};

export type InvestorFacitInput = {
  adults: number;
  qualifiedInvestmentAmount: number;
};

export type InterestFacitInput = {
  adults: number;
  mortgageAmount: number;
  mortgageInterestRate: number;
};

export type JobTaxCreditFacitInput = {
  age: number;
  monthlyIncome: number;
};

export type TaxCapacityFacitResult = {
  usable: number;
  unused: number;
  warning: boolean;
};

export function calcRotRut(input: RotRutFacitInput) {
  return toNumber(
    rotRut(input.rotEligibleCost, input.rutEligibleCost, taxRules2026, {
      adults: input.adults,
      housingType: "house"
    }).calculatedBeforeTaxCapacityLimit
  );
}

export function calcGreenTech(input: GreenTechFacitInput) {
  return toNumber(
    gronTeknik(
      {
        batteryCost: input.batteryCost,
        chargingPointCost: input.chargerCost,
        existingSolar: input.batteryCost > 0,
        solarCost: input.solarCost
      },
      taxRules2026,
      {
        adults: input.adults,
        housingType: "house"
      }
    ).calculatedBeforeTaxCapacityLimit
  );
}

export function calcInvestorDeduction(input: InvestorFacitInput) {
  return toNumber(
    investeraravdrag(input.qualifiedInvestmentAmount, taxRules2026, {
      adults: input.adults
    }).calculatedBeforeTaxCapacityLimit
  );
}

export function calcInterestDeduction(input: InterestFacitInput) {
  return toNumber(
    ranteAvdragForHousehold(
      {
        interestRate: input.mortgageInterestRate,
        mortgageAmount: input.mortgageAmount
      },
      taxRules2026,
      input.adults
    ).calculatedBeforeTaxCapacityLimit
  );
}

export function calcJobTaxCredit(input: JobTaxCreditFacitInput) {
  return toNumber(
    jobbskatteavdrag(nonNegativeSek(input.monthlyIncome).times(12), input.age, "0.32", taxRules2026)
      .calculatedBeforeTaxCapacityLimit
  );
}

export function applyTaxCapacity(
  generated: number,
  taxCapacity: number
): TaxCapacityFacitResult {
  const generatedAmount = nonNegativeSek(generated);
  const taxCapacityAmount = nonNegativeSek(taxCapacity);
  const usable = minSek(generatedAmount, taxCapacityAmount);
  const unused = maxSek(generatedAmount.minus(usable), zeroSek());

  return {
    unused: toNumber(unused),
    usable: toNumber(usable),
    warning: unused.greaterThan(0)
  };
}

export function getLanguageDirection(languageCode: string) {
  return getConfiguredLanguageDirection(languageCode as SupportedLanguageCode);
}

function toNumber(value: { toString: () => string }) {
  return Number(value.toString());
}
