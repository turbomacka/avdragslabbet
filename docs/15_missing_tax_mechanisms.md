# Missing tax mechanisms — inventory and roadmap

## Purpose

Avdragslabbet's pedagogical claim is that public support through the tax system depends on income, ownership, capital, and consumption capacity. If the app only models a subset of mechanisms that happen to favor this narrative, the result is selective rather than honest.

This document inventories every materially relevant Swedish tax or support mechanism that affects "who benefits from the system" but is not in the MVP. Each is classified by:

- **Phase**: when it might be added (MVP, Phase 2, Phase 3, Out of scope)
- **Direction**: which household types it primarily helps
- **Complexity**: how hard it is to model
- **Pedagogical weight**: how relevant it is to the app's central question

The assumptions page must surface this list (or a summarized version) so users know what the model excludes.

---

## Transfer payments (means-tested)

These primarily help lower-income households. Excluding them while including ROT/RUT/investeraravdrag would create a one-sided picture.

### Bostadsbidrag

- Phase: Phase 2
- Direction: Lower-income households, especially with children
- Complexity: Medium (income, household, housing cost, kommun)
- Pedagogical weight: High — the most income-sensitive housing support

### Bostadstillägg (för pensionärer)

- Phase: Phase 2
- Direction: Lower-income pensioners
- Complexity: Medium
- Pedagogical weight: High for pensioner scenarios

### Försörjningsstöd (ekonomiskt bistånd)

- Phase: Phase 3
- Direction: Lowest incomes
- Complexity: High (kommun-administered, discretion)
- Pedagogical weight: Medium — falls outside skatte-systemet but completes the picture

### Barnbidrag och flerbarnstillägg

- Phase: Phase 2
- Direction: All households with children
- Complexity: Low (flat amounts)
- Pedagogical weight: Medium-High — major income transfer

### Underhållsstöd

- Phase: Phase 3
- Direction: Single-parent households
- Complexity: Medium
- Pedagogical weight: Medium

### Studiestöd / studiemedel

- Phase: Out of scope (parallel system, not income tax)
- Direction: Students
- Complexity: Low
- Pedagogical weight: Low for this app's central question

---

## Capital and investment

This is where the most material exclusions live.

### 3:12-reglerna (fåmansföretag)

- Phase: Phase 3 (with strong justification to add earlier)
- Direction: Owners of closely-held companies
- Complexity: Very high (gränsbelopp, sparat utdelningsutrymme, löneunderlag, etc.)
- Pedagogical weight: Very high — quantitatively the largest deduction-related mechanism in Swedish tax law
- Note: The 2026 reform simplifies the rules somewhat, but the model is still complex. A simplified pedagogical version (max gränsbelopp at 2,75 inkomstbasbelopp, 20 % capital tax up to gränsbelopp, marginal tax above) could be useful even if not legally precise.

### ISK och kapitalförsäkring — schablonskatt

- Status: partially modelled in MVP for ränteavdragets kapitalnetto
- Direction: Anyone with investable capital
- Complexity: Medium
- Pedagogical weight: Very high — directly relevant to the capital-dependent support narrative
- 2026 parameters: schablonintäkt 3,55 %, skatt 30 % på schablon → 1,065 %, grundavdrag 300 000 SEK per person from 2026
- MVP scope: the app lets the user enter "Kapital på ISK eller KF" per adult and converts it to net schablonintäkt when calculating underskott av kapital/ränteavdrag. It does not yet show ISK/KF as its own tax card or compare it with aktiedepå.
- Remaining note: comparing 1,065 % schablonskatt to ~25–30 % reavinstskatt on traditional aktiedepå remains a strong Phase 2 pedagogical case for "the system rewards holding capital".

### Tjänstepensionsavdrag

- Phase: Phase 3
- Direction: Self-employed, some employees
- Complexity: Medium
- Pedagogical weight: Low-Medium

### Statlig fastighetsskatt och specialfastigheter

- Phase: Phase 3
- Direction: Homeowners, especially when tax capacity is tight
- Complexity: Medium-High (requires assessed value, property type, construction status, and caps)
- Pedagogical weight: Medium — ordinary finished small-house municipal property fee is included in the MVP, but other property taxes can also affect tax capacity

### Skogsavdrag, betalningsplaner

- Phase: Out of scope
- Direction: Forest owners
- Complexity: High
- Pedagogical weight: Low for general public

---

## Travel and work-related

### Reseavdrag

- Phase: Phase 2
- Direction: Commuters, often suburban
- Complexity: Medium
- Pedagogical weight: High — gynnar systematiskt bilpendlare, often a middle/upper-middle-income demographic
- 2026 change: beloppsgräns höjd från 11 000 till 15 000 SEK
- Note: a reformed avstånds- och tidsbaserad modell has been discussed in Sweden but the version in effect for 2026 is the older modellen

### Avdrag för dubbel bosättning

- Phase: Phase 3
- Direction: Workers temporarily relocated
- Complexity: Medium
- Pedagogical weight: Low

### Tjänsteresor och hemmakontor

- Phase: Phase 3
- Direction: Specific workers
- Complexity: Medium
- Pedagogical weight: Low

---

## Skattereduktioner not in MVP

### Förvärvsinkomstavdraget

- Phase: MVP (included)
- Direction: All with arbetsinkomst
- Complexity: Low-Medium
- Pedagogical weight: Medium
- Note: Included because it falls in the reduction order before ROT/RUT and meaningfully affects tax capacity.

### Skattereduktion för sjuk- och aktivitetsersättning

- Phase: Phase 2
- Direction: Recipients of sjuk-/aktivitetsersättning
- Complexity: Low
- Pedagogical weight: Medium — important for the picture of who is supported

### Skattereduktion för avgift till a-kassa

- Phase: Phase 2
- Direction: A-kassa members
- Complexity: Low
- Pedagogical weight: Medium

### Skattereduktion för fackföreningsavgift

- Phase: Phase 2
- Direction: Union members
- Complexity: Low
- Pedagogical weight: Medium

### Skattereduktion för gåva

- Phase: Phase 3
- Direction: Givers to qualifying organizations
- Complexity: Low
- Pedagogical weight: Low

### Skattereduktion för mikroproduktion av förnybar el

- Phase: Out of scope (slopad från 2026-01-01)
- Direction: Small-scale electricity producers
- Complexity: Low
- Pedagogical weight: Low

---

## Pension and elderly

### Förhöjt grundavdrag för 66+

- Phase: MVP (included)
- Direction: Elderly
- Complexity: Medium (formula is piecewise)
- Pedagogical weight: High for any scenario with pensioners

### Jobbskatteavdrag för 66+

- Phase: MVP (included via the jobbskatteavdrag formula)
- Direction: Working seniors
- Complexity: Medium
- Pedagogical weight: Medium

---

## Honesty disclosure (must appear in app)

The assumptions page must include a sober paragraph along these lines:

"Avdragslabbet modellerar ett urval skattereduktioner och avdrag som är centrala för frågan 'vem kan använda systemet'. Modellen inkluderar inte bostadsbidrag, försörjningsstöd, bostadstillägg, barnbidrag, 3:12-reglerna, full ISK/KF-beskattning, reseavdrag, sjuk- och aktivitetsersättning, fackföreningsreduktion, gåvoreduktion eller flera mindre mekanismer. Detta är medvetna förenklingar. För en fullständig bild av hushållets ekonomiska stöd och skattesituation, kontakta Skatteverket, Försäkringskassan, kommunen och en skatterådgivare."

The list is also linked from the assumptions page in a categorized table so users can scan it.

## Phase 2 priorities (after MVP)

In rough order of pedagogical value relative to implementation cost:

1. Full ISK/KF tax card and comparison against aktiedepå (highest pedagogical value for the central question)
2. Bostadsbidrag (rebalances the picture toward lower incomes)
3. Reseavdrag (rebalances toward commuters)
4. Barnbidrag (small effort, real picture-rebalancing)
5. Skattereduktion för fackföreningsavgift och a-kassa
6. Skattereduktion för sjuk- och aktivitetsersättning

## Phase 3 priorities

1. 3:12-reglerna (high pedagogical value, high implementation cost)
2. Bostadstillägg för pensionärer
3. Försörjningsstöd (approximate model)
4. Underhållsstöd

Beyond Phase 3, the app may be approaching the complexity of Skatteverket's own tools, at which point the pedagogical mission may be better served by linking out rather than re-implementing.
