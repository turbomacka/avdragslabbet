import { describe, expect, it } from "vitest";

import { referenceCaptureBacklog } from "./captureBacklog";

const expectedCaptureGroupIds = [
  "rotRut",
  "greenTech",
  "investeraravdrag",
  "ranteAvdrag",
  "grundavdrag",
  "jobbskatteavdrag",
  "forvarvsinkomstAvdrag",
  "regionalSkattereduktion",
  "fastighetsavgift",
  "calculateScenario"
] as const;

describe("reference capture backlog", () => {
  it("tracks the ten intentional Skatteverket capture groups", () => {
    expect(referenceCaptureBacklog.map((group) => group.id)).toEqual(
      expectedCaptureGroupIds
    );
  });

  it("has concrete inputs and primary Skatteverket sources for every pending case", () => {
    for (const group of referenceCaptureBacklog) {
      expect(group.cases.length).toBeGreaterThanOrEqual(group.minimumCases);
      expect(group.minimumCases).toBeGreaterThanOrEqual(3);
      expect(group.sourceUrls.length).toBeGreaterThan(0);

      for (const sourceUrl of group.sourceUrls) {
        const host = new URL(sourceUrl).hostname;
        expect(host.endsWith("skatteverket.se")).toBe(true);
      }

      for (const referenceCase of group.cases) {
        expect(Object.keys(referenceCase.inputs).length).toBeGreaterThan(0);
        expect(referenceCase.expected).toBeNull();
        expect(referenceCase.captureDate).toBeNull();
      }
    }
  });

  it("keeps capture group ids and case ids unique", () => {
    const groupIds = referenceCaptureBacklog.map((group) => group.id);
    const caseIds = referenceCaptureBacklog.flatMap((group) =>
      group.cases.map((referenceCase) => referenceCase.id)
    );

    expect(new Set(groupIds).size).toBe(groupIds.length);
    expect(new Set(caseIds).size).toBe(caseIds.length);
  });
});
