import { spawnSync } from "node:child_process";
import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";
import { municipalities2026 } from "../data/municipalities_2026";
import { taxRules2026 } from "../data/tax_rules_2026";
import { allmanPensionsavgift } from "./allmanPensionsavgift";
import { calculateScenario, type ScenarioInput } from "./calculateScenario";
import { forvarvsinkomstAvdrag } from "./forvarvsinkomstAvdrag";
import { gronTeknik } from "./greenTech";
import { grundavdrag } from "./grundavdrag";
import { investeraravdrag } from "./investeraravdrag";
import { jobbskatteavdrag } from "./jobbskatteavdrag";
import { publicServiceAvgift } from "./publicServiceAvgift";
import { ranteAvdragForHousehold } from "./ranteAvdrag";
import { regionalSkattereduktion } from "./regionalSkattereduktion";
import { rotRut } from "./rotRut";
import { statligInkomstskatt } from "./statligInkomstskatt";

type CrossCase =
  | {
      kind: "rotRut";
      rotLabourCost: number;
      rutLabourCost: number;
      adults: number;
      housingType: "rental" | "condominium" | "house";
    }
  | {
      kind: "greenTech";
      solarCost: number;
      batteryCost: number;
      chargingPointCost: number;
      existingSolar: boolean;
      adults: number;
      housingType: "rental" | "condominium" | "house";
    }
  | {
      kind: "investor";
      qualifiedInvestment: number;
      adults: number;
      investmentSplits?: number[];
    }
  | {
      kind: "interestHousehold";
      mortgageAmount: number;
      interestRate: string;
      otherCapitalExpenses: number;
      annualCapitalIncome: number;
      adults: number;
    }
  | { kind: "stateIncomeTax"; taxableIncome: number }
  | { kind: "publicService"; taxableIncome: number }
  | { kind: "generalPensionFee"; income: number }
  | { kind: "basicDeduction"; income: number; age: number }
  | {
      kind: "jobTaxCredit";
      income: number;
      age: number;
      kommunalIncomeTaxRate: string;
    }
  | { kind: "earnedIncomeReduction"; taxableIncome: number }
  | {
      kind: "regionalTaxReduction";
      eligible: boolean;
      adults: number;
      municipalTax: number;
    }
  | ({
      kind: "fullScenario";
      adultMonthlyIncomesSek?: number[];
      kommunalskattRate: string;
      regionskattRate: string;
      regionalTaxReductionEligible: boolean;
    } & ScenarioInput);

type CrossResult = Record<string, string>;

describe("Python cross-validation", () => {
  it("matches the TypeScript implementation for 1,000 deterministic cases", () => {
    const cases = buildCases(1000);
    const pythonResults = runPythonReference(cases);

    cases.forEach((crossCase, index) => {
      const expected = pythonResults[index];
      const actual = calculateInTypeScript(crossCase);

      expect(actual, `case ${index} ${crossCase.kind}`).toEqual(expected);
    });
  });
});

function buildCases(count: number): CrossCase[] {
  const cases: CrossCase[] = [];
  let seed = 1337;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const int = (max: number) => Math.floor(next() * (max + 1));
  const adults = () => (next() < 0.5 ? 1 : 2);
  const housing = (): "rental" | "condominium" | "house" => {
    const options = ["rental", "condominium", "house"] as const;
    return options[int(2)];
  };
  const scenarioMunicipalities = municipalities2026.filter((municipality) =>
    [
      "stockholm",
      "goteborg",
      "kiruna",
      "tranas",
      "habo-uppsala",
      "ostersund",
      "osteraker",
      "dorotea"
    ].includes(municipality.id)
  );

  while (cases.length < count) {
    const selector = cases.length % 12;
    if (selector === 0) {
      cases.push({
        adults: adults(),
        housingType: housing(),
        kind: "rotRut",
        rotLabourCost: int(500000),
        rutLabourCost: int(500000)
      });
    } else if (selector === 1) {
      cases.push({
        adults: adults(),
        batteryCost: int(500000),
        chargingPointCost: int(500000),
        existingSolar: next() < 0.5,
        housingType: housing(),
        kind: "greenTech",
        solarCost: int(500000)
      });
    } else if (selector === 2) {
      const adultCount = adults();
      const investment = int(3000000);
      cases.push({
        adults: adultCount,
        kind: "investor",
        qualifiedInvestment: investment
      });
    } else if (selector === 3) {
      cases.push({
        adults: adults(),
        annualCapitalIncome: int(400000),
        interestRate: (int(8) / 100).toFixed(2),
        kind: "interestHousehold",
        mortgageAmount: int(10000000),
        otherCapitalExpenses: int(100000)
      });
    } else if (selector === 4) {
      cases.push({ kind: "stateIncomeTax", taxableIncome: int(1500000) });
    } else if (selector === 5) {
      cases.push({ kind: "publicService", taxableIncome: int(250000) });
    } else if (selector === 6) {
      cases.push({ income: int(1500000), kind: "generalPensionFee" });
    } else if (selector === 7) {
      cases.push({
        age: next() < 0.8 ? 35 : 67,
        income: int(2000000),
        kind: "basicDeduction"
      });
    } else if (selector === 8) {
      cases.push({
        age: next() < 0.8 ? 35 : 67,
        income: int(2000000),
        kind: "jobTaxCredit",
        kommunalIncomeTaxRate: ["0.3025", "0.3284", "0.3459"][int(2)]
      });
    } else if (selector === 9) {
      cases.push({ kind: "earnedIncomeReduction", taxableIncome: int(1000000) });
    } else if (selector === 10) {
      cases.push({
        adults: adults(),
        eligible: next() < 0.4,
        kind: "regionalTaxReduction",
        municipalTax: int(300000)
      });
    } else {
      const municipality = scenarioMunicipalities[int(scenarioMunicipalities.length - 1)];
      const adultCount = adults();
      const monthlyEmploymentIncomeSek = int(140000);
      const separateIncomePatch =
        adultCount === 2 && next() < 0.5
          ? { adultMonthlyIncomesSek: [int(140000), int(140000)] }
          : {};
      cases.push({
        adults: adultCount,
        age: next() < 0.78 ? 35 : 67,
        annualCapitalIncomeSek: int(300000),
        availableInvestableCapitalSek: int(3000000),
        batteryCostSek: int(300000),
        chargingPointCostSek: int(200000),
        existingSolar: next() < 0.5,
        housingType: housing(),
        id: `cross-${cases.length}`,
        kind: "fullScenario",
        kommunalskattRate: municipality.kommunalskattRate,
        labelKey: "preset.medianApartment",
        monthlyEmploymentIncomeSek,
        mortgageAmountSek: int(10000000),
        mortgageInterestRate: (int(800) / 10000).toFixed(4),
        municipalityId: municipality.id,
        otherCapitalExpensesSek: int(100000),
        propertyAssessmentValueSek: int(5000000),
        qualifiedInvestmentSek: int(3000000),
        regionalTaxReductionEligible: municipality.regionalTaxReductionEligible,
        regionskattRate: municipality.regionskattRate,
        rotLabourCostSek: int(400000),
        rutLabourCostSek: int(300000),
        solarCostSek: int(400000),
        ...separateIncomePatch
      });
    }
  }

  return cases;
}

function runPythonReference(cases: CrossCase[]): CrossResult[] {
  const payload = JSON.stringify({ cases });
  const commands =
    process.platform === "win32"
      ? [
          { args: ["reference/python/calc.py"], command: "py" },
          { args: ["reference/python/calc.py"], command: "python" }
        ]
      : [
          { args: ["reference/python/calc.py"], command: "python3" },
          { args: ["reference/python/calc.py"], command: "python" }
        ];

  for (const command of commands) {
    const result = spawnSync(command.command, command.args, {
      encoding: "utf8",
      input: payload
    });

    if (result.status === 0) {
      return parsePythonResults(result.stdout);
    }
  }

  throw new Error("Python reference implementation could not be executed");
}

function parsePythonResults(stdout: string): CrossResult[] {
  const parsed: unknown = JSON.parse(stdout);

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("results" in parsed) ||
    !Array.isArray(parsed.results)
  ) {
    throw new Error("Python reference returned an invalid payload");
  }

  return parsed.results.map((entry: unknown) => {
    if (!isRecord(entry)) {
      throw new Error("Python reference returned an invalid result entry");
    }

    const output: CrossResult = {};
    for (const [key, value] of Object.entries(entry)) {
      if (typeof value !== "string") {
        throw new Error(`Python reference returned non-string value for ${key}`);
      }
      output[key] = normalize(value);
    }

    return output;
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function calculateInTypeScript(crossCase: CrossCase): CrossResult {
  if (crossCase.kind === "rotRut") {
    const result = rotRut(crossCase.rotLabourCost, crossCase.rutLabourCost, taxRules2026, {
      adults: crossCase.adults,
      housingType: crossCase.housingType
    });

    return {
      rotReduction: normalize(result.breakdown.rotReduction.toString()),
      rutReduction: normalize(result.breakdown.rutReduction.toString()),
      total: normalize(result.calculatedBeforeTaxCapacityLimit.toString())
    };
  }

  if (crossCase.kind === "greenTech") {
    const result = gronTeknik(crossCase, taxRules2026, {
      adults: crossCase.adults,
      housingType: crossCase.housingType
    });

    return {
      batteryReduction: normalize(result.breakdown.batteryReduction.toString()),
      chargingPointReduction: normalize(result.breakdown.chargingPointReduction.toString()),
      solarReduction: normalize(result.breakdown.solarReduction.toString()),
      total: normalize(result.calculatedBeforeTaxCapacityLimit.toString())
    };
  }

  if (crossCase.kind === "investor") {
    const context =
      crossCase.investmentSplits === undefined
        ? { adults: crossCase.adults }
        : { adults: crossCase.adults, investmentSplits: crossCase.investmentSplits };
    const result = investeraravdrag(crossCase.qualifiedInvestment, taxRules2026, context);

    return {
      cappedInvestment: normalize(result.breakdown.cappedInvestment.toString()),
      deductionBase: normalize(result.breakdown.deductionBase.toString()),
      total: normalize(result.calculatedBeforeTaxCapacityLimit.toString())
    };
  }

  if (crossCase.kind === "interestHousehold") {
    const result = ranteAvdragForHousehold(crossCase, taxRules2026, crossCase.adults);

    return {
      deficit: normalize(result.breakdown.deficit.toString()),
      total: normalize(result.calculatedBeforeTaxCapacityLimit.toString())
    };
  }

  if (crossCase.kind === "stateIncomeTax") {
    return {
      total: normalize(statligInkomstskatt(crossCase.taxableIncome, 35, taxRules2026).amount.toString())
    };
  }

  if (crossCase.kind === "publicService") {
    return {
      total: normalize(publicServiceAvgift(crossCase.taxableIncome, 35, taxRules2026).amount.toString())
    };
  }

  if (crossCase.kind === "generalPensionFee") {
    return {
      fee: normalize(allmanPensionsavgift(crossCase.income, taxRules2026).fee.toString()),
      reduction: normalize(
        allmanPensionsavgift(crossCase.income, taxRules2026).reduction.calculatedBeforeTaxCapacityLimit.toString()
      )
    };
  }

  if (crossCase.kind === "basicDeduction") {
    return {
      amount: normalize(grundavdrag(crossCase.income, crossCase.age, taxRules2026).amount.toString())
    };
  }

  if (crossCase.kind === "jobTaxCredit") {
    return {
      total: normalize(
        jobbskatteavdrag(
          crossCase.income,
          crossCase.age,
          crossCase.kommunalIncomeTaxRate,
          taxRules2026
        ).calculatedBeforeTaxCapacityLimit.toString()
      )
    };
  }

  if (crossCase.kind === "earnedIncomeReduction") {
    return {
      total: normalize(
        forvarvsinkomstAvdrag(
          crossCase.taxableIncome,
          taxRules2026
        ).calculatedBeforeTaxCapacityLimit.toString()
      )
    };
  }

  if (crossCase.kind === "regionalTaxReduction") {
    return {
      total: normalize(
        regionalSkattereduktion(
          crossCase.eligible,
          crossCase.adults,
          crossCase.municipalTax,
          taxRules2026
        ).calculatedBeforeTaxCapacityLimit.toString()
      )
    };
  }

  const result = calculateScenario(crossCase, taxRules2026);
  const reductions = Object.fromEntries(
    result.reductions.map((reduction) => [reduction.ruleId, reduction])
  );

  return {
    annualEmploymentIncome: normalize(result.annualEmploymentIncome.toString()),
    capitalDeficitUsable: normalize(reductions.capitalDeficit.usableAmount.toString()),
    earnedIncomeReductionUsable: normalize(
      reductions.earnedIncomeReduction.usableAmount.toString()
    ),
    generalPensionFeeUsable: normalize(
      reductions.generalPensionFeeReduction.usableAmount.toString()
    ),
    greenTechUsable: normalize(reductions.greenTech.usableAmount.toString()),
    investorUsable: normalize(reductions.investor.usableAmount.toString()),
    jobTaxCreditUsable: normalize(reductions.jobTaxCredit.usableAmount.toString()),
    municipalIncomeTax: normalize(result.taxPool.municipalIncomeTax.toString()),
    propertyFee: normalize(result.taxPool.propertyFee.toString()),
    publicServiceFee: normalize(result.taxPool.publicServiceFee.toString()),
    regionalTaxReductionUsable: normalize(
      reductions.regionalTaxReduction.usableAmount.toString()
    ),
    rotRutUsable: normalize(reductions.rotRut.usableAmount.toString()),
    stateIncomeTax: normalize(result.taxPool.stateIncomeTax.toString()),
    taxableEarnedIncome: normalize(result.taxableEarnedIncome.toString()),
    totalGeneratedReduction: normalize(result.totalGeneratedReduction.toString()),
    totalReducibleTax: normalize(result.taxPool.totalReducibleTax.toString()),
    totalUnusedReduction: normalize(result.totalUnusedReduction.toString()),
    totalUsableReduction: normalize(result.totalUsableReduction.toString())
  };
}

function normalize(value: string) {
  const normalized = new Decimal(value)
    .toDecimalPlaces(2)
    .toString()
    .replace(/(\.\d*?[1-9])0+$/, "$1")
    .replace(/\.0+$/, "");
  return normalized === "-0" ? "0" : normalized;
}
