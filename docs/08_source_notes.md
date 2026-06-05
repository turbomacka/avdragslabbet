# Source notes

## Purpose

This file tracks every source used by the calculation engine. The app must be transparent about its sources.

Every numerical constant in the rule files must be traceable to one of the sources here.

## Source verification protocol

A source is acceptable for `verificationStatus: verified` only if it is:

1. A primary government source (Skatteverket, regeringen.se, riksdagen.se, SCB, Försäkringskassan), or
2. A statute reference (e.g. 67 kap. inkomstskattelagen), or
3. A regulation in SFS (Svensk författningssamling)

Secondary sources (ekonomifakta.se, news articles, accounting firms, banks) may be used to identify what value to look for, but the actual rule must cite the primary source.

If a value cannot be confirmed against a primary source, the rule must be flagged `verificationStatus: unverified` and excluded from public output.

## Primary source registry

### ROT/RUT

- Primary: https://www.skatteverket.se/privat/fastigheterochbostad/rotarbeteochrutarbete.4.2e56d4ba1202f95012080002966.html
- Statutory: 67 kap. 11–19 §§ inkomstskattelagen (1999:1229)
- Confirmed values for 2026:
  - ROT 30 % of labour cost (50 % temporary rate from 2025 has expired)
  - RUT 50 % of labour cost
  - Combined cap 75 000 SEK per person per year
  - ROT sub-cap 50 000 SEK per person per year
- App input is eligible labour cost before tax reduction. Material, travel and equipment rental are not included.
- Retrieved: May 2026

### Grön teknik

- Primary: https://www.skatteverket.se/privat/fastigheterochbostad/gronteknik/safungerarskattereduktionenforgronteknik.4.676f4884175c97df4192870.html
- Statutory: lag (2020:1066) om skattereduktion för installation av grön teknik
- Confirmed values for 2026:
  - Solceller (grid-connected solar): 15 % of labour + material cost (lowered from 20 % on 2025-07-01)
  - Lagring av egenproducerad el (battery, must be coupled to solar): 50 %
  - Laddningspunkt elfordon: 50 %
  - Per-person cap: 50 000 SEK per year
- Eligible cost is labour and material for installations started, completed and paid during the income year. Existing installations are not entered as cost.
- The app's `existingSolar` input means the battery is treated as connected to an already existing solar installation. Without simultaneous solar cost or `existingSolar`, battery-only input is locked.
- Retrieved: 2026-06-05

### Investeraravdrag

- Primary: https://www.skatteverket.se/privat/skatter/vardepapper/investeraravdrag.4.10cbb69314111c2d94ba38b.html
- Capital deficit treatment: https://www.skatteverket.se/privat/skatter/vardepapper/deklareraaktierochovrigavardepapper/kvittningochkvotering.4.7be5268414bea0646945a21.html
- Statutory: 43 kap. inkomstskattelagen + särskilda skattereduktionsregler
- Confirmed values for 2026:
  - Max underlag: 1 300 000 SEK per person per year
  - Avdrag: 50 % av underlaget → max 650 000 SEK
  - Skattereduktion: 30 % av avdragsbasen → max 195 000 SEK per person per year
  - If investeraravdrag is part of a capital deficit, that part always gives 30 % reduction regardless of deficit size
  - Återföring vid avyttring inom 5 år eller värdeöverföring
- Retrieved: May 2026

### Underskott av kapital (ränteavdrag)

- Primary: https://www.skatteverket.se/privat/skatter/arbeteochinkomst/underskottavkapital.4.10cbb69314111c2d94ba38b.html
- Statutory: 65 kap. 9 § inkomstskattelagen
- Confirmed values:
  - 30 % skattereduktion on underskott up to 100 000 SEK per person
  - 21 % skattereduktion on the part exceeding 100 000 SEK per person
  - Brytpunkten is per person
  - Underskott = sum of capital expenses minus capital income
- Retrieved: May 2026

### ISK/KF schablon for capital-netting

- Primary: https://www.skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html
- Confirmed values for income year 2026:
  - 300 000 SEK tax-free base for combined ISK, capital insurance and PEPP savings
  - 3.55 % schablonintäkt rate
  - 30 % capital tax rate, giving 1.065 % effective tax above the tax-free base
- Model use: the UI input "Kapital på ISK eller KF" is collected per adult, because the 300 000 SEK tax-free base is personal. Each adult's net schablonintäkt is converted for ränteavdragets kapitalnetto. Full ISK/KF declaration mechanics remain outside MVP.
- Retrieved: 2026-06-05

### Jobbskatteavdrag

- Primary: Skatteverket, teknisk beskrivning av skattetabeller 2026 (SKV 433): https://skatteverket.se/download/18.1522bf3f19aea8075ba55c/1766385913260/teknisk-beskrivning-skv-433-2026-utgava-36.pdf
- Statutory: 67 kap. 5–9 §§ inkomstskattelagen
- Secondary (for parameters): https://www.ekonomifakta.se/sakomraden/skatt/skatt-pa-arbete/jobbskatteavdraget_1212612.html
- Confirmed values for 2026:
  - Prisbasbelopp: 59 200 SEK
  - Under-66 formula thresholds: 0.91, 3.24, and 8.08 PBB
  - Under-66 formula parameters: 38.74 %, 25.10 %, 1.813 PBB, 3.027 PBB
  - 66+ formula thresholds: 1.75 and 5.24 PBB
  - 66+ formula parameters: 22 %, 0.2635 PBB + 7 %, 0.6293 PBB
  - Only deductible from kommunal inkomstskatt
  - Formula is piecewise; implementation follows Skatteverkets technical description of the statutory calculation, not an approximation
- The 66+ job-tax-credit amount alone is not asserted to be greater than the under-66 amount at every income; the enhanced basic deduction is modelled separately.
- Retrieved: May 2026

### Grundavdrag

- Primary: Skatteverket, teknisk beskrivning av skattetabeller 2026 (SKV 433): https://skatteverket.se/download/18.1522bf3f19aea8075ba55c/1766385913260/teknisk-beskrivning-skv-433-2026-utgava-36.pdf
- Table source: https://www.skatteverket.se/privat/skatter/arbeteochinkomst/askattsedelochskattetabeller/grundavdrag.4.6d02084411db6e252fe80009078.html
- Statutory: 63 kap. inkomstskattelagen
- Confirmed values for 2026:
  - Prisbasbelopp: 59 200 SEK
  - Ordinary formula thresholds: 0.99, 2.72, 3.11, and 7.88 PBB
  - Ordinary formula parameters: 0.423 PBB, 20 %, 0.77 PBB, 10 %, 0.293 PBB
  - Förhöjt grundavdrag for people aged 66+ at the start of the income year
  - Implementation follows Skatteverkets 2026 technical formula and uses table-derived examples as unit tests
- Retrieved: May 2026

### Statlig inkomstskatt

- Primary: regeringen.se / Skatteverket
- Statutory: 65 kap. inkomstskattelagen
- Confirmed values for 2026:
  - 20 % on beskattningsbar förvärvsinkomst above skiktgränsen
  - Skiktgräns 2026: 643 000 SEK
  - Brytpunkt under 66 år: 660 400 SEK (≈ 55 033 SEK/månad)
  - Brytpunkt 66+: 760 500 SEK (≈ 63 375 SEK/månad)
- Retrieved: May 2026

### Allmän pensionsavgift

- Primary: Skatteverket, teknisk beskrivning av skattetabeller 2026 (SKV 433): https://skatteverket.se/download/18.1522bf3f19aea8075ba55c/1766385913260/teknisk-beskrivning-skv-433-2026-utgava-36.pdf
- Statutory: lag om allmän pensionsavgift
- Confirmed values:
  - 7 % of pensionsgrundande inkomst
  - No fee when the base is below 25 042 SEK
  - Fee base ceiling 673 038 SEK
  - Maximum fee 47 100 SEK after rounding to nearest hundred; 50 SEK rounds down
  - Skattereduktion equivalent to the avgift (i praktiken neutral för de flesta)

### Skattereduktion för förvärvsinkomst

- Primary: Skatteverket, teknisk beskrivning av skattetabeller 2026 (SKV 433): https://skatteverket.se/download/18.1522bf3f19aea8075ba55c/1766385913260/teknisk-beskrivning-skv-433-2026-utgava-36.pdf
- Confirmed 2026 values:
  - No reduction up to 40 000 SEK beskattningsbar förvärvsinkomst
  - 0.75 % of the amount above 40 000 SEK between 40 000 and 240 000 SEK
  - Maximum 1 500 SEK above 240 000 SEK
  - Only deductible from municipal income tax

### Regional skattereduktion

- Primary: https://www.skatteverket.se/privat/skatter/arbeteochinkomst/skattereduktioner.4.3810a01c150939e893f1a17e.html
- Confirmed values:
  - Up to 1 675 SEK per person per year
  - Only for listed sparsely populated municipalities
  - Only deductible from municipal income tax
- `src/data/municipalities_2026.ts` marks all 76 listed municipalities as eligible, based on Skatteverkets county-by-county list.

### Kommunalskatt

- Primary: https://www.scb.se/hitta-statistik/statistik-efter-amne/offentlig-ekonomi/finanser-for-den-kommunala-sektorn/kommunalskatterna/pong/tabell-och-diagram/totala-kommunala-skattesatser-2026-kommunvis/
- `src/data/municipalities_2026.ts` contains all 290 municipalities from SCB's 2026 table.
- Format: { kommun, kommunalskatt, regionskatt, begravningsavgift, regional skattereduktion eligibility }
- Begravningsavgift source: https://www.skatteverket.se/privat/skatter/arbeteochinkomst/askattsedelochskattetabeller/begravningsavgift.4.1ee2ea81054cf37b1c800030.html
- Confirmed 2026 burial fee:
  - Stockholm: 0.070 %
  - Tranås: 0.285 %
  - Övriga kommuner: 0.292 %

### Reduktionsordning

- Statutory: 67 kap. inkomstskattelagen
- Verified 2026-05-28 against Riksdagen's current consolidated text, amended through SFS 2026:465.
- Implemented order: sjöinkomst, allmän pensionsavgift, jobbskatteavdrag, sjuk- och aktivitetsersättning, förvärvsinkomst, regional skattereduktion, underskott av kapital, hushållsarbete, grön teknik, gåva, a-kassa.
- Source for verification: https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/inkomstskattelag-19991229_sfs-1999-1229/

### Public service-avgift

- Primary: https://www.skatteverket.se/privat/skatter/arbeteochinkomst/askattsedelochskattetabeller/publicserviceavgift.4.22501d9e166a8cb399f31dd.html
- Confirmed 2026 values:
  - Rate: 1 % of beskattningsbar förvärvsinkomst below threshold
  - Maximum: 1 184 SEK per person
  - Threshold for maximum fee: 118 428 SEK

### Kommunal fastighetsavgift

- Primary: https://skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html
- Context source: https://www.skatteverket.se/privat/fastigheterochbostad/fastighetsavgiftochfastighetsskatt.4.69ef368911e1304a625800013531.html
- Confirmed 2026 values for finished small houses:
  - 0.75 % of taxeringsvärde
  - Maximum 10 425 SEK per year
- Bostadsrätt: the association pays property fee/property tax; the individual member does not pay it directly through the personal income-tax calculation.
- MVP scope: finished small house (`housingType: house`) only. State property tax for other property types remains out of scope.

### Prisbasbelopp och inkomstbasbelopp 2026

- Primary: Skatteverket, teknisk beskrivning av skattetabeller 2026 (SKV 433): https://skatteverket.se/download/18.1522bf3f19aea8075ba55c/1766385913260/teknisk-beskrivning-skv-433-2026-utgava-36.pdf
- Used in: grundavdrag formula, jobbskatteavdrag formula, allmän pensionsavgift ceiling
- 2026 prisbasbelopp: 59 200 SEK
- Allmän pensionsavgift uses Skatteverkets stated 2026 fee-base ceiling (673 038 SEK), so the app does not currently need a separate public inkomstbasbelopp constant.

## Salary data

Occupation presets should be based on sourced median monthly salary data from SCB.

Each occupation preset must include:

- source name (SCB lönestatistik)
- source URL
- year (most recent SCB publication)
- whether the number is median or approximation
- the specific occupation code (SSYK) where applicable

Current starter set:

- `src/data/occupations.ts` contains a SCB-backed set from 2025 salary-spread tables for median Sweden, undersköterska, grundskollärare, gymnasielärare, grundutbildad sjuksköterska, mjukvaru-/systemutvecklare, polis, civilingenjör, IT-konsult mapped to SSYK 251, universitetslektor, and professor.
- Municipal-sector medians are sourced from SCB's "Genomsnittlig månadslön efter yrke, kommuner, 2025".
- Central-government-sector medians are sourced from SCB's 2025 salary-spread table for state employees.
- Private white-collar-sector medians are sourced from SCB's 2025 salary-spread table for private-sector tjänstemän.
- The high-income 2 mkr preset is marked `simplified` because it is an illustrative income level, not an occupation median.
- `industriarbetare` remains outstanding because SCB's relevant 2025 private-sector worker table reports hourly wages. The MVP must not convert that to monthly salary without a verified monthly-hours convention.

## Language selection rationale

The MVP infrastructure supports six languages:

- Swedish (default, public)
- English (public)
- Arabic (infrastructure only)
- Finnish (infrastructure only)
- Somali (infrastructure only)
- Persian/Dari (infrastructure only)

Rationale:

- Swedish is the main public language in Sweden.
- English is widely used as a bridge language.
- Arabic, Finnish, Somali, and Persian/Dari are important large language groups for civic access in Sweden, based on practical indications (Sweden does not maintain an official register of mother tongues).
- Locales beyond sv/en are infrastructure-ready but hidden from public users until native speakers have reviewed each one. Incorrect civic information in a trusted language is worse than no information at all.

## Tax rule update policy

Tax rules are versioned by year.

Suggested file: `src/data/tax_rules_2026.ts`

When rules change:

1. Create or update year-specific rule file with `effectiveFrom`
2. Close the previous year's rules with `effectiveTo`
3. Update tests
4. Re-capture Skatteverket reference cases
5. Update assumptions page
6. Update source notes
7. Update visible UI copy if needed

## Outstanding verifications

The following must be verified before public launch. List grows and shrinks as work progresses:

- [x] Skatteverket calculator reference captures for all ten reference groups in `src/data/reference_cases/captureBacklog.ts`
- [ ] Remaining occupation median salary preset from SCB lönestatistik: industriarbetare monthly salary or a verified conversion convention from hourly wage
- [ ] Reseavdrag changes for 2026 (beloppsgräns from 11 000 to 15 000 SEK noted but not in MVP scope)
- [x] ISK/KF schablon 2026 for ränteavdrag capital-netting: 3.55 % schablonintäkt, 30 % tax, 300 000 SEK tax-free base per adult

## Disclaimers shown to users

The assumptions page must display, at minimum:

"Beräkningarna i Avdragslabbet baseras på Skatteverkets publika regler för inkomståret 2026. Modellen är pedagogiskt förenklad i delar och ersätter inte deklarationsrådgivning. Senaste uppdatering av regelverket: [datum]. Källor: Skatteverket, regeringen.se, riksdagen.se, SCB. Vissa stöd ingår inte i modellen — se 'Stöd som inte ingår'."
