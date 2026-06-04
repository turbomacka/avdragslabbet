# User profiles and presets

## Purpose

Presets help users explore realistic household scenarios without entering every value manually.

All preset values must be transparent and editable. Each value must have a documented source.

## Occupational presets

Include median monthly salary presets where reliable data is available. SCB publishes lönestatistik per yrke annually.

Initial examples (all values must be verified against SCB's most recent publication and dated in the rule file):

- Undersköterska
- Grundskollärare
- Gymnasielärare
- Polis — verified from SCB's 2025 central-government-sector salary-spread table
- Sjuksköterska
- Industriarbetare — outstanding; SCB 2025 private-worker source reports hourly wage, not monthly salary
- Civilingenjör — verified from SCB's 2025 private white-collar-sector salary-spread table
- IT-konsult — verified as SSYK 251, IT-arkitekter, systemutvecklare och testledare m.fl., from SCB's 2025 private white-collar-sector salary-spread table
- Universitetslektor — verified from SCB's 2025 central-government-sector salary-spread table
- Professor — verified from SCB's 2025 central-government-sector salary-spread table
- Medianlön Sverige (the statistical median for all employees)
- Höginkomsttagare 2 mkr/år (illustrative high income, not a named role)
- Egen inkomst

Each preset must include:

- id
- labelKey
- monthlyMedianSalary (verified, sourced)
- source { name, url, retrievedAt }
- year
- notes
- isMedianOrApproximation

## Removed preset

The "Statsministerlön" preset has been removed in v2.

Rationale: it was politically charged without adding pedagogical value that "Höginkomsttagare" does not already provide. The statsminister's actual personal use of deductions depends on private information the app does not have, so a "statsminister preset" would be a guess that risks being read as a claim. Replaced with the more neutral "Höginkomsttagare 2 mkr/år" which clearly represents an income level rather than a named individual.

## Household presets

### Medianhushåll i lägenhet

- 1–2 adults at median income for Sweden
- rental or condominium housing
- small or no mortgage
- no significant investable capital
- limited ROT/RUT use

This preset should be the default startup state. It represents the statistical reference household and is pedagogically neutral.

### Ensamstående undersköterska i hyresrätt

- 1 adult
- rental housing
- no mortgage
- low/no investable capital
- limited use of ROT/RUT
- no green technology eligibility
- no investor deduction

### Gifta akademiker i villa

- 2 adults
- house
- medium mortgage
- moderate ROT/RUT
- possible green technology
- limited/no investor deduction

### Höginkomstpar i villa

- 2 adults
- house
- large mortgage
- high tax capacity
- high ROT/RUT use
- green technology
- possible investor deduction

### Företagarpar med kapital

- 2 adults
- high incomes
- house
- high investable capital
- potential maximum investor deduction
- note: 3:12 mechanisms are out of MVP scope but should be mentioned on this card

### Höginkomsttagare 2 mkr/år (illustrative)

This preset represents an income level around 2 000 000 SEK/year. It is illustrative and editable.

The label must clearly indicate this is an income level, not a named individual.

## Example presets and scenario variants

The app should include ready-made examples, presented as cards that load into one editable active scenario:

1. Mediansvensken
2. Arbetslös i hyresrätt
3. Gifta akademiker i villa
4. Maxade avdrag
5. Egen situation

Future variants can still represent controlled comparisons, such as same income in rental vs house, single vs two adults, or low-tax vs high-tax municipality. They should be implemented as selectable examples or reset buttons before any side-by-side UI is reintroduced.

## UX principle for presets

Presets are entry points, not claims about real individuals.

Every preset must be editable.

The UI should clearly say:

"Detta är ett exempel. Ändra värdena för att testa andra scenarier."

When the user adjusts a preset, the displayed name should switch to "Egen modell baserad på [preset name]" to avoid confusion about what is being shown.
