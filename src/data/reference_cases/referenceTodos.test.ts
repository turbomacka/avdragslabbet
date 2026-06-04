import { describe, it } from "vitest";
import { expect } from "vitest";

import { referenceCaptureBacklog } from "./captureBacklog";
import captures from "./skatteverketApiScenarios2026.json";

describe("Skatteverket reference capture backlog", () => {
  it.each(referenceCaptureBacklog)(
    "$title has automated Skatteverket reference captures",
    (captureGroup) => {
      const capturedCount = captures.cases.filter(
        (referenceCase) => referenceCase.groupId === captureGroup.id
      ).length;

      expect(capturedCount).toBeGreaterThanOrEqual(captureGroup.minimumCases);
    }
  );
});
