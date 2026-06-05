# Calculation rules

## Tax year and rule version

This document describes rules for **tax year 2026** (income year 2026, declared spring 2027). All numbers are sourced from Skatteverket and ekonomifakta.se as of May 2026. See `docs/08_source_notes.md` for retrieval URLs.

The application must store all rules in versioned JSON/TS files (e.g. `src/data/tax_rules_2026.ts`) with `effectiveFrom` and `effectiveTo`. Older or projected rule sets may coexist in additional files.

## Foundational principle

The app is a pedagogical calculator, not a legal tax calculator. Every result must be labelled with its verification status. However:

**Pedagogical simplification is not a licence for incorrect numbers.** Even simplified models must be numerically correct given their stated assumptions. A "simplified" interest deduction must still match Skatteverket's interest-deduction result when given the same inputs and the same simplifying assumptions.

The app must distinguish between:

1. theoretical maximum
2. generated reduction from user inputs
3. actually usable reduction after applying the statutory reduction order against the tax pool
4. unused reduction because tax capacity is insufficient
5. required private spending or investment

## Reduction order (statutory)

Multiple reductions are taken from the same tax pool in a specific statutory order. The MVP must use the actual statutory order, not an invented one. The order was verified 2026-05-28 against the Riksdagen version amended through SFS 2026:465:

1. Skattereduktion för sjöinkomst
2. Skattereduktion för allmän pensionsavgift
3. Jobbskatteavdrag
4. Skattereduktion för sjuk- och aktivitetsersättning
5. Skattereduktion för förvärvsinkomst (förvärvsinkomstavdraget)
6. Regional skattereduktion
7. Skattereduktion för underskott av kapital (interest deduction sits here)
8. Skattereduktion för hushållsarbete (ROT and RUT)
9. Skattereduktion för installation av grön teknik
10. Skattereduktion för gåva
11. Skattereduktion för avgift till a-kassa

Source: https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/inkomstskattelag-19991229_sfs-1999-1229/

The order matters because reductions which fall outside the available tax pool become unusable. Investor deduction and green technology, falling near the bottom, are the most likely to become unusable when tax capacity is tight.

Tax pool composition: kommunal inkomstskatt + statlig inkomstskatt + fastighetsskatt + fastighetsavgift. Jobbskatteavdrag and some other reductions may only be deducted against kommunal inkomstskatt; skattereduktion för allmän pensionsavgift may not exceed the sum of state and municipal income tax.

Current implementation note: the app models the income-tax part of this pool plus kommunal fastighetsavgift for finished small houses. State property tax and other property categories are out of MVP scope.

## Grundavdrag (basic deduction)

Mandatory. The grundavdrag reduces taxable income (not tax). It is computed from a piecewise function of annual income and the prisbasbelopp.

For 2026:

- Prisbasbelopp 2026: 59 200 SEK (per regeringen.se Beräkningskonventioner 2026, Fi2025/01695 — confirm against SCB)
- Maximum grundavdrag: approximately 45 600 SEK
- Minimum grundavdrag: approximately 17 400 SEK
- Förhöjt grundavdrag for those aged 66+ at the start of the income year

The formula is complex and piecewise. The implementation must use Skatteverket's exact formula, not an approximation. Reference: https://www.skatteverket.se/privat/skatter/arbeteochinkomst/grundavdrag.4.3810a01c150939e893f1a83b.html

Test cases must include:

- Annual income 100 000 → expected grundavdrag (verify against Skatteverket)
- Annual income 250 000 → expected grundavdrag
- Annual income 500 000 → expected grundavdrag
- Annual income 1 000 000 → expected grundavdrag (constant at maximum, then declining)
- Same with förhöjt grundavdrag for ages 66+

## Statlig inkomstskatt (state income tax)

Mandatory. 20 % on the part of beskattningsbar förvärvsinkomst (annual income minus grundavdrag) that exceeds the skiktgräns.

For 2026:

- Skiktgräns: 643 000 SEK
- Brytpunkt (annual income before grundavdrag) under 66 år: 660 400 SEK (≈ 55 033 SEK/month)
- Brytpunkt 66+: 760 500 SEK (≈ 63 375 SEK/month)

Source: ekonomifakta.se / Skatteverket / regeringen.se. Both ekonomifakta.se and Fortnox give the 2026 brytpunkt as 660 400 SEK for under 66 år.

Test cases:

- Annual income 500 000 → 0 SEK statlig inkomstskatt
- Annual income 660 400 → ≈ 0 SEK statlig inkomstskatt (at brytpunkt, given typical grundavdrag)
- Annual income 800 000 → 20 % on (annual income − grundavdrag − 643 000)

## Kommunalskatt (municipal income tax)

Mandatory. The rate varies by municipality and region. Skatteverket publishes a list per year.

The rule file must include the official 2026 rates for all 290 municipalities. Range is approximately 29.0 % to 35.3 %.

Source: https://www.scb.se/hitta-statistik/statistik-efter-amne/offentlig-ekonomi/finanser-for-den-kommunala-sektorn/kommunalskatterna/pong/tabell-och-diagram/totala-kommunala-skattesatser-2026-kommunvis/

`src/data/municipalities_2026.ts` contains all 290 municipalities from SCB's 2026 table. Begravningsavgift is sourced separately from Skatteverket:

- Stockholm: 0.070 %
- Tranås: 0.285 %
- Övriga kommuner: 0.292 %

Test cases:

- Stockholm 2026 rate (verify) on 500 000 SEK beskattningsbar inkomst
- Kiruna 2026 rate (verify) on 500 000 SEK beskattningsbar inkomst
- Demonstrate that the same household has different reduction usability in different municipalities

## Allmän pensionsavgift och dess skattereduktion

Mandatory. 7 % of pensionsgrundande inkomst up to a ceiling (7,5 inkomstbasbelopp). Fully compensated by a skattereduktion under normal circumstances.

For 2026:

- Inkomstbasbelopp 2026: verify against SCB before public launch
- 7,5 inkomstbasbelopp ceiling: ≈ 614 000 SEK (approximate, verify)
- The skattereduktion equals the avgift itself when there is enough kommunalskatt to deduct it from

Source: https://www.skatteverket.se/

## Skattereduktion för förvärvsinkomst

Mandatory in the tax-capacity model because it is taken before capital deficit, ROT/RUT, and green technology.

For 2026:

- 0 SEK at beskattningsbar förvärvsinkomst up to 40 000 SEK
- 0.75 % of the difference between beskattningsbar förvärvsinkomst and 40 000 SEK between 40 000 and 240 000 SEK
- 1 500 SEK at beskattningsbar förvärvsinkomst above 240 000 SEK
- May only be deducted against municipal income tax

Source: Skatteverket technical description of the 2026 tax tables (SKV 433), section 7.5.4.

## Regional skattereduktion

Mandatory when a scenario municipality is one of the affected municipalities.

For 2026:

- Up to 1 675 SEK per person per year
- Requires residence/hemortskommun in an affected municipality on 1 November before the tax year
- Requires municipal income tax in an affected municipality
- May only be deducted against municipal income tax

`src/data/municipalities_2026.ts` marks all 76 municipalities listed by Skatteverket as eligible. Kiruna is one of the default scenario examples; Luleå is intentionally not eligible.

Source: https://www.skatteverket.se/privat/skatter/arbeteochinkomst/skattereduktioner.4.3810a01c150939e893f1a17e.html

## Public service-avgift

Mandatory in the tax pool. Maximum ≈ 1 400 SEK per person per year for 2026 (verify). Cannot be reduced by skattereduktioner.

Source: https://www.skatteverket.se/

## Kommunal fastighetsavgift

Included in the reduction tax-capacity pool for finished small houses.

For 2026:

- Small house rate: 0.75 % of taxeringsvärde
- Maximum: 10 425 SEK per year
- Included in the full reduction pool, but not in the municipal-income-tax-only pool for jobbskatteavdrag, förvärvsinkomstavdrag, or regional skattereduktion
- Bostadsrätt and rental scenarios use 0 SEK personal property fee because the individual does not pay the association's or landlord's property fee through personal income tax

Source: https://skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html

## Jobbskatteavdrag (job tax credit)

Mandatory. Must use Skatteverket's actual formula, not an approximation.

For 2026:

- Maximum: ≈ 52 400 SEK/year (≈ 4 366 SEK/month) for under 66 år
- Separate formula for people aged 66+. Do not compare this amount alone with the under-66 amount as "total tax relief"; the enhanced basic deduction affects taxable income separately.
- Formula is piecewise and depends on arbetsinkomst, prisbasbelopp, kommunal skattesats, and grundavdrag
- Computed only against kommunal inkomstskatt (not statlig)

The 2026 strengthening adds approximately 400 SEK/month at the strongest point compared to 2025.

The formula is described in 67 kap. 5–9 §§ IL. Codex must implement it exactly, not via a polynomial fit.

Source: https://www.ekonomifakta.se/sakomraden/skatt/skatt-pa-arbete/jobbskatteavdraget_1212612.html and 67 kap. IL.

Test cases (against Skatteverket's "Räkna ut din skatt" tool):

- Monthly income 25 000 SEK, age 35, Stockholm 2026 → expected jobbskatteavdrag (record from Skatteverket)
- Monthly income 40 000 SEK, age 35, Stockholm 2026 → expected jobbskatteavdrag
- Monthly income 55 000 SEK, age 35, Stockholm 2026 → expected jobbskatteavdrag (at brytpunkt)
- Monthly income 80 000 SEK, age 35, Stockholm 2026 → expected jobbskatteavdrag
- Same as above for age 67
- Same as above for a low-tax kommun and a high-tax kommun

Display:

"Jobbskatteavdraget beräknas enligt Skatteverkets formel och kan endast räknas av mot kommunal inkomstskatt."

## ROT/RUT

Verified for 2026:

- ROT: 30 % of labour cost (material is not eligible)
- RUT: 50 % of labour cost
- UI input is eligible labour cost before tax reduction, paid/purchased during the income year. Users must not enter the tax reduction amount itself.
- Material, travel, equipment rental and other non-labour costs are excluded from the input.
- Per-person cap: 75 000 SEK combined ROT+RUT
- Per-person sub-cap: 50 000 SEK ROT
- Two-adult household: each adult has their own ceiling, so up to 150 000 SEK combined, of which up to 100 000 SEK ROT
- ROT requires owned housing; RUT does not
- Both require the household to actually have enough tax to reduce after higher-priority reductions

Note: the 2024 split-ceiling rule and the 2025 temporary 50 % ROT rate are **no longer active**. From 2026-01-01, ROT is 30 % again.

Source: https://www.skatteverket.se/privat/fastigheterochbostad/rotarbeteochrutarbete.4.2e56d4ba1202f95012080002966.html

Display warning when relevant:

"Fyll i arbetskostnaden före avdrag. Appen räknar själv ut ROT/RUT-beloppet. Material, resor och maskinhyra ska inte tas med."

Test cases:

- Single adult, 100 000 SEK eligible ROT labour → reduction 30 000 SEK
- Single adult, 200 000 SEK eligible ROT labour → reduction capped at 50 000 SEK
- Single adult, 100 000 SEK ROT + 80 000 SEK RUT → 30 000 + 40 000 = 70 000 SEK (under combined cap)
- Single adult, 200 000 SEK ROT + 100 000 SEK RUT → ROT capped at 50 000, combined capped at 75 000 → 50 000 ROT + 25 000 RUT
- Two adults, 200 000 SEK ROT + 200 000 SEK RUT split equally → 100 000 ROT + 100 000 RUT, combined cap 150 000 → e.g. 100 000 ROT + 50 000 RUT
- Insufficient tax capacity case

## Grön teknik

Verified for 2026. Three categories with different rates:

- Solceller (grid-connected photovoltaic system): **15 %** of labour + material cost (lowered from 20 % on 2025-07-01)
- System för lagring av egenproducerad elenergi (battery): **50 %** of labour + material cost
- Laddningspunkt för elfordon (charging point): **50 %** of labour + material cost

Per-person ceiling: 50 000 SEK per year, shared across all three categories.

Two-adult household: up to 100 000 SEK total per year (split per ownership).

Conditions:

- Installation must be on a residence owned by the claimant
- The entered cost is for installations started, completed and paid during the income year
- Only labour and material costs are eligible; equipment/travel/other contractor costs are excluded
- Not available for rental tenants or BRF-owned installations
- Battery installation only qualifies when connected to solar installation. In the model this is represented by either simultaneous solar cost or the "existing solar" input. Existing solar only unlocks battery eligibility; it does not create a solar deduction for past installations.
- Material must be purchased from the same firm doing the installation to be eligible

Source: https://www.skatteverket.se/privat/fastigheterochbostad/gronteknik/safungerarskattereduktionenforgronteknik.4.676f4884175c97df4192870.html

Display warning:

"Grön teknik gäller nya installationer som påbörjas, slutförs och betalas under året. Befintliga solceller kan låsa upp batteriavdrag men ger inget avdrag i sig."

Test cases:

- 100 000 SEK solar → 15 000 SEK reduction
- 100 000 SEK battery → 50 000 SEK reduction (at per-person cap)
- 100 000 SEK charging point → 50 000 SEK reduction (at per-person cap)
- 100 000 SEK solar + 100 000 SEK battery → 15 000 + 35 000 = 50 000 SEK (at per-person cap)
- Same as above for two adults → 100 000 SEK ceiling total
- Solar in rental → 0 SEK (locked)

## Investeraravdrag (investor deduction)

Verified for 2026:

- Maximum qualified investment per person per year: 1 300 000 SEK
- Deduction base: 50 % of qualified investment → up to 650 000 SEK per person
- The avdrag is in inkomstslaget kapital
- A separate skattereduktion ensures the effect is always 30 % of the avdrag (i.e. 30 % of the avdragsbas)
- Maximum tax effect per person: 195 000 SEK
- Maximum tax effect for two adults: 390 000 SEK
- Investment in a single company by all individuals combined > 20 000 000 SEK reduces the underlag

Source: https://www.skatteverket.se/privat/skatter/vardepapper/investeraravdrag.4.10cbb69314111c2d94ba38b.html

Important: investeraravdrag is reclaimed (återförs) if the shares are sold within 5 years or if value transfers occur. This is not part of MVP calculation but should be mentioned on the support card.

Reduction order treatment:

- Investeraravdrag is an avdrag in inkomstslaget kapital, not its own 67 kap. reduction category.
- If it creates or increases a capital deficit, the investeraravdrag part gives 30 % reduction regardless of whether the household's total capital deficit exceeds 100 000 SEK.
- The app therefore applies its tax effect through the same position as underskott av kapital in the reduction order and shares that category's tax-capacity limit with ordinary capital-deficit reduction.

Display warning:

"Investeraravdraget gäller endast kvalificerade investeringar i mindre företag (max 50 anställda, omsättning max 80 mkr) och förutsätter att andelarna behålls i minst 5 år. Återföring sker vid förtida försäljning eller värdeöverföring."

Test cases:

- Investment 0 → 0 SEK reduction
- Investment 100 000 SEK → 50 % avdrag = 50 000 SEK avdragsbas → 30 % skattereduktion = 15 000 SEK
- Investment 1 300 000 SEK → 195 000 SEK tax effect
- Investment 2 000 000 SEK per person → still capped at 195 000 SEK
- Two adults at 1 300 000 SEK each → 390 000 SEK total

## Ränteavdrag / underskott av kapital

This was the area where the v1 specification was weakest. The correct rule:

- The 30 % / 21 % brytpunkt applies to the **total kapitalunderskott**, not to mortgage interest alone.
- Kapitalunderskott = capital expenses (mortgage interest, other interest expenses, deductible capital losses) − capital income.
- In the public UI, "Kapital på ISK eller KF" is entered per adult because the tax-free level is personal. Each adult's net schablonintäkt is calculated as taxable base = max(personal ISK/KF capital base − 300 000 SEK, 0), schablonintäkt = taxable base × 3.55 %. The corresponding effective tax is 1.065 %, but the MVP uses the net schablonintäkt for capital-deficit netting rather than modelling a complete capital-tax return.
- The brytpunkt at 100 000 SEK is per person.
- 30 % skattereduktion on underskott up to 100 000 SEK per person.
- 21 % skattereduktion on the part of underskott exceeding 100 000 SEK per person.
- The skattereduktion is taken from the full tax pool, not just kapitalskatt.

Implication: a household with significant capital income has a smaller capital deficit and therefore a smaller interest reduction, even at the same mortgage interest cost.

Splitting between adults: by default, mortgage interest is reported by the person who has paid it. The MVP should split equally between adults if the property is jointly owned and not otherwise specified, but expose a slider for non-50/50 splits.

Source: https://www.skatteverket.se/privat/skatter/arbeteochinkomst/underskottavkapital.4.10cbb69314111c2d94ba38b.html, https://www.skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html and 65 kap. 9 § IL

Display warning:

"Ränteavdraget beräknas på underskottet av kapital, inte enbart på räntekostnaden. Kapital på ISK/KF räknas som schablonintäkt i modellen och minskar underskottet tillsammans med andra kapitalinkomster."

Test cases:

- 3 000 000 SEK mortgage @ 4 %, split between 2 adults, no other capital income → 120 000 SEK interest → 60 000 SEK per person → 30 % × 60 000 = 18 000 SEK per person, household total 36 000 SEK
- 7 000 000 SEK mortgage @ 4 %, split between 2 adults, no other capital income → 280 000 SEK interest → 140 000 SEK per person → (30 % × 100 000) + (21 % × 40 000) = 30 000 + 8 400 = 38 400 SEK per person, household total 76 800 SEK
- Same as above with 20 000 SEK capital income per person → underskott 120 000 SEK per person → (30 % × 100 000) + (21 % × 20 000) = 30 000 + 4 200 = 34 200 SEK per person, household total 68 400 SEK
- Single adult, 1 000 000 SEK mortgage @ 4 %, 350 000 SEK ISK/KF capital → 40 000 SEK interest − ((350 000 − 300 000) × 3.55 %) = 38 225 SEK deficit → 30 % × 38 225 = 11 467.50 SEK
- Single adult, 3 000 000 SEK mortgage @ 4 %, no capital income → 120 000 SEK interest, 30 % × 100 000 + 21 % × 20 000 = 30 000 + 4 200 = 34 200 SEK
- Same household, but renter, mortgage 0 → 0 SEK (locked)

## Currency and rounding

- Use whole SEK amounts in the UI.
- Internal calculations use decimal.js or integer öre to avoid floating-point errors.
- Use Intl.NumberFormat for locale-aware formatting.
- Round to whole SEK only at the display layer.

Examples:

- `cirka 76 800 kr`
- `SEK 76,800`
- The audit trail may display öre precision for traceability.

## User-facing rule clarity

Each support category must show:

- amount
- required condition
- required input/spending/investment
- whether it is simplified
- whether tax capacity limits it
- a link to the audit trail
- a link to the primary source

## Mechanisms documented but not modelled

These mechanisms are **not** part of the MVP calculation engine but are mentioned on the assumptions page so the app is honest about what it excludes:

- Bostadsbidrag, bostadstillägg, försörjningsstöd, barnbidrag (these mostly help lower-income households and excluding them would skew the picture)
- 3:12-reglerna (closely-held company dividend rules) — quantitatively the largest deduction-like mechanism in Sweden
- Full ISK/KF declaration logic beyond the simplified schablon input used in ränteavdraget
- Reseavdrag (changed for 2026 — beloppsgräns höjd från 11 000 till 15 000 kr)
- Tjänstepensionsavdrag (limited but exists for self-employed)
- Avdrag för dubbel bosättning, tjänsteresor, hemmakontor
- Sjuk- och aktivitetsersättning skattereduktion
- Förvärvsinkomstavdraget
- Skattereduktion för gåva
- Skattereduktion för fackföreningsavgift
- Skattereduktion för avgift till a-kassa

See `docs/15_missing_tax_mechanisms.md` for the full discussion of which of these should be added in later phases.
