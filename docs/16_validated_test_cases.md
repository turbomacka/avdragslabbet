# Test cases for Avdragslabbet's calculation engine

## Status of this file

This file contains test cases that Codex must implement and verify against. Every test case is classified into one of three tiers:

- **Tier 1 (Mathematically derivable):** the answer follows deterministically from rules already verified in `docs/03_calculation_rules.md` and `docs/08_source_notes.md`. No external lookup required. **Safe to commit as a passing test immediately.**
- **Tier 2 (Published value):** the answer comes from a primary source cited inline. Codex must implement the test, run it, and confirm the answer matches. If it does not match, the implementation is wrong.
- **Tier 3 (Capture template):** the answer must be captured from Skatteverket's own calculator before the test can pass. The exact URL and exact inputs are provided. Codex must capture the output, paste it into the test, and then verify.

A test case that produces no expected value is **not skipped**. It is implemented with `expected: null` and marked `it.todo()` until the value is captured.

## Verified 2026 constants used below

All constants below are sourced. They are the building blocks of every Tier 1 case in this file.

| Constant | Value | Source |
|---|---|---|
| Prisbasbelopp (PBB) 2026 | 59 200 kr | Regeringen.se, *Beräkningskonventioner 2026* (Fi2025/01695) |
| Skiktgräns 2026 | 643 000 kr | Regeringen.se, *Beräkningskonventioner 2026* |
| Brytpunkt statlig skatt 2026, under 66 år | 660 400 kr | Skatteverket / ekonomifakta.se |
| Brytpunkt statlig skatt 2026, 66+ | 760 500 kr | Skatteverket |
| Statlig inkomstskatt sats | 20 % över skiktgränsen | 65 kap. IL |
| Jobbskatteavdrag max 2026, under 66 | ≈ 52 400 kr/år (≈ 4 366 kr/mån) | ekonomifakta.se |
| Public service-avgift max 2026 | 1 184 kr | ekonomifakta.se |
| Grundavdrag intervall under 66 | ≈ 17 400 – 45 600 kr | Skatteverkets tabell 2026 |
| Grundavdrag formelkonstanter | 0,293 PBB (min), 0,711 PBB-ankare | 63 kap. 3 § IL |
| Grundavdrag avrundning | uppåt till hela 100-tal | Skatteverket rättslig vägledning |
| ROT-sats | 30 % av arbetskostnad | 67 kap. IL, Skatteverket |
| RUT-sats | 50 % av arbetskostnad | 67 kap. IL, Skatteverket |
| ROT-tak per person | 50 000 kr | 67 kap. IL |
| ROT+RUT kombinerat tak per person | 75 000 kr | 67 kap. IL |
| Grön teknik solceller | 15 % | lag 2020:1066, sänkt 2025-07-01 |
| Grön teknik batteri | 50 % | lag 2020:1066 |
| Grön teknik laddpunkt | 50 % | lag 2020:1066 |
| Grön teknik tak per person | 50 000 kr/år | lag 2020:1066 |
| Investeraravdrag, max underlag/person | 1 300 000 kr | 43 kap. IL, Skatteverket |
| Investeraravdrag, avdrag på underlaget | 50 % | 43 kap. IL |
| Investeraravdrag, skatteeffekt på avdragsbas | 30 % | särskild skattereduktionsregel |
| Investeraravdrag max skatteeffekt/person | 195 000 kr | (beräknat: 30 % × 50 % × 1 300 000) |
| Ränteavdrag, brytpunkt per person | 100 000 kr underskott | 65 kap. 9 § IL |
| Ränteavdrag, sats under brytpunkten | 30 % | 65 kap. 9 § IL |
| Ränteavdrag, sats över brytpunkten | 21 % | 65 kap. 9 § IL |

If any of these constants is later found to be wrong, every Tier 1 test built on it must be re-derived. Do not patch test values silently.

---

## Section 1 — ROT and RUT (Tier 1)

Function: `rotRut(rotLabourCost, rutLabourCost, perPersonContext, ruleSet) → ReductionResult`

All inputs in SEK are eligible labour cost before tax reduction, not the reduction amount itself. Material, travel and equipment rental are excluded. Assume sufficient tax capacity unless otherwise stated. "Per person" means a single-adult household; "two adults" doubles the ceilings (50 000 kr ROT each, 75 000 kr combined each).

### 1.1 Pure ROT, under cap

```
Input:  rotLabourCost = 100 000, rutLabourCost = 0, adults = 1
Expected: rotReduction = 30 000, rutReduction = 0, total = 30 000
Reason:  30 % × 100 000 = 30 000, below 50 000 ROT cap, below 75 000 combined cap.
```

### 1.2 Pure ROT, hits ROT sub-cap

```
Input:  rotLabourCost = 200 000, rutLabourCost = 0, adults = 1
Expected: rotReduction = 50 000, rutReduction = 0, total = 50 000
Reason:  30 % × 200 000 = 60 000 → capped at ROT per-person ceiling 50 000.
```

### 1.3 Pure RUT, under cap

```
Input:  rotLabourCost = 0, rutLabourCost = 100 000, adults = 1
Expected: rotReduction = 0, rutReduction = 50 000, total = 50 000
Reason:  50 % × 100 000 = 50 000, below 75 000 combined cap.
```

### 1.4 Pure RUT, hits combined cap

```
Input:  rotLabourCost = 0, rutLabourCost = 200 000, adults = 1
Expected: rotReduction = 0, rutReduction = 75 000, total = 75 000
Reason:  50 % × 200 000 = 100 000 → capped at combined per-person ceiling 75 000.
```

### 1.5 ROT + RUT, both under their per-category amounts but over combined cap

```
Input:  rotLabourCost = 100 000, rutLabourCost = 100 000, adults = 1
Expected: rotReduction = 30 000, rutReduction = 45 000, total = 75 000
Reason:  30 % × 100 000 = 30 000 ROT (within 50 000 cap).
         50 % × 100 000 = 50 000 RUT.
         Sum 80 000 exceeds combined cap 75 000 → RUT trimmed to 45 000.
         (Codex must document the trimming order: ROT taken first, RUT reduced.)
```

### 1.6 ROT at sub-cap + RUT pushed below max by combined cap

```
Input:  rotLabourCost = 200 000, rutLabourCost = 100 000, adults = 1
Expected: rotReduction = 50 000, rutReduction = 25 000, total = 75 000
Reason:  ROT capped at 50 000. Combined cap 75 000 leaves 25 000 for RUT.
```

### 1.7 Two adults, doubled ceilings

```
Input:  rotLabourCost = 300 000, rutLabourCost = 0, adults = 2 (equal split)
Expected: rotReduction = 90 000 (45 000 per person), total = 90 000
Reason:  Split 150 000 each → 30 % × 150 000 = 45 000 each (below 50 000 personal ROT cap).
```

### 1.8 Two adults, both hit ROT sub-cap

```
Input:  rotLabourCost = 400 000, rutLabourCost = 0, adults = 2 (equal split)
Expected: rotReduction = 100 000 (50 000 per person), total = 100 000
Reason:  Split 200 000 each → 30 % × 200 000 = 60 000 → capped at 50 000 per person.
```

### 1.9 Two adults at full combined cap

```
Input:  rotLabourCost = 400 000, rutLabourCost = 300 000, adults = 2 (equal split)
Expected: rotReduction = 100 000, rutReduction = 50 000, total = 150 000
Reason:  Per person: 50 000 ROT (capped) + 25 000 RUT (50 % × 150 000 = 75 000 → trimmed by combined cap to 25 000) = 75 000. Times 2 = 150 000.
```

### 1.10 Locked: rental housing → ROT = 0

```
Input:  housingType = 'rental', rotLabourCost = 100 000, rutLabourCost = 0, adults = 1
Expected: rotReduction = 0, locked = true, reasonKey = 'rot.locked.notOwner'
Reason:  ROT requires owned housing (villa eller bostadsrätt). RUT is unaffected by housing type.
```

### 1.11 Rental: RUT still works

```
Input:  housingType = 'rental', rotLabourCost = 0, rutLabourCost = 80 000, adults = 1
Expected: rotReduction = 0 (locked), rutReduction = 40 000 (50 % × 80 000)
Reason:  RUT does not require owned housing.
```

### 1.12 Insufficient tax capacity (depends on full scenario; see Section 9)

Not a unit test of `rotRut` alone. See integration test 9.4.

---

## Section 2 — Grön teknik (Tier 1)

Function: `grönTeknik({ solar, battery, chargingPoint }, perPersonContext, ruleSet) → ReductionResult`

Per-person cap 50 000 kr/year, shared across all three categories. Two-adult households double the cap if both own the property and have sufficient tax. Battery requires existing or simultaneous solar installation. Solar/battery require owned housing (not rental).

### 2.1 Pure solar, under cap

```
Input:  solar = 100 000, battery = 0, chargingPoint = 0, adults = 1, housingType = 'house'
Expected: 15 000
Reason:  15 % × 100 000 = 15 000.
```

### 2.2 Pure solar, exceeds 50 000-cap base

```
Input:  solar = 400 000, battery = 0, chargingPoint = 0, adults = 1, housingType = 'house'
Expected: 50 000
Reason:  15 % × 400 000 = 60 000 → capped at per-person 50 000.
```

### 2.3 Pure battery (with required existing solar implied), at cap

```
Input:  solar = 0, battery = 100 000, chargingPoint = 0, adults = 1, housingType = 'house', existingSolar = true
Expected: 50 000
Reason:  50 % × 100 000 = 50 000 → at per-person cap.
```

### 2.4 Battery without solar → locked

```
Input:  solar = 0, battery = 100 000, chargingPoint = 0, adults = 1, housingType = 'house', existingSolar = false
Expected: 0, locked = true, reasonKey = 'gronTeknik.battery.requiresSolar'
Reason:  Battery installation only qualifies when paired with existing or simultaneous solar installation.
```

### 2.5 Pure charging point, mid-range

```
Input:  solar = 0, battery = 0, chargingPoint = 40 000, adults = 1, housingType = 'house'
Expected: 20 000
Reason:  50 % × 40 000 = 20 000.
```

### 2.6 Charging point, hits per-person cap

```
Input:  solar = 0, battery = 0, chargingPoint = 200 000, adults = 1, housingType = 'house'
Expected: 50 000
Reason:  50 % × 200 000 = 100 000 → capped at per-person 50 000.
```

### 2.7 Mixed solar + battery, total computed then capped

```
Input:  solar = 100 000, battery = 100 000, chargingPoint = 0, adults = 1, housingType = 'house'
Expected: 50 000
Reason:  15 % × 100 000 = 15 000 (solar) + 50 % × 100 000 = 50 000 (battery) = 65 000 → capped at 50 000.
         (Codex must document the trimming order. Recommendation: trim the larger-rate category last to maximise legal usage.)
```

### 2.8 Mixed solar + battery + charging, all three rates exercised

```
Input:  solar = 50 000, battery = 30 000, chargingPoint = 20 000, adults = 1, housingType = 'house'
Expected: 7 500 + 15 000 + 10 000 = 32 500 (under cap)
Reason:  15 % × 50 000 + 50 % × 30 000 + 50 % × 20 000.
```

### 2.9 Two adults, doubled cap

```
Input:  solar = 0, battery = 0, chargingPoint = 200 000, adults = 2 (equal owners), housingType = 'house'
Expected: 100 000
Reason:  Per-person cap 50 000 × 2 adults. 50 % × 200 000 = 100 000 fits.
```

### 2.10 Locked: rental → all green tech locked

```
Input:  solar = 100 000, battery = 0, chargingPoint = 0, adults = 1, housingType = 'rental'
Expected: 0, locked = true, reasonKey = 'gronTeknik.locked.notOwner'
Reason:  Skatteverket: skattereduktionen för grön teknik gäller endast bostad som ägs av sökanden.
```

### 2.11 Zero input → zero reduction (boundary)

```
Input:  solar = 0, battery = 0, chargingPoint = 0, adults = 1
Expected: 0, locked = false, simplified = false
Reason:  Trivial. No locked reason because no input attempt was made.
```

---

## Section 3 — Investeraravdrag (Tier 1)

Function: `investeraravdrag(qualifiedInvestment, perPersonContext, ruleSet) → ReductionResult`

The legal structure: `avdragsbas = 50 % × qualifiedInvestment`, `skatteeffekt = 30 % × avdragsbas = 15 % × qualifiedInvestment`. Max underlag 1 300 000 kr/person/år → max skatteeffekt 195 000 kr/person/år. The avdrag is in inkomstslaget kapital but a separate skattereduktion ensures the effect is always 30 % of avdragsbas.

### 3.1 Zero investment

```
Input:  qualifiedInvestment = 0, adults = 1
Expected: 0
```

### 3.2 Small investment

```
Input:  qualifiedInvestment = 100 000, adults = 1
Expected: 15 000
Reason:  50 % × 100 000 = 50 000 avdragsbas → 30 % × 50 000 = 15 000 skatteeffekt.
```

### 3.3 Half of ceiling

```
Input:  qualifiedInvestment = 650 000, adults = 1
Expected: 97 500
Reason:  50 % × 650 000 = 325 000 avdragsbas → 30 % × 325 000 = 97 500.
```

### 3.4 Exactly at ceiling

```
Input:  qualifiedInvestment = 1 300 000, adults = 1
Expected: 195 000
Reason:  50 % × 1 300 000 = 650 000 → 30 % × 650 000 = 195 000.
```

### 3.5 Above ceiling — no extra reward

```
Input:  qualifiedInvestment = 2 000 000, adults = 1
Expected: 195 000
Reason:  Underlag capped at 1 300 000. Excess yields no additional reduction.
```

### 3.6 Two adults investing maximum each

```
Input:  qualifiedInvestment = 2 600 000, adults = 2 (equal split)
Expected: 390 000
Reason:  Each adult's underlag at 1 300 000 cap → 195 000 each → 390 000 household total.
```

### 3.7 Two adults, unequal split

```
Input:  qualifiedInvestment = 2 000 000, adults = 2, splits = [1 300 000, 700 000]
Expected: 195 000 + 105 000 = 300 000
Reason:  Adult 1 capped at 195 000. Adult 2: 50 % × 700 000 = 350 000 → 30 % × 350 000 = 105 000.
```

### 3.8 Two adults, both well under ceiling

```
Input:  qualifiedInvestment = 200 000, adults = 2 (equal split)
Expected: 30 000
Reason:  Each: 50 % × 100 000 = 50 000 → 30 % × 50 000 = 15 000. Total 30 000.
```

### 3.9 Warning: locked at zero investable capital

```
Input:  availableInvestableCapital = 0, qualifiedInvestment = 0
Expected: locked = true, reasonKey = 'investerar.locked.noCapital'
```

### 3.10 Warning: återföring not modelled

```
Every result must surface a warning explaining that återföring at sale within 5 years or värdeöverföring is NOT modelled in MVP.
Test: result.warnings includes 'investerar.warning.aterforing.notModelled'
```

---

## Section 4 — Ränteavdrag / underskott av kapital (Tier 1)

Function: `ränteavdrag(personalCapitalDeficit, ruleSet) → ReductionResult`

Per person: 30 % on capital deficit up to 100 000 kr, 21 % on the part above 100 000 kr. The deficit is the **net** of capital expenses (mortgage interest, other interest expenses) minus capital income (interest received, dividends, realised capital gains outside ISK).

### 4.1 No deficit

```
Input:  deficit = 0, adults = 1
Expected: 0
```

### 4.2 Below brytpunkt

```
Input:  deficit = 50 000, adults = 1
Expected: 15 000
Reason:  30 % × 50 000 = 15 000.
```

### 4.3 Exactly at brytpunkt

```
Input:  deficit = 100 000, adults = 1
Expected: 30 000
Reason:  30 % × 100 000 = 30 000.
```

### 4.4 Above brytpunkt — both tiers exercised

```
Input:  deficit = 150 000, adults = 1
Expected: 30 % × 100 000 + 21 % × 50 000 = 30 000 + 10 500 = 40 500
```

### 4.5 Real example: 3 mkr mortgage @ 4 %, single adult, no capital income

```
Input:  mortgageAmount = 3 000 000, interestRate = 0.04, adults = 1, capitalIncome = 0
Computed deficit: 120 000 (single adult holds full deficit)
Expected: 30 % × 100 000 + 21 % × 20 000 = 30 000 + 4 200 = 34 200
```

### 4.6 Real example: 3 mkr mortgage @ 4 %, two adults equal split, no capital income

```
Input:  mortgageAmount = 3 000 000, interestRate = 0.04, adults = 2 (equal split), capitalIncome = 0
Computed: 120 000 interest split → 60 000 each
Expected: 30 % × 60 000 each = 18 000 each → household total 36 000
```

### 4.7 Real example: 7 mkr mortgage @ 4 %, two adults, no capital income

```
Input:  mortgageAmount = 7 000 000, interestRate = 0.04, adults = 2 (equal split), capitalIncome = 0
Computed: 280 000 interest split → 140 000 each
Expected: per adult: 30 % × 100 000 + 21 % × 40 000 = 30 000 + 8 400 = 38 400
Household total: 76 800
```

### 4.8 Real example: 7 mkr mortgage @ 4 %, two adults, 40 000 kr capital income each

```
Input:  mortgageAmount = 7 000 000, interestRate = 0.04, adults = 2 (equal split), capitalIncome = 80 000 (40 000 each)
Computed: 280 000 interest split 140 000 each, minus 40 000 each = 100 000 deficit each
Expected: 30 % × 100 000 = 30 000 each → household total 60 000
```

### 4.9 Capital income exceeds interest → no underskott

```
Input:  mortgageAmount = 1 000 000, interestRate = 0.04, adults = 1, capitalIncome = 60 000
Computed: 40 000 interest − 60 000 capital income = −20 000 (kapitalöverskott, not underskott)
Expected: 0
Reason:  No deficit. The capital surplus is taxed separately (not in MVP scope) but generates no skattereduktion.
```

### 4.10 Renter case

```
Input:  mortgageAmount = 0, adults = 1, capitalIncome = 0
Expected: 0, locked = true (no qualifying interest cost)
```

---

## Section 5 — Statlig inkomstskatt (Tier 1)

Function: `statligInkomstskatt(beskattningsbarFörvärvsinkomst, age, ruleSet) → number`

Sats: 20 % på den del av beskattningsbar förvärvsinkomst som överstiger skiktgränsen (643 000 kr för 2026). Beskattningsbar förvärvsinkomst = fastställd förvärvsinkomst − grundavdrag. Brytpunkten 660 400 kr / 760 500 kr är fastställd förvärvsinkomst före grundavdrag, vilket är användbart för testning.

### 5.1 Income well below skiktgräns

```
Input:  beskattningsbarFörvärvsinkomst = 400 000, age = 35
Expected: 0
```

### 5.2 Income exactly at skiktgräns

```
Input:  beskattningsbarFörvärvsinkomst = 643 000, age = 35
Expected: 0
```

### 5.3 Income 1 kr above skiktgräns

```
Input:  beskattningsbarFörvärvsinkomst = 643 001, age = 35
Expected: 0,20 (decimal) → rounded per Skatteverket convention
Reason:  20 % × 1 = 0,20. Note: produce exact decimal value, round only at display.
```

### 5.4 Income 100 000 above skiktgräns

```
Input:  beskattningsbarFörvärvsinkomst = 743 000, age = 35
Expected: 20 000
Reason:  20 % × 100 000.
```

### 5.5 Higher income

```
Input:  beskattningsbarFörvärvsinkomst = 1 000 000, age = 35
Expected: 71 400
Reason:  20 % × (1 000 000 − 643 000) = 20 % × 357 000 = 71 400.
```

### 5.6 Age 66+ uses same skiktgräns

The skiktgräns is the same for both age groups; only the brytpunkt (which is fastställd förvärvsinkomst before grundavdrag) differs because förhöjt grundavdrag changes the relationship. Test that the calculation function uses the same skiktgräns regardless of age.

```
Input:  beskattningsbarFörvärvsinkomst = 700 000, age = 67
Expected: 20 % × (700 000 − 643 000) = 11 400
```

---

## Section 6 — Grundavdrag (Tier 2 and Tier 3)

Function: `grundavdrag(fastställdFörvärvsinkomst, age, ruleSet) → number`

The formula is piecewise on intervals expressed in PBB. The implementation must follow 63 kap. 3 § IL exactly. Skatteverket publishes the table at:

https://www.skatteverket.se/privat/skatter/arbeteochinkomst/askattsedelochskattetabeller/grundavdrag.4.6d02084411db6e252fe80009078.html (Tabell för grundavdrag inkomstår 2026)

### 6.1 Tier 2: minimum grundavdrag (under 66 år)

```
Source: 63 kap. 3 § IL — minimum grundavdrag är 0,293 × PBB, avrundat uppåt till 100-tal.
PBB 2026 = 59 200 → 0,293 × 59 200 = 17 345,6 → avrundat uppåt = 17 400.
Input:  fastställdFörvärvsinkomst at the lowest interval (e.g. 50 000), age = 35
Expected: 17 400
```

### 6.2 Tier 3: grundavdrag at common income levels (under 66)

Codex must capture the following from Skatteverkets tabell för grundavdrag inkomstår 2026 (the PDF linked above) and paste the values in:

| Fastställd förvärvsinkomst (kr) | Expected grundavdrag (kr) |
|---|---|
| 100 000 | (capture from tabell) |
| 150 000 | (capture from tabell) |
| 200 000 | (capture from tabell) |
| 250 000 | (capture from tabell) |
| 350 000 | (capture from tabell) |
| 500 000 | (capture from tabell) |
| 700 000 | (capture from tabell) |

Codex implements these as `it.todo()` tests until the values are captured. After capture, they become `it()` tests with hard-coded expected values.

### 6.3 Tier 2: maximum grundavdrag for high incomes (under 66)

The grundavdrag flattens to a minimum at high incomes (its actual minimum at high incomes is similar to the 0,293 PBB floor, though some recent changes have modified the curve). Codex must verify by reading the high-income end of the 2026 tabell and capture the asymptote value.

```
Input:  fastställdFörvärvsinkomst = 1 500 000, age = 35
Expected: (capture from tabell, expected to be at or near the floor)
```

### 6.4 Tier 3: förhöjt grundavdrag (66+)

Skatteverket publishes a separate tabell för förhöjt grundavdrag inkomstår 2026. Codex captures:

| Fastställd förvärvsinkomst (kr) | Expected förhöjt grundavdrag (kr) |
|---|---|
| 150 000 | (capture from tabell) |
| 250 000 | (capture from tabell) |
| 400 000 | (capture from tabell) |
| 600 000 | (capture from tabell) |
| 800 000 | (capture from tabell) |

### 6.5 Tier 1: rounding rule

```
Skatteverket rule: avrundning uppåt till hela 100-tal kronor.
Input:  unrounded grundavdrag = 17 301
Expected: 17 400
Input:  unrounded grundavdrag = 17 300
Expected: 17 300 (exact 100-tal → no rounding needed)
Input:  unrounded grundavdrag = 17 345,6
Expected: 17 400
```

---

## Section 7 — Jobbskatteavdrag (Tier 3, with sanity bounds)

Function: `jobbskatteavdrag(arbetsinkomst, age, kommunalskattRate, grundavdrag, ruleSet) → number`

The 2026 formula is piecewise per 67 kap. 5–9 §§ IL and uses the strengthened 2026 parameters. Codex must implement the formula directly from the statute and the 2026 parameters in Finansdepartementets *Beräkningskonventioner 2026* (Fi2025/01695).

### 7.1 Tier 2 sanity bounds

```
Maximum jobbskatteavdrag 2026 (under 66): ≈ 52 400 kr/år (≈ 4 366 kr/mån)
Source: ekonomifakta.se
Test: For any arbetsinkomst, the result is in [0, ~52 400] for under 66.
Test: jobbskatteavdrag ≤ kommunalskatt (it cannot exceed kommunal inkomstskatt).
```

### 7.2 Tier 3: capture from Skatteverkets räknesnurra

URL: https://www.skatteverket.se/raknautdinskatt

Codex captures the following cases. For each:
1. Enter the listed inputs in "Räkna ut din skatt"
2. Note the jobbskatteavdrag value Skatteverket computes
3. Paste it into the test
4. Verify the implementation matches within ±1 kr

| Case | Månadslön (kr) | Ålder | Kommun | Förväntat jobbskatteavdrag/år (kr) |
|---|---|---|---|---|
| 7.2.a | 20 000 | 35 | Stockholm | (capture) |
| 7.2.b | 25 000 | 35 | Stockholm | (capture) |
| 7.2.c | 30 000 | 35 | Stockholm | (capture) |
| 7.2.d | 35 000 | 35 | Stockholm | (capture) |
| 7.2.e | 40 000 | 35 | Stockholm | (capture) |
| 7.2.f | 50 000 | 35 | Stockholm | (capture) |
| 7.2.g | 55 000 | 35 | Stockholm | (capture, expect near max ~4 366 kr/mån) |
| 7.2.h | 80 000 | 35 | Stockholm | (capture, expect near max) |
| 7.2.i | 25 000 | 35 | Solna (lower tax) | (capture, expect lower than Stockholm) |
| 7.2.j | 25 000 | 35 | Kiruna (higher tax) | (capture, expect higher than Stockholm) |
| 7.2.k | 25 000 | 67 | Stockholm | (capture, expect higher than under-66 case) |
| 7.2.l | 40 000 | 67 | Stockholm | (capture) |

### 7.3 Tier 1: monotonicity property

```
For arbetsinkomst in the increasing region (roughly 0–40 000 kr/mån), jobbskatteavdrag is non-decreasing in arbetsinkomst.
Property: ∀ income1 < income2 in [0, 40 000]/mån, jobbskatteavdrag(income1) ≤ jobbskatteavdrag(income2).
```

### 7.4 Tier 1: zero arbetsinkomst → zero jobbskatteavdrag

```
Input:  arbetsinkomst = 0
Expected: 0
```

---

## Section 8 — Kommunalskatt (Tier 1, given verified rates)

Function: `kommunalskatt(beskattningsbarFörvärvsinkomst, municipality, ruleSet) → number`

Trivial multiplication once the rate is known. The challenge is loading correct 2026 rates per municipality (see `docs/08_source_notes.md` under "Kommunalskatt").

### 8.1 Stockholm 2026

```
Input:  beskattningsbarFörvärvsinkomst = 500 000, municipality = 'stockholm' (rate to be verified from SCB; assume X for now)
Expected: 500 000 × X
Test: parameterise on rate so the test does not break when rate file updates.
```

### 8.2 Cross-municipality scenario

```
Same person (beskattningsbar 500 000), three municipalities.
Property: result is monotone in kommunalskattRate.
This tests that the function uses the rate from the rule file rather than a hardcoded constant.
```

---

## Section 9 — Reduktionsordning and tax capacity (Tier 1, logical)

Function: `applyReductionOrder(reductions, taxPool, kommunalskatt) → AppliedReductions`

Statutory order from `docs/03_calculation_rules.md`:

1. (sjuk-/aktivitetsersättning — out of MVP scope)
2. (förvärvsinkomstavdraget — out of MVP scope per current decision)
3. Jobbskatteavdrag (only against kommunalskatt)
4. Allmän pensionsavgift (only against kommunalskatt, in practice neutral)
5. (sjöinkomst — out of scope)
6. Underskott av kapital (against full tax pool)
7. ROT/RUT
8. (gåva, mikroproduktion — out of scope / slopad)
9. Grön teknik
10. (a-kassa — out of scope)

### 9.1 Reductions well below tax pool — all usable

```
Input:  taxPool = 200 000, jobTaxCredit = 30 000, kapital = 20 000, rotRut = 25 000, grönTeknik = 15 000
Expected: every reduction fully usable. unusedReduction = 0.
```

### 9.2 Insufficient tax capacity — last items partially usable

```
Input:  taxPool = 80 000, jobTaxCredit = 30 000, kapital = 20 000, rotRut = 25 000, grönTeknik = 15 000
Order: jobTaxCredit (30 000) → kapital (20 000) → rotRut (25 000) = 75 000 used. Remaining capacity: 5 000.
Expected: grönTeknik usable = 5 000, unused = 10 000, warning generated.
```

### 9.3 Insufficient tax capacity — last two unusable

```
Input:  taxPool = 60 000, jobTaxCredit = 30 000, kapital = 20 000, rotRut = 25 000, grönTeknik = 15 000
Order: jobTaxCredit (30 000) → kapital (20 000) = 50 000 used. Remaining: 10 000.
Expected: rotRut usable = 10 000, unused = 15 000, grönTeknik usable = 0, unused = 15 000.
```

### 9.4 Jobbskatteavdrag cannot exceed kommunalskatt

```
Input:  kommunalskatt = 25 000, jobTaxCreditTheoretical = 40 000
Expected: jobTaxCreditUsable = 25 000, unused = 15 000.
Test that jobbskatteavdrag only consumes kommunalskatt, even if the rest of the tax pool would otherwise cover it.
```

### 9.5 Property: usable ≤ generated ≤ theoretical max

```
For every category c, every scenario:
  0 ≤ usableReduction[c] ≤ generatedReduction[c] ≤ theoreticalMax[c]
```

### 9.6 Property: sum of usables ≤ total reducible tax

```
sum(usableReductions across all categories) ≤ totalReducibleTax
```

### 9.7 Property: doubling adults never decreases total usable reduction (with same per-adult inputs)

```
For any household H with one adult, doubling the same person into a 2-adult household
(same income each, same housing, same inputs proportionally split) →
totalUsableReduction(H_2adult) ≥ totalUsableReduction(H_1adult)
This catches bugs where per-person ceilings are applied at household level by mistake.
```

### 9.8 Property: capital income never increases interest deduction

```
For any household H, increasing capitalIncome never increases ränteavdrag.
Catches the common bug of forgetting to net capital income against capital expenses.
```

---

## Section 10 — Locked supports (Tier 1, logical)

These are unit tests of the lock-detection logic.

### 10.1 Renter household locks ROT

```
Input:  housingType = 'rental'
Expected: lockedSupports includes { type: 'rot', reasonKey: 'rot.locked.notOwner', unlockHintKey: 'rot.unlock.becomeOwner' }
```

### 10.2 Renter household locks all green technology

```
Input:  housingType = 'rental'
Expected: lockedSupports includes { type: 'gronTeknik', reasonKey: 'gronTeknik.locked.notOwner' }
```

### 10.3 No mortgage locks interest deduction

```
Input:  mortgageAmount = 0
Expected: lockedSupports includes { type: 'ranteAvdrag', reasonKey: 'ranteAvdrag.locked.noDebt' }
```

### 10.4 Mortgage exists but capital income exceeds interest → unused, not locked

```
Input:  mortgageAmount = 500 000, interestRate = 0.04, capitalIncome = 30 000
Computed deficit: 20 000 − 30 000 = −10 000 → 0 deficit
Expected: ranteAvdrag = 0, locked = false, reasonKey = 'ranteAvdrag.zero.netSurplus'
(Distinct from locked — the support is theoretically available but happens to be 0.)
```

### 10.5 No investable capital locks investeraravdrag conceptually

```
Input:  availableInvestableCapital = 0
Expected: lockedSupports includes { type: 'investeraravdrag', reasonKey: 'investerar.locked.noCapital' }
```

### 10.6 Single adult has only one personal ceiling

```
Input:  adults = 1
Expected: ceilings expose adults=1 multipliers throughout (50 000 ROT, 75 000 combined, 50 000 grön teknik, 195 000 investeraravdrag).
```

---

## Section 11 — Integration scenarios (full household end-to-end)

Each scenario is a complete CalculationResult test. Many fields are Tier 1 where they depend only on rules; jobbskatteavdrag and grundavdrag depend on Tier 3 capture before final pass.

### 11.1 Ensamstående undersköterska i hyresrätt

```
Inputs:
  adults = 1, age = 35
  monthlyIncome = 28 500 (illustrative SCB-median; Codex must verify against SCB)
  housingType = 'rental', mortgageAmount = 0
  capitalIncome = 0
  rotLabourCost = 0, rutLabourCost = 0
  green tech inputs = 0, qualifiedInvestment = 0
  municipality = 'stockholm' (rate from rule file)

Expected (Tier 1 parts):
  rotReduction = 0 (locked: not owner)
  rutReduction = 0 (no input)
  gronTeknik = 0 (locked: not owner)
  ranteAvdrag = 0 (locked: no mortgage)
  investeraravdrag = 0 (no investment)
  lockedSupports.length ≥ 4
  
Tier 3 parts:
  grundavdrag, jobbskatteavdrag, total final tax — captured from Skatteverkets räknesnurra with same inputs
```

### 11.2 Gifta akademiker i villa, modest mortgage

```
Inputs:
  adults = 2, both age 40
  monthlyIncome = 42 000 each (illustrative grundskollärare; verify from SCB)
  housingType = 'house'
  mortgageAmount = 2 500 000, interestRate = 0.042, capitalIncome = 0
  rotLabourCost = 50 000, rutLabourCost = 20 000 (illustrative)
  greenTechSolarCost = 0, battery = 0, charging = 0
  qualifiedInvestment = 0
  municipality = 'stockholm'

Expected (Tier 1 parts):
  rotReduction = 30 % × 50 000 = 15 000 (well under caps)
  rutReduction = 50 % × 20 000 = 10 000
  ranteAvdrag: interest = 105 000, split 52 500 each, 30 % × 52 500 = 15 750 each → 31 500 total
  investeraravdrag = 0
  gronTeknik = 0 (no input)
  
Tier 3 parts:
  jobbskatteavdrag (capture per Section 7.2 cases for ~42 000 kr/mån)
  grundavdrag (capture per Section 6.2)
```

### 11.3 Höginkomstpar i villa with full deduction stack

```
Inputs:
  adults = 2, both age 45
  monthlyIncome = 80 000 each (above brytpunkt)
  housingType = 'house'
  mortgageAmount = 7 000 000, interestRate = 0.04, capitalIncome = 40 000 each
  rotLabourCost = 200 000, rutLabourCost = 100 000 (split equally)
  greenTechSolarCost = 200 000, battery = 100 000, charging = 50 000 (split equally)
  qualifiedInvestment = 2 600 000 (1 300 000 each)
  municipality = 'stockholm'

Expected (Tier 1 parts, assuming sufficient tax capacity):
  rotReduction = 100 000 (50 000 cap × 2)
  rutReduction = 50 000 (combined cap leaves 25 000 RUT each × 2)
  ranteAvdrag: interest 280 000, split 140 000 each, minus 40 000 capital income → 100 000 deficit each → 30 % × 100 000 each = 30 000 each → 60 000 total
  investeraravdrag = 195 000 × 2 = 390 000
  gronTeknik: solar 15 % × 100 000 = 15 000 each (200 000 split); battery 50 % × 50 000 = 25 000 each; charging 50 % × 25 000 = 12 500 each. Sum per adult: 52 500 → capped at 50 000 per adult. Household total: 100 000.
  
Tier 3 parts:
  jobbskatteavdrag (capture at 80 000/mån — near max ~4 366/mån)
  grundavdrag (capture at this income level)
  statlig inkomstskatt (computable when grundavdrag is known)
  
This scenario should also test tax capacity: total reductions are large, household must have enough tax to use them all.
```

### 11.4 Same income, different housing (comparison test)

```
Inputs A (rental):
  adults = 1, monthlyIncome = 35 000, housingType = 'rental', mortgageAmount = 0
  rotLabourCost = 0, rutLabourCost = 0, green tech = 0, qualifiedInvestment = 0

Inputs B (house):
  Same as A, but housingType = 'house', mortgageAmount = 2 000 000, interestRate = 0.04
  rotLabourCost = 0 (same)

Expected:
  A.usableReductions < B.usableReductions (B gets ranteAvdrag, A locked)
  Same jobbskatteavdrag (income identical)
  Same grundavdrag
  
This is the comparison the app exists to make.
```

### 11.5 Tax capacity stress test

```
Inputs:
  adults = 1, monthlyIncome = 25 000 (low tax pool)
  housingType = 'house', mortgageAmount = 5 000 000, interestRate = 0.05, capitalIncome = 0
  rotLabourCost = 200 000, rutLabourCost = 100 000
  greenTechSolarCost = 0, battery = 100 000, charging = 50 000
  qualifiedInvestment = 1 300 000

Expected:
  generatedReductions are very high
  usableReductions clamped by tax pool
  unusedReductionDueToTaxLimit > 0
  warnings include 'taxCapacity.insufficient'
  audit trail explains exactly which reductions could not be used and how much fell off
```

---

## Section 12 — Cross-validation harness (property-based)

Function: `crossValidate(typescriptResult, pythonResult) → void` in CI.

Run 1 000 random scenarios via fast-check. For each, assert:

```
abs(ts.grundavdrag - py.grundavdrag) ≤ 0.01 SEK
abs(ts.jobbskatteavdrag - py.jobbskatteavdrag) ≤ 0.01 SEK
abs(ts.kommunalskatt - py.kommunalskatt) ≤ 0.01 SEK
abs(ts.statligInkomstskatt - py.statligInkomstskatt) ≤ 0.01 SEK
abs(ts.rotRutReduction - py.rotRutReduction) ≤ 0.01 SEK
abs(ts.gronTeknikReduction - py.gronTeknikReduction) ≤ 0.01 SEK
abs(ts.investeraravdragReduction - py.investeraravdragReduction) ≤ 0.01 SEK
abs(ts.ranteAvdragReduction - py.ranteAvdragReduction) ≤ 0.01 SEK
abs(ts.totalUsableReduction - py.totalUsableReduction) ≤ 0.01 SEK
abs(ts.finalNetTax - py.finalNetTax) ≤ 0.01 SEK
```

If any disagree, the smaller, isolating regression test must be saved into `src/calc/__tests__/regressions/` so the disagreement is permanent record.

### Fast-check generators

```
- adults: integerInRange(1, 2)
- monthlyIncome: integerInRange(15 000, 200 000)
- age: integerInRange(20, 80)
- housingType: oneOf('rental', 'condominium', 'house')
- mortgageAmount: integerInRange(0, 10 000 000)
- interestRate: floatInRange(0.0, 0.10) // 0 to 10 %
- capitalIncome: integerInRange(0, 500 000)
- rotLabourCost: integerInRange(0, 500 000)
- rutLabourCost: integerInRange(0, 200 000)
- greenTechSolarCost: integerInRange(0, 500 000)
- greenTechBatteryCost: integerInRange(0, 300 000)
- greenTechChargingPointCost: integerInRange(0, 100 000)
- qualifiedInvestment: integerInRange(0, 5 000 000)
- municipalityId: oneOf(municipalityRegistry.allVerified())
```

Seed the property runner so failures are reproducible.

---

## Summary

This file contains:

- 11 ROT/RUT cases (all Tier 1)
- 11 grön teknik cases (all Tier 1)
- 10 investeraravdrag cases (all Tier 1)
- 10 ränteavdrag cases (all Tier 1)
- 6 statlig inkomstskatt cases (all Tier 1)
- 5 grundavdrag cases (Tier 2/3, requiring Skatteverket lookup)
- 4 jobbskatteavdrag classes + 12 Tier 3 capture cases
- Kommunalskatt parametrised test
- 8 reduktionsordning and property tests
- 6 locked-support cases
- 5 integration scenarios (full household)
- 1 cross-validation harness with property-based 1 000-scenario runner

**Approximately 80 explicit cases plus the property-based generator.** This is enough to give the calculation engine genuine coverage. As Codex captures Tier 3 values, the file becomes denser and stronger.
