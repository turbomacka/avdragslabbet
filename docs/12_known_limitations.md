# Known limitations

## Legal precision

The MVP is not a legal tax calculator and must not be presented as one. It is a pedagogical tool that uses Skatteverket's published rules to show mechanisms.

Even within its pedagogical scope, the MVP makes the following deliberate simplifications. Each is labelled `simplified` in the rule files and the UI:

- **Underskott av kapital** — only mortgage interest and user-supplied capital income are considered. Other capital expenses (interest on student loans below 100 000 SEK income, etc.) and complex capital-gain offsets are ignored.
- **Jobbskatteavdrag for self-employed** — only employment income is modelled. Aktiv näringsinkomst from enskild firma works similarly but is not separately tested.
- **Sjuk- och aktivitetsersättning skattereduktion** — not modelled (the user is assumed to have arbetsinkomst).
- **A-kassa skattereduktion** — not modelled (assumed user is employed).
- **Fastighetsskatt beyond finished small houses** — kommunal fastighetsavgift for finished small houses is modelled. State property tax, unfinished properties, commercial properties, and other special property categories are not modelled.
- **Reduktionsordningen** — implemented per 67 kap. IL and verified against Riksdagen 2026-05-28. Re-verify if launch happens after later statutory amendments.

These are not bugs; they are documented simplifications. The app must clearly state them.

## Mechanisms not modelled at all (MVP)

These mechanisms exist in the Swedish tax system but are out of MVP scope. They are listed on the assumptions page so users understand what the model excludes:

### Transfer payments

- Bostadsbidrag, bostadstillägg
- Försörjningsstöd
- Barnbidrag och flerbarnstillägg
- Underhållsstöd
- Studiestöd / studiemedel
- Sjukpenning, föräldrapenning, pension (as separate income types, with their own tax-credit rules)

Excluding these systematically understates support that reaches lower-income households. The assumptions page must explicitly say so.

### Capital and investment

- 3:12-reglerna (closely-held company dividend rules) — quantitatively the largest deduction-like mechanism in Sweden
- ISK och kapitalförsäkring schablonskatt (1,065 % for 2026, with 300 000 SEK grundavdrag from 2026)
- State property tax and special property categories as extra tax capacity for reductions
- Skogsavdrag, betalningsplaner
- Tjänstepensionsavdrag (limited; mostly for self-employed)

### Travel and work-related

- Reseavdrag (beloppsgräns höjd till 15 000 SEK för 2026)
- Avdrag för dubbel bosättning
- Tjänsteresor och hemmakontor

### Other skattereduktioner

- Skattereduktion för gåva till ideell verksamhet
- Skattereduktion för fackföreningsavgift
- Skattereduktion för avgift till a-kassa
- Skattereduktion för mikroproduktion av förnybar el (slopad från 2026)

## Source updates

Tax rules and salary presets must be reviewed and updated regularly. Each rule file is versioned by year. When a rule changes mid-year, both `effectiveFrom` and `effectiveTo` are used to track the change.

The app should display the active ruleset version on the assumptions page.

## Language quality

The MVP publicly supports only sv and en. Other locales (ar, fi, so, fa) have infrastructure in place but are hidden until a native speaker has reviewed the translation.

Arabic and Persian/Dari RTL layouts must be manually tested even before public release of those locales.

## Occupational presets

Occupation presets are illustrative and must always show source, year, and whether the number is median or approximation. Salary data should come from SCB lönestatistik with the most recent publication year.

## Removed presets

The "Statsministerlön" preset has been removed (see decision log). It is replaced by "Höginkomsttagare 2 mkr/år", which represents an income level without claiming to model a named individual.

## Open questions for Codex to resolve before public launch

- [x] Förvärvsinkomstavdraget is in MVP scope because it affects tax capacity before household supports.
- [ ] Should reseavdraget be in MVP scope? It is highly relevant to the "who benefits from deductions" question (commuting bilpendlare in suburbs) but adds significant complexity.
- [ ] Should ISK schablonskatt be modelled? Strong pedagogical relevance for the capital-and-investment narrative.
- [ ] What is the threshold for marking a result `unverified` vs `simplified`? Suggested: `simplified` requires that the simplification is documented and the simplified result is still correct given its stated assumptions. `unverified` means the value has no primary source confirmation at all.

## What this MVP is not

- A complete tax calculator
- A declaration tool
- A replacement for Skatteverket's services
- A claim about any named individual's finances
- A complete picture of Swedish public support
- A legal advisory product

What this MVP is:

- A tool to help a Swedish citizen, journalist, teacher, or curious user see how a small set of well-known deduction and reduction mechanisms work, why they unlock or lock for different households, and how their effect depends on the household's underlying situation
