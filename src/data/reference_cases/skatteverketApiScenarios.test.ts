import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";

import { calculateScenario, type ScenarioInput } from "../../calc/calculateScenario";
import { taxRules2026 } from "../tax_rules_2026";
import { referenceCaptureBacklog } from "./captureBacklog";
import captures from "./skatteverketApiScenarios2026.json";

type CapturedOutput = {
  guiText: string;
  operator: string | null;
  value: string;
};

type CapturedScenarioCase = {
  appScenario: ScenarioInput;
  groupId: string;
  id: string;
  outputs: Record<string, CapturedOutput>;
};

const fixture = captures as {
  apiEndpoint: string;
  cases: CapturedScenarioCase[];
  incomeYear: string;
  serviceUrl: string;
};

describe("Skatteverket API scenario references", () => {
  it("stores captured 2026 outputs from Skatteverket's public calculator endpoint", () => {
    expect(fixture.incomeYear).toBe("2026");
    expect(fixture.serviceUrl).toBe("https://www7.skatteverket.se/portal/rakna-ut-skatt");
    expect(fixture.apiEndpoint).toContain("skatteverket.se");
    expect(fixture.cases.length).toBeGreaterThanOrEqual(30);
  });

  it("covers every reference backlog group with at least the requested minimum", () => {
    for (const group of referenceCaptureBacklog) {
      const capturedCount = fixture.cases.filter((entry) => entry.groupId === group.id).length;

      expect(capturedCount, group.id).toBeGreaterThanOrEqual(group.minimumCases);
    }
  });

  it.each(fixture.cases)(
    "matches Skatteverket scenario reference $id for core public outputs",
    (referenceCase) => {
      const result = calculateScenario(referenceCase.appScenario, taxRules2026);

      expectDecimal(result.annualEmploymentIncome, referenceCase, "forvarvsinkomst");
      expectDecimal(result.taxableEarnedIncome, referenceCase, "beskattningsbarForvarvsinkomst");
      expectDecimal(result.taxPool.municipalIncomeTax, referenceCase, "kommunalInkomstskatt");
      expectDecimal(result.taxPool.stateIncomeTax, referenceCase, "statligInkomstskattForvarvsinkomst");
      expectDecimal(result.taxPool.propertyFee, referenceCase, "fastighetsavgift");
      expectDecimal(result.taxPool.publicServiceFee, referenceCase, "publicServiceAvgift");
      expectReduction(result, "generalPensionFeeReduction", referenceCase, "skattereduktionAllmanPensionsavgift");
      expectReduction(result, "jobTaxCredit", referenceCase, "skattereduktionArbetsinkomster");
      expectReduction(result, "earnedIncomeReduction", referenceCase, "skattereduktionForvarvsinkomst");
      expectReduction(result, "regionalTaxReduction", referenceCase, "regionalSkattederuktion");
      expectCapitalDeficitFamily(result, referenceCase, "skattereduktionUnderskottKapital");
      expectReduction(result, "rotRut", referenceCase, "skattereduktionRotRutarbete");
      expectReduction(result, "greenTech", referenceCase, "installationGronTeknik");
    }
  );
});

function expectReduction(
  result: ReturnType<typeof calculateScenario>,
  ruleId: string,
  referenceCase: CapturedScenarioCase,
  outputKey: string
) {
  const reduction = result.reductions.find((entry) => entry.ruleId === ruleId);
  expect(reduction?.usableAmount.toString() ?? "0").toBe(expectedValue(referenceCase, outputKey));
}

function expectCapitalDeficitFamily(
  result: ReturnType<typeof calculateScenario>,
  referenceCase: CapturedScenarioCase,
  outputKey: string
) {
  const total = result.reductions
    .filter((entry) => entry.ruleId === "capitalDeficit" || entry.ruleId === "investor")
    .reduce((sum, entry) => sum.plus(entry.usableAmount), new Decimal(0));

  expect(total.toString()).toBe(expectedValue(referenceCase, outputKey));
}

function expectDecimal(
  actual: Decimal,
  referenceCase: CapturedScenarioCase,
  outputKey: string
) {
  expect(actual.toString()).toBe(expectedValue(referenceCase, outputKey));
}

function expectedValue(referenceCase: CapturedScenarioCase, outputKey: string) {
  return normalizeSkatteverketNumber(referenceCase.outputs[outputKey]?.value ?? "0");
}

function normalizeSkatteverketNumber(value: string) {
  return value.replace(/\s/g, "").replace(",", ".");
}
