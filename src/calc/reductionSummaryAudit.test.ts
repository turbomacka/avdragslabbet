import { describe, expect, it } from "vitest";
import { calculateScenario } from "./calculateScenario";
import { buildReductionSummaryAuditResult } from "./reductionSummaryAudit";
import { customScenarioStart } from "../data/scenarioPresets";
import { taxRules2026 } from "../data/tax_rules_2026";

describe("buildReductionSummaryAuditResult", () => {
  it("summarizes generated, usable, and unused reductions with an audit entry", () => {
    const result = calculateScenario(customScenarioStart, taxRules2026);
    const summary = buildReductionSummaryAuditResult(result);

    expect(summary.ruleId).toBe("allReductions");
    expect(summary.labelKey).toBe("summary.reductionsTitle");
    expect(summary.descriptionKey).toBe("summary.auditExplanation");
    expect(summary.calculatedBeforeTaxCapacityLimit.equals(result.totalGeneratedReduction)).toBe(
      true
    );
    expect(summary.usableAmount.equals(result.totalUsableReduction)).toBe(true);
    expect(summary.unusedAmount.equals(result.totalUnusedReduction)).toBe(true);
    expect(summary.auditEntries[0]?.ruleId).toBe("allReductions");
    expect(summary.auditEntries[0]?.positionInReductionOrder).toBeNull();
    expect(Object.keys(summary.breakdown)).toEqual(
      expect.arrayContaining(result.reductions.map((reduction) => reduction.ruleId))
    );
  });
});
