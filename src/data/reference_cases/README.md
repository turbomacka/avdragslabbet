# Reference cases

This directory contains automated Skatteverket reference cases and the source backlog that defines the required coverage for each calculation group.

The ten reference groups are listed in `captureBacklog.ts`. The executable Skatteverket captures are stored in `skatteverketApiScenarios2026.json`; `referenceTodos.test.ts` now verifies that every group has at least the required number of captured cases.

Automated Skatteverket API captures can be refreshed with:

```powershell
npm run capture:skatteverket
```

The command calls the public calculation endpoint used by Skatteverkets `Räkna ut din skatt` e-service and writes `skatteverketApiScenarios2026.json`.

Current limitations: Skatteverket's endpoint accepts preliminary ROT/RUT and green technology reductions, so those cases validate tax-capacity application rather than labour-cost eligibility. Small-house property-fee references validate the rate up to the annual cap; above-cap behavior remains covered by unit tests against verified Skatteverket constants.
