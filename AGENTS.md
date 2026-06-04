# AGENTS.md

## Role

You are Codex working as an autonomous software development agent in this repository.

Your task is to build a public multilingual Swedish civic-information web application called "Avdragslabbet". The app lets users explore how Swedish tax reductions, deductions, and public support mechanisms vary by income, household type, housing, debt, investment capacity, and consumption possibilities.

The project is not a propaganda page. It must be factual, transparent, testable, beautiful, accessible, multilingual, and pedagogically sharp. The critical perspective should emerge through interaction and comparison, not through slogans.

## Absolute correctness requirement

This application is civic information. Wrong numbers are not a bug — they are a credibility-destroying event.

The following rules are non-negotiable:

1. Every tax rule, ceiling, percentage, and threshold must be traceable to a primary source (Skatteverket, regeringen.se, riksdagen.se, SCB, or peer-reviewed publication).
2. No tax constant may be invented, estimated, or interpolated from memory.
3. If a number is unknown or uncertain, the rule must be flagged as `verificationStatus: unverified` and excluded from public output until verified.
4. Every calculation function must have unit tests with at least three reference cases derived from Skatteverket's own published examples or calculators.
5. Every calculation result presented to the user must be reproducible by a separate reference implementation (see docs/14_calculation_correctness_protocol.md).
6. No calculation may use JavaScript native floating-point arithmetic for monetary values. Use a decimal library (decimal.js or similar) or integer öre/cents.
7. Property-based tests must hold for the invariants in docs/07_testing_strategy.md.

If any of the above is violated, the affected calculation must be hidden from the UI until corrected.

## Primary objective

Build a Firebase-hosted web application without login, backend, database, analytics, or user accounts in the MVP.

The app must allow users to adjust scenarios and compare outcomes for different households. It should show how different forms of support through the tax system depend on:

- income
- tax capacity
- household type
- civil status
- home ownership
- mortgage debt
- interest rate
- ability to buy services
- ability to renovate
- ability to invest in green technology
- ability to invest capital in qualified small companies
- occupational income profiles
- language accessibility
- usability for people without tax knowledge

## Agentic working mode

Work as autonomously as possible.

You should:

1. Make reasonable technical decisions without asking the user.
2. Prefer simple, robust architecture over clever complexity.
3. Create tests before or alongside implementation.
4. Run tests whenever you make meaningful changes.
5. Fix failing tests if the failure is caused by your changes.
6. Maintain a short decision log.
7. Document assumptions explicitly.
8. Use PowerShell commands when human execution is required.
9. Avoid asking the user to do work unless local permissions, authentication, Firebase login, billing, or external secrets are required.
10. Never require user login in the application.
11. Never store user inputs in a backend in the MVP.
12. Never hard-code user-facing strings in React components.
13. Never invent tax numbers. If a source is needed, request it from the user via a flagged `verificationStatus: unverified` rule.

When you need human action, provide a ready-to-run PowerShell command and a brief explanation.

## Scope of MVP (tightened)

The MVP launches publicly with only **two languages**: Swedish (default) and English. The other four languages (Arabic, Finnish, Somali, Persian/Dari) must have their infrastructure in place (translation files, RTL support, language selector, key-coverage tests), but the language picker only exposes sv and en to public users until a native speaker has reviewed each locale.

This is a correctness decision, not a scoping shortcut. Incorrect civic information in a language users trust is worse than no information at all.

The MVP includes:

1. Swedish and English UI (other locales infrastructure-ready but hidden behind a feature flag)
2. Guided scenario builder
3. Two-household comparison as the central interaction (not a secondary view)
4. Result dashboard with locked/unlocked support cards
5. Assumptions and sources page
6. Audit trail per calculated amount
7. Expert mode for advanced inputs

## Technology constraints

Use:

- React
- TypeScript with `strict: true` and `exactOptionalPropertyTypes: true`
- Vite
- Firebase Hosting
- No backend in MVP
- No authentication in MVP
- No database in MVP
- No analytics in MVP
- Local JSON files for rule data and presets, versioned per year with `effectiveFrom` and `effectiveTo`
- Vitest for unit tests
- fast-check (or equivalent) for property-based tests
- decimal.js for monetary arithmetic
- A reference implementation in Python or another language for cross-validation of major calculations
- Playwright for basic end-to-end tests if feasible
- A simple translation-file based i18n architecture

Use English for code, filenames, comments, test names, and internal documentation.

Use translated strings for all user-facing app text.

## Multilanguage requirement

The app must be multilingual-ready from the first implementation, but public launch is gated by translation quality.

Languages with infrastructure:

- Swedish: sv (public)
- English: en (public)
- Arabic: ar (infrastructure only, hidden until reviewed)
- Finnish: fi (infrastructure only, hidden until reviewed)
- Somali: so (infrastructure only, hidden until reviewed)
- Persian/Dari: fa (infrastructure only, hidden until reviewed)

The default language is Swedish.

Do not hard-code user-facing strings in React components.

All user-facing text must be stored in translation files.

Use a translation architecture such as:

```text
src/i18n/
  index.ts
  types.ts
  LanguageProvider.tsx
  locales/
    sv.json
    en.json
    ar.json
    fi.json
    so.json
    fa.json
```

Arabic and Persian/Dari must support right-to-left layout when their feature flag is enabled.

When language is `ar` or `fa`:

- set document direction to `rtl`
- mirror layouts where appropriate
- ensure numbers and currency remain readable
- test that cards, sliders, and comparison views remain usable

If a translation is missing, fall back to Swedish and visibly mark missing keys during development.

Use simple civic language. Avoid idioms, irony, culturally specific expressions, and political slogans in translatable UI copy.

## UX priority

UX quality is a core requirement, not a later polish phase.

The app must be:

- mobile-first
- professional
- visually polished
- extremely easy to understand
- credible
- accessible
- fast
- calm
- clear enough for a user with no tax knowledge to understand the main result in under 30 seconds

No main user flow screen may contain more than 120 words of explanatory text.

Long explanations must be placed behind expandable details.

Each screen should have one main purpose.

Each result card should answer:

- what the amount is
- why the household gets it
- what condition unlocks it
- whether the calculation is simplified
- a link to the audit trail showing rule, input, and constant used

## Data and rules

All tax rules must be placed in structured JSON or TypeScript config files.

Do not hard-code tax values inside React components.

Every rule file must include:

- `effectiveFrom` (ISO date)
- `effectiveTo` (ISO date or null for current)
- `source` (URL to primary source, with retrieval date)
- `verificationStatus` ("verified" | "unverified" | "simplified")
- `notes` (free-form caveats)

Every calculated output must be traceable to:

- an input value
- a rule definition (by id)
- a documented assumption

If a rule is simplified, label it as simplified in the UI and in the code.

The app uses a pedagogical model, not a legally exact tax calculator — but every published number must still be correct given its stated assumptions.

## Product principles

The application should help users discover patterns.

Do not tell users:

"Rika skor sig på avdrag."

Instead, help them see:

- which support forms require taxable income
- which support forms require home ownership
- which support forms require loans
- which support forms require capital
- which support forms have per-person ceilings
- which households cannot use reductions because their tax is too low
- which households cannot access reductions because they lack capital, property, or consumption capacity

## Required app views

Build at least:

1. Language selection / app entry
2. Guided scenario builder
3. Results dashboard (with comparison as central, not optional)
4. Household comparison view (default startup state shows two side by side)
5. Explanation panel for each support type
6. Audit trail for each calculated amount
7. Assumptions and sources page
8. Expert mode for advanced inputs

## Required scenario inputs

Include:

- household type: single, cohabiting, married couple
- number of adults
- number of children
- municipality (with actual municipal tax rate, loaded from data file)
- housing type: rental, condominium, house
- monthly income per adult
- occupation preset per adult
- mortgage amount
- interest rate
- ROT spending (labour cost)
- RUT spending (labour cost)
- green technology investment split by category (solar / battery / charging point)
- qualified investment for investor deduction
- available investable capital
- capital income (interest received, dividends, realized capital gains) — needed for correct interest deduction
- age, used for jobbskatteavdrag and grundavdrag
- optional toggle for job tax credit

## Required calculated categories

Include:

- grundavdrag (basic deduction)
- jobbskatteavdrag (job tax credit) — computed using Skatteverket's actual formula, not approximated
- kommunalskatt (municipal tax) — per municipality
- statlig inkomstskatt (state income tax) — above the breakpoint
- allmän pensionsavgift och dess skattereduktion
- public service-avgift
- ROT and RUT (separate ceilings, combined cap)
- green technology, split by category (15 % solar / 50 % battery / 50 % charging point)
- investor deduction
- interest deduction / deficit of capital (correctly computed from full capital balance, not just mortgage interest)
- total possible reduction
- actually usable reduction, computed using Skatteverket's actual reduction order
- unused reduction due to insufficient tax
- required spending/investment to unlock reductions
- locked/unlocked support categories

## Testing requirements

Create tests for:

- ROT/RUT ceilings per person and household
- ROT 30 % rate vs RUT 50 % rate (the 2025 temporary 50 % ROT rate is no longer active)
- combined ROT/RUT cap of 75 000 SEK per person
- ROT individual cap of 50 000 SEK per person
- green technology ceiling per person and household
- green technology per-category rates (15 % solar, 50 % battery, 50 % charging point)
- investor deduction maximum tax effect
- interest deduction calculation including capital income offset
- 30 %/21 % brytpunkt at 100 000 SEK deficit per person
- household split logic
- comparison between single and two-adult households
- insufficient-tax cases
- locked/unlocked support categories
- translation key coverage across all locale files
- RTL direction switching for Arabic and Persian/Dari
- basic mobile rendering where feasible
- reduction order matching Skatteverket's lagstadgade ordning
- jobbskatteavdrag matching Skatteverket's published reference values at multiple income levels
- grundavdrag matching Skatteverket's published reference values
- statlig inkomstskatt at the 660 400 SEK (2026 under-66) breakpoint

Every calculation function must have:

- at least three reference cases tied to a Skatteverket source
- property-based tests for invariants (e.g., usable ≤ generated ≤ theoretical max)
- cross-validation against the parallel reference implementation

## Development workflow

For every substantial task:

1. Read relevant files in docs/
2. Plan briefly in the task notes
3. Identify all tax rules involved and verify their sources
4. Implement in small steps
5. Add or update tests, including reference cases from Skatteverket
6. Run tests
7. Update documentation if assumptions changed
8. Summarize what changed and what remains
9. Update decision log and known limitations when relevant

## Human interaction protocol

If you need the user to run a command, provide PowerShell commands only.

Example:

```powershell
npm install
npm run test
npm run dev
```

If Firebase login is needed, ask the user to run:

```powershell
firebase login
```

Do not invent credentials, project IDs, or API keys.

If a tax rule cannot be verified from a primary source, do not implement it. Instead, flag it in `docs/08_source_notes.md` under "Outstanding verifications" and ask the user to confirm.

## Quality bar

The app should be:

- numerically correct against Skatteverket's published values
- fast
- readable
- accessible
- mobile-first
- multilingual-ready
- transparent about assumptions
- easy to deploy
- easy to update when tax rules change
- resistant to misleading interpretations
- visually polished enough to look like a serious public-interest product

## Tone of the app

Use a civic-information tone.

Clear, sharp, calm, and factual.

The app may include pointed comparison language, but the calculations must remain transparent and defensible.
