import { describe, expect, it } from "vitest";
import { getPublicOccupationPresets, occupationPresets } from "./occupations";

describe("occupationPresets", () => {
  it("contains a small verified SCB-backed starter set", () => {
    expect(getPublicOccupationPresets().map((occupation) => occupation.id)).toEqual([
      "medianSweden",
      "underskoterska",
      "grundskollarare",
      "gymnasielarare",
      "sjukskoterska",
      "systemutvecklare",
      "polis",
      "civilingenjor",
      "itKonsult",
      "universitetslektor",
      "professor"
    ]);
  });

  it.each([
    ["polis", 43300],
    ["civilingenjor", 53800],
    ["itKonsult", 54900],
    ["universitetslektor", 55400],
    ["professor", 76700]
  ] as const)("uses SCB 2025 median monthly salary for %s", (id, expectedSalary) => {
    const occupation = occupationPresets.find((candidate) => candidate.id === id);

    expect(occupation?.monthlyMedianSalary).toBe(expectedSalary);
    expect(occupation?.isMedianOrApproximation).toBe("median");
    expect(occupation?.verificationStatus).toBe("verified");
    expect(occupation?.source.name).toContain("SCB");
  });

  it("keeps illustrative high income out of public occupation medians", () => {
    const highIncome = occupationPresets.find(
      (occupation) => occupation.id === "highIncome2m"
    );

    expect(highIncome?.verificationStatus).toBe("simplified");
    expect(getPublicOccupationPresets()).not.toContain(highIncome);
  });
});
