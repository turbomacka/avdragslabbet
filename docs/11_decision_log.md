# Decision log

## 2026-05-27: MVP architecture

Decision:
Use React, TypeScript, Vite, Vitest, fast-check, decimal.js, local JSON/TS config files, and Firebase Hosting.

Reason:
The MVP should be static, fast, easy to host, and not require login, database, or backend. Decimal arithmetic is required because floating-point errors are unacceptable in monetary calculations shown to the public.

## 2026-05-27: Multilanguage infrastructure from first implementation

Decision:
Build i18n from the beginning with Swedish, English, Arabic, Finnish, Somali, and Persian/Dari. Use RTL where needed.

Reason:
The app is civic information and should be accessible to major language groups in Sweden. Adding translations later risks hard-coded strings and broken RTL layout.

## 2026-05-27: Guided mode before expert mode

Decision:
The default UX should be guided, with expert mode hidden behind an advanced section.

Reason:
The app must be usable without tax knowledge. The main outcome should be understandable within 30 seconds.

## 2026-05-27: Pedagogical model first

Decision:
The first calculation model should be transparent and pedagogically simplified, not a legally exact tax engine.

Reason:
A fully exact tax engine would be complex and fragile. The MVP should show mechanisms clearly and label simplifications honestly.

---

## 2026-05-27 (v2 revision): Correctness gates added

Decision:
Introduce formal correctness gates: verified sources, reference cases against Skatteverket, property-based tests, cross-validation against a reference implementation, decimal arithmetic, audit trail per result, and an expert review before public launch.

Reason:
The first review of the v1 specification surfaced several incorrect or imprecise tax values (ROT/RUT cap structure, green technology rates, interest deduction not accounting for capital income, etc.). For a civic-information product, incorrect numbers destroy credibility. The correctness gates are now non-negotiable.

## 2026-05-27 (v2 revision): Tax modeling scope expanded

Decision:
Add grundavdrag, statlig inkomstskatt, kommunal variation, allmän pensionsavgift and its skattereduktion, public service-avgift, and capital income offset to the calculation engine. Make jobbskatteavdrag use the actual Skatteverket formula, not an approximation. Implement the statutory reduction order, not a custom one.

Reason:
Without these, "tax capacity" is wrong by tens of thousands of kronor for any non-trivial household. Reductions that depend on tax capacity (which is to say, all of them) inherit that error. The v1 specification omitted these and the resulting model would have systematically underestimated or overestimated reductions depending on income level.

## 2026-05-27 (v2 revision): Multilingual public release staged

Decision:
The MVP launches publicly with two languages (sv and en). The other four locales remain infrastructure-ready but hidden until a native speaker has reviewed each one.

Reason:
Incorrect civic information in a language users trust is worse than no information at all. Six languages with unreviewed translations is a credibility risk. The staged approach preserves the multilingual ambition while gating release on review quality.

## 2026-05-27 (v2 revision): Comparison promoted to default landing

Decision:
The app opens with two households side by side, both editable. Comparison is no longer a secondary view.

Reason:
The pedagogical insight of the app is the difference between households. Hiding that behind a "Compare" button reduces engagement with the key idea. The default view should make the insight visible immediately.

## 2026-05-27 (v2 revision): Statsministerlön preset replaced

Decision:
Remove the "Statsministerlön" preset and replace it with the more neutral "Höginkomsttagare 2 mkr/år".

Reason:
The original preset was politically charged without adding pedagogical content beyond what a generic high-income preset provides. Since the actual statsminister's personal deduction use depends on private data the app does not have, the preset risked being read as a claim. The new preset clearly represents an income level rather than a named individual.

## 2026-05-27 (v2 revision): Audit trail as a first-class feature

Decision:
Every monetary value shown to the user must have a "Visa beräkning" panel that shows rule id, constants used, sources, inputs, and intermediate steps.

Reason:
This is what makes the app verifiable rather than trust-me. It is also a disciplining constraint on the developer: a number that cannot be explained in the audit trail cannot be shown.

## 2026-05-27 (v2 revision): Reference implementation in Python

Decision:
Build a parallel reference implementation in Python in `reference/python/` that computes the same calculations. Cross-validate against TypeScript via property-based tests in CI.

Reason:
Two independent implementations are vastly more likely to be correct than one. If they disagree on a scenario, that disagreement surfaces a real bug. This is standard practice for safety-critical code and appropriate here given the civic-information nature of the product.

## 2026-05-27 (v2 revision): Pre-launch expert review required

Decision:
Before public launch, a licensed tax advisor or equivalent expert must review the calculation engine and sign off.

Reason:
Internal testing catches inconsistencies; expert review catches assumptions that look right to a developer but are subtly wrong from a tax law perspective. Cost is small (a few consultancy hours); benefit is large.

## 2026-05-28: Tier 1 reduction modules before full tax engine

Decision:
Implement ROT/RUT, grön teknik, investeraravdrag, and underskott av kapital before the broader income-tax engine, and keep them disconnected from public UI output until tax capacity, reduction order, and reference captures are complete.

Reason:
These modules have mathematically derivable Tier 1 test cases and directly verified public constants. The broader engine still depends on open verifications for grundavdrag, jobbskatteavdrag, kommunal rates, public service fee, and current statutory reduction order.

## 2026-05-28: Skatteverket technical formula used for core income-tax calculations

Decision:
Implement grundavdrag, allmän pensionsavgift rounding, and jobbskatteavdrag from Skatteverkets technical description of the 2026 tax tables (SKV 433). Keep complete scenario output blocked for public launch until Skatteverket calculator reference captures and expert review are complete.

Reason:
The technical description provides exact 2026 formula parameters from a primary source. That is stronger than approximation and lets the MVP show auditable local calculations, while the remaining reference-capture gate prevents premature public release.

## 2026-05-28: Reduction order corrected from current 67 kap. IL

Decision:
Update the modeled reduction order to match Riksdagen's consolidated Inkomstskattelag text amended through SFS 2026:465: sjöinkomst, allmän pensionsavgift, jobbskatteavdrag, sjuk- och aktivitetsersättning, förvärvsinkomst, regional skattereduktion, underskott av kapital, hushållsarbete, grön teknik, gåva, a-kassa.

Reason:
The earlier project brief carried an approximate order that placed allmän pensionsavgift after jobbskatteavdrag and green technology after gift. Tax capacity depends on this ordering, so the implementation must follow the current statute.

## 2026-05-28: Förvärvsinkomst and regional reductions added to tax capacity

Decision:
Add skattereduktion för förvärvsinkomst and regional skattereduktion to the calculation engine and reduction order. Regional eligibility is stored on verified municipality data. The first implementation only had Kiruna in the 21-municipality starter set; this was superseded by the full SCB load below.

Reason:
Both reductions sit before capital deficit, ROT/RUT, and green technology in the statutory order and can consume municipal tax capacity. Leaving them out made downstream support usability wrong for affected households.

## 2026-05-28: Full 2026 municipality tax data loaded

Decision:
Replace the 21-municipality starter set with all 290 municipalities from SCB's 2026 municipal tax table. Keep all verified municipalities in the public dropdown, add Stockholm and Tranås burial-fee special cases, and mark the 76 regional-tax-reduction municipalities listed by Skatteverket.

Reason:
Kommunal tax rate, burial fee, and regional reduction eligibility affect tax capacity. A comparison tool is misleading if users outside the starter set must choose a different municipality or if eligible regional municipalities are treated as ineligible.

## 2026-05-28: Small-house property fee added to tax capacity

Decision:
Add kommunal fastighetsavgift for finished small houses to the full reduction tax-capacity pool using Skatteverkets 2026 values: 0.75 percent of taxeringsvärde, capped at 10,425 SEK. Keep state property tax and special property categories out of MVP scope.

Reason:
67 kap. IL allows reductions to be credited against more than income tax. Ordinary owner-house scenarios need this to avoid understating usable ROT/RUT, green technology, and capital-deficit reductions. More unusual property tax cases require inputs the MVP does not collect and are documented instead of guessed.

## 2026-05-28: Investeraravdrag handled through capital deficit

Decision:
Keep the investor card, but apply its usable amount through the same reduction-order position as underskott av kapital. When ordinary capital-deficit reduction and investor deduction compete for too little tax capacity, the app allocates the shared capacity proportionally between the two displayed cards.

Reason:
Skatteverket describes investeraravdrag as an avdrag in inkomstslaget kapital. If it is part of a capital deficit, that part always gives 30 percent reduction regardless of deficit size. Treating it as an independent post-order support overstated usable reductions when tax capacity was tight.

## 2026-05-28: Audit trail expanded for aggregated cards

Decision:
Show every audit entry for a result card, not only the first one. The panel now displays generated, usable, unused, rule version, step id, reduction-order position, intermediate, and final contribution values for each step.

Reason:
Households with two adults and aggregated cards can have multiple calculation entries behind one displayed amount. Showing only the first entry made the displayed amount impossible to reproduce from the audit trail alone.

## 2026-05-28: Tax capacity made visible and auditable

Decision:
Add a tax-capacity panel to each household showing the reducible tax pool, its municipal income tax, state income tax, small-house property fee, and excluded public-service fee. The panel opens the same audit trail as result cards and includes municipal income-tax audit entries sourced from SCB municipality data.

Reason:
Tax capacity is the reason reductions become partially usable or unusable. Treating it only as an internal calculation made the UI harder to verify and made "insufficient tax capacity" warnings less explainable.

## 2026-05-28: Source page links primary sources

Decision:
Change the assumptions page's verified-source list from plain text to links backed by the shared source metadata for Skatteverket and SCB, plus the Riksdagen link for Inkomstskattelagen.

Reason:
The public-facing source page should let users reach the primary source directly. Duplicating source URLs in prose makes source drift more likely, so the UI now reuses rule and municipality metadata where possible.

## 2026-05-29: UX simplified around examples and own situation

Decision:
Replace the earlier expert/guided comparison UI with a single active scenario: browse preset households or start with "egen situation", then edit the same scenario directly. Keep only the core household fields visible by default. Extra values remain available in a single "Fler värden" section. The editable household supports separate monthly income for adult 1 and adult 2.

Reason:
The earlier UI exposed too many controls and then still showed two scenarios at once, which made the core question harder to understand. The MVP should let the user pick one example or one real household, see the result, and change values without a comparison frame. Separate adult income is necessary for any realistic two-adult household.

## 2026-05-29: Max-deductions preset is model-derived

Decision:
Add a "Maxade avdrag" preset with two adults, large modeled inputs for ROT/RUT, green technology, capital deficit, and investor deduction. Its monthly income is calculated by the app in 100 SEK steps as the lowest equal adult income where those controlled support cards are fully usable under the current engine.

Reason:
Hard-coding a "lowest salary" would become stale when rules change. Deriving the value from the calculation engine keeps the preset aligned with the verified rules and makes the scenario assumption explicit: it maximizes the modeled, user-controlled supports rather than every possible tax-law mechanism.

## 2026-05-29: Reduction summary shows the full modeled set

Decision:
Show a single "Summering av alla reduktioner" section in the scenario UI that lists every modeled reduction returned by the calculation engine, including allmän pensionsavgift, jobbskatteavdrag, förvärvsinkomst, regional reduktion, underskott av kapital, ROT/RUT, grön teknik, and investeraravdrag. The top total and generated/usable/unused totals open a synthetic audit trail that aggregates the underlying reduction audit entries.

Reason:
The earlier simplified UI made the total technically correct but only listed the most familiar cards, which made the sum look incomplete. The user should be able to see exactly what is included without reintroducing the discarded two-household comparison complexity.

## 2026-05-29: Hidden RTL locales render the main flow in tests

Decision:
Allow tests to start the language provider with infrastructure-only locales and render the main scenario flow under Arabic and Persian/Dari direction settings. Keep the public selector limited to Swedish and English.

Reason:
Direction switching was already unit-tested, but layout regressions can still hide in the actual app tree. Rendering the real flow in RTL catches broken assumptions while preserving the staged release rule for unreviewed languages.

## 2026-05-29: Public total label simplified

Decision:
Use "Totalbelopp" as the public label for the headline tax-effect amount. The clickable panel opens with a plain explanation: the amount is the modeled tax the household does not pay, money that otherwise would contribute to shared public expenses. Keep the full technical audit trail collapsed behind a "Tekniska detaljer" disclosure.

Reason:
"Användbara reduktioner" is technically accurate but inaccessible. The interface should lead with a plain label and a short civic explanation, while preserving the precise audit trail for users who want to inspect it.

## 2026-05-29: Example-first result flow

Decision:
Turn the example picker into explanatory cards with income, housing, and a short interpretation. Show the three largest positive contributors directly under the headline total before the edit form. Group advanced inputs into housing/loans, home services, green technology, capital, and investments.

Reason:
The MVP should make the result understandable before the user starts editing technical fields. Users can still inspect every rule, but the default flow now starts with the example story, headline total, and main drivers.

## 2026-05-29: Result drivers grouped for public comprehension

Decision:
Aggregate the "Det driver totalbeloppet" section into public-facing groups: arbete och inkomst, boende/lån/tjänster, grön teknik, investeringar, and regionalt läge. Each group is still auditable and expands to the underlying rule entries.

Reason:
Individual tax-law labels are useful for verification but too technical as the first explanation of the result. Grouping preserves correctness while making the first read easier.

## 2026-06-01: Skatteverket reference captures automated

Decision:
Add `npm run capture:skatteverket`, which calls the public WAPI endpoint used by Skatteverkets `Räkna ut din skatt` e-service and writes captured 2026 scenario references to `src/data/reference_cases/skatteverketApiScenarios2026.json`.

Reason:
Manual transfer from the web UI is error-prone and too slow. The API capture keeps Skatteverket as the source of truth without asking the project owner to copy numbers by hand. The first captured scenario tests found and fixed municipal income tax rounding: Skatteverket floors municipal tax to whole kronor.

## 2026-06-02: Skatteverket reference coverage expanded to all groups

Decision:
Expand `npm run capture:skatteverket` to capture 35 scenario references covering all ten groups in `captureBacklog.ts`. Replace the old TODO-marker tests with executable coverage tests and compare `calculateScenario` against Skatteverket outputs for income, tax, public service fee, property fee, statutory reductions, ROT/RUT, green technology, regional reduction, capital deficit, and investeraravdrag.

Reason:
The broader capture run found and fixed an age-66+ jobbskatteavdrag bug: the over-66 statutory amount must be generated directly and then limited by municipal tax capacity, not multiplied by the municipal tax rate like the under-66 formula. The endpoint still accepts preliminary ROT/RUT and green technology reductions, and property-fee over-cap behavior is better covered by unit tests against verified constants, so those limitations remain documented rather than hidden.

## 2026-06-03: Audit dialog keyboard handling hardened

Decision:
Make the audit trail dialog focus the close button when opened, trap Tab focus inside the dialog, close on Escape, and return focus to the trigger after close. Add an app-level regression test for this keyboard behavior.

Reason:
The audit trail is required for every public monetary value, so it must be usable without a pointer device. This does not replace a full WCAG AA audit, but it removes a concrete keyboard-navigation blocker in the main result flow.

## 2026-06-03: Core color contrast covered by regression test

Decision:
Add a CSS accessibility test that checks the app's main text, muted text, audit link, active-button, warning, positive-status, and focus-outline color pairs against WCAG contrast thresholds. Replace the old yellow focus outline with a dedicated darker focus color.

Reason:
Contrast should not depend only on manual visual review. The test does not replace a full WCAG AA audit, but it catches accidental palette regressions in the core UI states.
