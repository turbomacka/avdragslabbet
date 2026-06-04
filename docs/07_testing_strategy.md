# Testing strategy

## Goal

The calculation engine must be reliable enough for public civic-information use.

The app is allowed to simplify tax rules, but it must never calculate inconsistently, hide assumptions, or produce numbers that differ from Skatteverket's published values under matching assumptions.

## Test taxonomy

The MVP has four test layers, all of which must pass before public launch:

1. **Unit tests** for every pure calculation function (Vitest)
2. **Property-based tests** for invariants (fast-check)
3. **Reference cases** against Skatteverket's "Räkna ut din skatt" tool and Skatteverket's published examples
4. **Cross-validation** between the TypeScript implementation and a reference implementation in another language (Python suggested)

Optional but recommended:

5. **End-to-end tests** with Playwright covering the main flows
6. **Visual regression tests** for result cards in both LTR and RTL

## Unit tests

Create unit tests for every calculation module. Coverage threshold: 95 % for `src/calc/**`.

Required test areas:

### Grundavdrag

- Annual income 100 000 → expected grundavdrag (verify against Skatteverket)
- Annual income 250 000 → expected
- Annual income 500 000 → expected
- Annual income 1 000 000 → expected
- Same income with förhöjt grundavdrag (age 66+)
- Negative income → 0

### Statlig inkomstskatt

- Income below brytpunkt → 0
- Income at brytpunkt → 0 (or near 0)
- Income above brytpunkt → 20 % × (beskattningsbar förvärvsinkomst − skiktgräns)
- Age 66+ uses different brytpunkt

### Kommunalskatt

- Stockholm 2026 rate × beskattningsbar inkomst
- Kiruna 2026 rate × beskattningsbar inkomst (highest in Sweden)
- Solna 2026 rate × beskattningsbar inkomst (low end)
- Demonstrate that same household has different reductions usable in different kommuner

### Jobbskatteavdrag

- At least 6 reference cases against Skatteverket's tool
- Cases must span monthly income from 15 000 to 80 000 SEK
- Cases must include age <66 and age 66+
- Cases must include high-tax and low-tax kommuner
- Verify that jobbskatteavdrag does not exceed kommunalskatt

### ROT/RUT

- Single adult, ROT only, below cap → 30 % of labour cost
- Single adult, ROT only, above 50 000 SEK cap → 50 000 SEK
- Single adult, RUT only, below cap → 50 % of labour cost
- Single adult, RUT only, above 75 000 SEK → 75 000 SEK
- Single adult, ROT + RUT, combined above 75 000 SEK → combined cap
- Two adults, doubled ceilings
- ROT requires owned housing (locked otherwise)
- Insufficient tax capacity case
- Verify that the 2025 temporary 50 % ROT rate is NOT used for 2026

### Green technology

- 100 000 SEK solar → 15 000 SEK reduction (NOT 20 000 — this is the 2026 rate)
- 100 000 SEK battery → 50 000 SEK reduction (at per-person cap)
- 100 000 SEK charging point → 50 000 SEK reduction (at per-person cap)
- 100 000 SEK solar + 100 000 SEK battery → 15 000 + min(50 000, 50 000-15 000) = 15 000 + 35 000 = 50 000 (at cap)
- Per-person cap 50 000 SEK
- Two-adult cap 100 000 SEK
- Solar in rental → 0 SEK (locked)
- Battery without solar → 0 SEK (locked per Skatteverket rules)

### Investor deduction

- Investment of 0 gives 0
- Investment of 100 000 SEK gives 15 000 SEK tax effect
- Investment of 1 300 000 SEK per person gives 195 000 SEK tax effect
- Two adults investing 2 600 000 SEK gives 390 000 SEK tax effect
- Investment above ceiling does not increase reduction
- Reduction over 5 years not modelled in MVP, but warning shown

### Interest deduction / underskott av kapital

- 3 000 000 SEK mortgage @ 4 %, 2 adults, no capital income → 36 000 SEK total reduction
- 7 000 000 SEK mortgage @ 4 %, 2 adults, no capital income → ≈76 800 SEK total
- 7 000 000 SEK mortgage @ 4 %, 2 adults, 40 000 SEK capital income each → reduced by capital income
- 30 % up to 100 000 SEK underskott per person
- 21 % above 100 000 SEK underskott per person
- Single adult cases
- No-mortgage case → 0

### Tax capacity and reduction order

- Reductions cannot exceed available reducible tax
- Reduction order matches statutory order (see docs/03)
- Jobbskatteavdrag only reduces kommunalskatt
- When ROT/RUT exceed remaining capacity, they are partially usable
- When grön teknik comes after ROT/RUT and capacity is exhausted, it shows as unusable
- Warning generated when tax capacity insufficient

### Locked supports

- Rental housing locks ROT and grön teknik (battery/charging)
- No mortgage locks interest deduction
- No investable capital locks investor deduction
- One adult has only one personal ceiling on all per-person caps

### Translation coverage

- Every locale file has the same translation keys (set equality)
- Missing keys fail the test
- Swedish fallback works
- Key naming is semantic (not English-sentence-based)

### RTL support

- Arabic sets `dir="rtl"` on document and key components
- Persian/Dari sets `dir="rtl"`
- Swedish, English, Finnish, Somali set `dir="ltr"`
- Test that swap-direction does not break inputs, result summaries, or audit trail

## Property-based tests

Use fast-check or equivalent. The following invariants must hold for any valid scenario:

1. `0 ≤ usableReduction[c] ≤ generatedReduction[c] ≤ theoreticalMax[c]` for every category c
2. `sum(usableReductions) ≤ totalReducibleTax`
3. `unusedReduction[c] = generatedReduction[c] − usableReduction[c]`
4. `totalGeneratedReduction = sum(generatedReductions)`
5. Doubling all incomes does not increase any per-person ceiling (rate-limited)
6. Adding a second adult never decreases total household usable reduction (in same scenario)
7. Increasing investable capital never decreases investor deduction
8. Increasing capital income never increases interest deduction
9. ROT requires `housingType ∈ {condominium, house}`; otherwise ROT reduction = 0
10. Grön teknik for solar/battery requires `housingType ∈ {condominium, house}`; otherwise reduction = 0

Run at least 1 000 generated cases per invariant.

## Reference cases against Skatteverket

For each major calculation, there must be at least three reference cases captured from Skatteverket's "Räkna ut din skatt" tool (https://www.skatteverket.se/raknautdinskatt) and stored in `src/data/reference_cases/`.

A reference case includes:

- Input parameters
- Expected output (recorded from Skatteverket)
- Skatteverket query URL or screenshot
- Date of capture

The test runs the TypeScript calculation against the same inputs and asserts equality within 1 SEK tolerance.

If Skatteverket's tool returns a different value, the test fails — and that failure is treated as a real bug, not a tolerance issue.

## Cross-validation against reference implementation

A parallel implementation lives in `reference/python/` and computes the same scenarios.

The cross-validation test:

1. Generates 1 000 random scenarios using fast-check
2. Runs both implementations
3. Asserts equality within 0.01 SEK tolerance for each calculated field

If they disagree, both are suspect until reconciled. The test must run in CI.

## Integration tests

Test full scenario calculations against pre-recorded results:

1. Single low-income rental household
2. Two-adult middle-income villa household
3. High-income high-capital villa household
4. Household with high theoretical reductions but insufficient tax capacity
5. Same household in three different kommuner
6. Preset snapshot results for Mediansvensken, Arbetslös i hyresrätt, Gifta akademiker i villa, and Maxade avdrag

## UI tests

Basic tests should verify:

- app loads
- one active scenario visible by default
- preset browser visible by default
- language selector is visible
- language can be changed (sv ↔ en at minimum)
- inputs update values
- preset selection updates scenario
- mobile layout does not require horizontal scrolling in main views
- assumptions page exists with omissions clearly stated
- no login is required
- audit trail opens from every result card and shows rule id, constants, sources

## Regression tests

When a tax rule is changed:

1. Add the new rule version to the rule file with new `effectiveFrom`
2. Keep the old version with `effectiveTo`
3. Update unit tests for the new ruleset; keep old tests pinned to old ruleset
4. Update assumptions page
5. Update source notes
6. Update translation strings if copy changes
7. Re-capture reference cases from Skatteverket
8. Re-run cross-validation

## CI gate

The following must pass before merge to main:

- `npm test` (unit + property tests)
- `npm run test:reference` (Skatteverket reference cases)
- `npm run test:cross` (TS vs reference implementation)
- `npm run test:i18n` (translation key coverage)
- `npm run lint`
- `npm run build`

Any one failure blocks merge.

## Pre-launch gate

Before public launch:

- Independent expert review of the calculation engine (tax advisor, Skattebetalarna, or equivalent)
- All `verificationStatus: unverified` rules either verified or removed
- Native-speaker review of every public locale
- WCAG AA contrast check on all result cards
- Mobile usability test with at least 3 non-technical testers
