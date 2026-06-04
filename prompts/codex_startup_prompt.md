# Codex startup prompt (v2) — Build the MVP

You are working in the Avdragslabbet repository.

## Read first

Read in this order:

1. AGENTS.md
2. docs/00_project_brief.md
3. docs/01_product_principles.md
4. docs/02_domain_model.md
5. docs/03_calculation_rules.md
6. docs/04_user_profiles.md
7. docs/05_ux_flow.md
8. docs/06_visual_identity.md
9. docs/07_testing_strategy.md
10. docs/08_source_notes.md
11. docs/09_multilanguage_and_accessibility.md
12. docs/10_ux_quality_bar.md
13. docs/11_decision_log.md
14. docs/12_known_limitations.md
15. docs/13_next_steps.md
16. docs/14_calculation_correctness_protocol.md
17. docs/15_missing_tax_mechanisms.md

## Mission

Build the MVP of Avdragslabbet — a Swedish civic-information web app that lets users compare how tax reductions affect different households for tax year 2026.

This is civic information. Wrong numbers destroy credibility. Therefore the calculation correctness protocol in `docs/14_calculation_correctness_protocol.md` is non-negotiable. Every public-facing number must pass the five gates.

## What to build

### Foundation (if not already built per the foundation prompt)

1. Vite + React + TypeScript, `strict: true`, `exactOptionalPropertyTypes: true`
2. i18n with sv, en, ar, fi, so, fa; only sv and en publicly exposed
3. RTL infrastructure for ar and fa
4. Translation-key coverage test
5. decimal.js for monetary arithmetic
6. Firebase Hosting config

### Tax data

7. `src/data/tax_rules_2026.ts` with verified constants from `docs/03_calculation_rules.md` and `docs/08_source_notes.md`. Each rule has `effectiveFrom`, `source`, `verificationStatus`.
8. `src/data/municipalities_2026.ts` with at least 20 verified kommun rates (Stockholm, Göteborg, Malmö, Uppsala, Linköping, Örebro, Västerås, Helsingborg, Norrköping, Jönköping, Lund, Umeå, Gävle, Borås, Sundsvall, Eskilstuna, Halmstad, Karlstad, Växjö, Solna, Kiruna). If you cannot verify a rate from SCB, mark it `verificationStatus: unverified` and exclude from public dropdown.
9. `src/data/occupations.ts` with sourced median monthly salaries from SCB lönestatistik. If you cannot verify, use a small set with notes.
10. `src/data/reference_cases/` with at least three captured Skatteverket reference results per major calculation. When you cannot capture them in this session, leave structured TODO files describing exactly what inputs to capture and from which Skatteverket URL.

### Calculation engine

Build as pure functions in `src/calc/`. Each function must use decimal arithmetic. Each must have unit tests, property-based tests, and at least three reference cases.

11. `grundavdrag(annualIncome, age, ruleSet)` — Skatteverket's exact piecewise formula. If the exact coefficients cannot be verified, use the closest published approximation and mark `simplified` with a banner.
12. `kommunalskatt(beskattningsbarInkomst, municipality, ruleSet)`
13. `statligInkomstskatt(beskattningsbarInkomst, age, ruleSet)` — 2026 skiktgräns 643 000 SEK
14. `allmänPensionsavgift(arbetsinkomst, ruleSet)` plus its skattereduktion
15. `publicServiceAvgift(beskattningsbarInkomst, ruleSet)`
16. `jobbskatteavdrag(arbetsinkomst, age, kommunalskattRate, ruleSet)` — Skatteverket's exact formula per 67 kap. IL, not an approximation
17. `kapitalUnderskott(mortgageInterest, otherCapitalExpenses, capitalIncome)` and `ränteavdrag(kapitalUnderskott, ruleSet)` — 30 % up to 100 000 SEK per person, 21 % above
18. `rotRut(rotLabourCost, rutLabourCost, ruleSet, perPersonContext)` — 30 % ROT, 50 % RUT, combined cap 75 000 SEK per person, ROT sub-cap 50 000 SEK
19. `grönTeknik(solarCost, batteryCost, chargingPointCost, ruleSet, perPersonContext)` — 15 % solar, 50 % battery, 50 % charging point, cap 50 000 SEK per person
20. `investeraravdrag(qualifiedInvestment, ruleSet, perPersonContext)` — 30 % of (50 % of investment), max 195 000 SEK per person
21. `reduktionsordning(reductions, taxPool)` — applies reductions in statutory order from 67 kap. IL
22. `calculateScenario(scenario, ruleSet)` — top-level orchestration producing `CalculationResult` with audit trail

### Reference implementation

23. `reference/python/` with the same calculation modules in Python using `decimal.Decimal`
24. `npm run test:cross` job that runs 1 000 random scenarios through both implementations and asserts equality within 0,01 SEK

### UI

25. Landing view: two-household comparison side by side, both editable, both pre-populated (Medianhushåll i lägenhet on left, Lärarpar i villa on right)
26. Scenario editor with guided mode (presets, key sliders) and expert mode (all inputs)
27. Result dashboard per household showing category cards: jobbskatteavdrag, ROT/RUT, grön teknik, ränteavdrag, investeraravdrag
28. Each card shows: amount, why, what would change it, locked/unlocked, simplified badge if applicable
29. Audit trail panel that opens from every monetary value — shows rule id, constants used with source links, inputs, intermediate steps, final amount, position in reduction order
30. Locked support cards with reason and unlock hint
31. Tax capacity warning when reductions exceed available tax
32. Comparison difference highlighted between the two households
33. Assumptions and sources page — with the omissions list from `docs/15_missing_tax_mechanisms.md`
34. Language selector (sv and en publicly; flagged hidden for others)
35. Mobile-first responsive layout
36. RTL tested for ar and fa even though hidden

### Tests

37. Unit tests for every calculation function, covering all branches
38. Property-based tests for all invariants in `docs/07_testing_strategy.md`
39. Reference cases against Skatteverket-derived expected outputs
40. Cross-validation between TypeScript and Python implementations
41. Translation key coverage tests
42. RTL direction switching tests
43. Basic Playwright end-to-end test if feasible

### Scripts

44. `npm run dev`
45. `npm run build`
46. `npm test`
47. `npm run test:watch`
48. `npm run test:reference` — reference cases against Skatteverket-derived results
49. `npm run test:cross` — TypeScript vs Python cross-validation
50. `npm run test:i18n` — translation key coverage
51. `npm run lint`

## Critical rules

- **Never invent a tax number.** If a number cannot be verified against a primary source (Skatteverket, regeringen.se, riksdagen.se, SCB), mark the rule `verificationStatus: unverified` and exclude it from public output. Add the missing source to `docs/08_source_notes.md` under "Outstanding verifications" and surface it to me at the end.
- **Never use JavaScript native floating-point for SEK arithmetic.** Use decimal.js or integer öre at every step where multiplication or division occurs.
- **Never hard-code user-facing strings in components.** Always use translation keys.
- **Calculations are pure functions, outside React components.**
- **Every result card has an audit trail.** No exceptions.
- **The reduction order matches 67 kap. inkomstskattelagen.** Do not invent a custom order.
- **Locked supports show reasons.** Never display a bare 0 without an explanation.
- **The MVP launches publicly with sv + en only.** Other locales remain infrastructure-only.

## UX quality bar

- A user without tax knowledge should understand the main result within 30 seconds.
- The default landing is comparison, not single-household.
- Each result card answers: what the amount is, why this household gets it, what condition unlocks it, whether the calculation is simplified, and where the number comes from.
- No main flow screen exceeds 120 words.

## Working method

For each work block:

1. Plan briefly
2. Implement in small steps
3. Add tests before or alongside implementation
4. Run tests after every meaningful change
5. Update relevant docs if assumptions change
6. Commit logically grouped changes

When you need me to run a command, give me a PowerShell command.

## When done with each work block

Summarize:

- What you built
- What tests you added and that they pass
- What assumptions remain unverified (with source TODOs)
- What rules you flagged as `unverified` and excluded from public output
- The exact PowerShell command for me to run next

## Pre-launch reminder

Do not consider the work complete until the pre-launch checklist in `docs/14_calculation_correctness_protocol.md` is satisfied. That includes:

- All `unverified` rules verified or removed
- Expert review of the calculation engine (this requires human action — flag it to me)
- Native-speaker review of any locale unlocked for public release (this requires human action — flag it to me)
- All five test layers green

Until then, the production Firebase target must not be deployed. Preview deployments are fine.

## Final instruction

Begin by reading the files listed at the top of this prompt, then write a concrete implementation plan that prioritises the foundation, then the calculation engine with correctness gates, then the UI. Then start building.
