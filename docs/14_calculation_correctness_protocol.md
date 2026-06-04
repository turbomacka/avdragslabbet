# Calculation correctness protocol

## Why this document exists

Avdragslabbet is civic information. A wrong number is not a bug — it is a credibility-destroying event. This document is the formal protocol that every calculation must satisfy before it is shown to a public user.

If a calculation cannot pass this protocol, it is hidden from the UI until it can.

## The five gates

A calculation passes only if it satisfies all five gates:

### Gate 1: Sourced constants

Every numerical constant used in the calculation must be defined in a rule file with:

- `value`
- `unit` (`"SEK"`, `"percentage"`, `"ratio"`)
- `effectiveFrom` (ISO date)
- `effectiveTo` (ISO date or null)
- `source` (URL to a primary source: Skatteverket, regeringen.se, riksdagen.se, SCB; or a statute reference)
- `verificationStatus` (`"verified"` only — `"unverified"` and `"simplified"` rules cannot be shown publicly without a banner)
- `retrievedAt` (ISO date)

If a constant has `verificationStatus: "unverified"`, the calculation must not produce a public output. It may run in development with a clear "UNVERIFIED" banner.

### Gate 2: Pure function

The calculation must be a pure function:

```typescript
function calculate(input: ScenarioInput, rules: RuleSet): CalculationResult
```

No side effects. No reading from the DOM. No use of `Date.now()` or `Math.random()`. Determinism is non-negotiable.

The function must use `decimal.js` (or equivalent) for all monetary arithmetic. JavaScript native `number` is forbidden for SEK amounts at any step where multiplication or division occurs.

### Gate 3: Unit tests, property tests, and reference cases

Each calculation function must have:

- **Unit tests**: at least one test per branch of the function, at least 5 tests per function.
- **Property tests** (fast-check or equivalent) verifying the invariants listed in `docs/07_testing_strategy.md`.
- **Reference cases**: at least three captured outputs from Skatteverket's "Räkna ut din skatt" tool (https://www.skatteverket.se/raknautdinskatt) covering low, medium, and high income or low, medium, and high input ranges. Stored in `src/data/reference_cases/<calc>/`.

Test tolerance: ≤ 1 SEK against Skatteverket's published values; ≤ 0,01 SEK against the reference implementation.

### Gate 4: Cross-validation against a reference implementation

A parallel implementation in `reference/python/` computes the same calculations using the same rule data.

A CI job (`npm run test:cross`) generates 1 000 random scenarios with fast-check, runs both implementations, and asserts equality within 0,01 SEK on every field.

If they disagree:

- Both implementations are suspect until reconciled
- The disagreement is logged with the input that triggered it
- A regression test is added with that exact input
- The CI build fails until resolved

Why Python? Because using a different language reduces the chance that the same bug exists in both. Python is suggested because its decimal library (`decimal.Decimal`) is mature and its tax-calculation idioms map well to readable code. Other languages are acceptable; the requirement is that it is genuinely different from TypeScript.

### Gate 5: Audit trail

Every monetary value rendered to the user must be reproducible from its audit trail alone.

The audit trail for a result includes:

1. The `ruleId` and `ruleVersion`
2. The list of constants used, each with `{ name, value, sourceUrl, retrievedAt }`
3. The user input values used
4. The intermediate calculation steps as an ordered list
5. The final result
6. The position in the reduction order, if applicable

If a developer cannot, looking at the audit trail of a result, recompute it by hand and arrive at the same number, the audit trail is incomplete and the calculation does not pass.

## Pre-launch checklist

Before the production Firebase target is deployed, every item below must be checked off:

- [ ] All rule files have `verificationStatus: "verified"` for any rule used in public output
- [ ] All five gates passed for every calculation in `src/calc/`
- [ ] `npm test` green
- [ ] `npm run test:reference` green (Skatteverket reference cases)
- [ ] `npm run test:cross` green (TypeScript vs reference implementation)
- [ ] `npm run test:i18n` green (translation key coverage)
- [ ] `npm run lint` green
- [ ] `npm run build` green
- [ ] Independent expert review of calculation engine recorded in decision log
- [ ] Native-speaker review for any locale unlocked for public release
- [ ] WCAG AA contrast and keyboard navigation pass
- [ ] Mobile usability test with at least 3 non-technical testers
- [ ] Audit trail accessible from every result card
- [ ] Assumptions page complete with omissions list
- [ ] Source page complete with every rule traceable

If any item is unchecked, public deployment is blocked.

## Updating rules

When a tax rule changes (annually, or mid-year):

1. Create a new rule entry with the new `effectiveFrom`
2. Set `effectiveTo` on the previous entry
3. Re-capture Skatteverket reference cases under the new rules
4. Update unit tests with new reference cases
5. Update assumptions and source pages
6. Re-run all five gates for affected calculations
7. Log the change in `docs/11_decision_log.md`

Do not edit existing rule entries in place. Always add new entries.

## Handling discovered bugs in production

If a bug in calculation correctness is found after public launch:

1. The bug is logged in `docs/11_decision_log.md` with date, scope, and severity
2. The affected calculations are immediately hidden behind a warning banner in production (feature flag)
3. A reference case capturing the failing scenario is added
4. The fix lands with all five gates re-passed
5. A user-facing note describes the issue, the fix, and which scenarios were affected, on the assumptions page

Transparency about errors is part of the product's credibility, not a threat to it.

## What this protocol is NOT

This protocol does not promise legal precision. The MVP is explicitly a pedagogical tool. Several aspects of Swedish tax law are deliberately simplified and labelled as such.

What this protocol promises is:

- Every number shown is reproducible
- Every number has a primary source
- Every number is verified against Skatteverket where possible
- Every simplification is documented and bounded
- No floating-point arithmetic surprises
- No invented constants
- No politically convenient rounding
- No drift between the model in someone's head and the model in the code

That is the standard a civic-information product must hold.
