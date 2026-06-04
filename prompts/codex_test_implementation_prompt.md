# Codex prompt — Implementera och verifiera testfallen

Du arbetar i Avdragslabbet-projektet. Den här prompten handlar uteslutande om att bygga upp testtäckningen för beräkningsmotorn utifrån de validerade testfallen.

## Läs först

1. `AGENTS.md` (särskilt "Absolute correctness requirement")
2. `docs/03_calculation_rules.md` (verifierade 2026-regler)
3. `docs/07_testing_strategy.md` (testlagren)
4. `docs/14_calculation_correctness_protocol.md` (de fem grindarna)
5. `docs/16_validated_test_cases.md` (testfallen — detta är din huvudkälla)

## Uppdrag

Implementera samtliga testfall i `docs/16_validated_test_cases.md` som körbara tester och säkerställ att beräkningsmotorn passerar dem. Testfallen är klassade i tre nivåer (tiers). Behandla varje nivå enligt nedan.

### Tier 1 — Matematiskt deriverbara

Dessa har ett exakt förväntat värde som följer direkt av reglerna. Implementera dem omedelbart som `it()`-tester med hårdkodat förväntat värde. De ska vara gröna direkt om beräkningsfunktionen är korrekt. Om ett Tier 1-test är rött är det beräkningsfunktionen som har fel — aldrig testet (testvärdet är härlett från verifierade konstanter).

Tier 1-sektioner: ROT/RUT (avsnitt 1), grön teknik (2), investeraravdrag (3), ränteavdrag (4), statlig inkomstskatt (5), reduktionsordning och properties (9), låsta stöd (10), samt Tier 1-delarna av integrationsscenarierna (11).

### Tier 2 — Publicerade värden

Dessa har en angiven primärkälla inline. Implementera dem som `it()`-tester. Beräkna förväntat värde från den citerade källan (t.ex. minsta grundavdrag = 0,293 × PBB 2026 = 0,293 × 59 200 = 17 345,6 → avrundat uppåt = 17 400). Om testet är rött, kontrollera först din egen härledning mot källan, sedan implementationen.

### Tier 3 — Fångstmallar

Dessa kräver att du hämtar det förväntade värdet från Skatteverket innan testet kan bli grönt.

Procedur för varje Tier 3-fall:

1. Implementera testet direkt som `it.todo('<beskrivning> — capture from Skatteverket')` så att det syns i testlistan men inte blockerar bygget.
2. För varje fångstmall, skapa en post i `src/data/reference_cases/<calc>/TODO_capture.md` som listar exakt URL, exakta indata och en tom plats för det fångade värdet.
3. När värdet kan hämtas (av dig om verktyget är tillgängligt, annars av mig — se nedan), klistra in det, konvertera `it.todo()` till `it()` och verifiera mot implementationen inom ±1 kr.

Tier 3-sektioner: grundavdrag-intervall (6.2, 6.3, 6.4), jobbskatteavdrag-fångst (7.2), samt Tier 3-delarna av integrationsscenarierna (11).

Källor för fångst:
- Grundavdragstabell 2026: https://www.skatteverket.se/privat/skatter/arbeteochinkomst/askattsedelochskattetabeller/grundavdrag.4.6d02084411db6e252fe80009078.html
- Förhöjt grundavdrag tabell 2026: samma sida
- Jobbskatteavdrag och totalskatt: https://www.skatteverket.se/raknautdinskatt
- Skiktgränser/brytpunkter PDF: https://www.skatteverket.se/download/18.1522bf3f19aea8075ba4a0/1765193942058/tabell-skiktgranser-2020-2026.pdf

## Filstruktur

Lägg tester enligt:

```text
src/calc/
  rotRut.ts
  rotRut.test.ts
  gronTeknik.ts
  gronTeknik.test.ts
  investeraravdrag.ts
  investeraravdrag.test.ts
  ranteAvdrag.ts
  ranteAvdrag.test.ts
  statligInkomstskatt.ts
  statligInkomstskatt.test.ts
  grundavdrag.ts
  grundavdrag.test.ts
  jobbskatteavdrag.ts
  jobbskatteavdrag.test.ts
  kommunalskatt.ts
  kommunalskatt.test.ts
  reduktionsordning.ts
  reduktionsordning.test.ts
  lockedSupports.ts
  lockedSupports.test.ts
  calculateScenario.ts
  calculateScenario.test.ts            # integrationsscenarier (avsnitt 11)
  __tests__/
    properties/                        # fast-check property-tester (avsnitt 9 + 12)
    regressions/                       # fångade oenigheter från cross-validation
reference/python/
  ...samma moduler i Python...
src/data/reference_cases/
  grundavdrag/TODO_capture.md
  jobbskatteavdrag/TODO_capture.md
  ...
```

## Properties (fast-check)

Implementera samtliga properties i avsnitt 9.5–9.8 och cross-validation-harnessen i avsnitt 12. Kör minst 1 000 genererade fall per property. Seeda runnern så att fel kan återskapas.

De viktigaste properties som fångar de vanligaste buggarna:

- `0 ≤ usable ≤ generated ≤ theoreticalMax` per kategori
- summan av usable ≤ total reducerbar skatt
- kapitalinkomst ökar aldrig ränteavdraget (fångar den vanligaste ränteavdragsbuggen)
- en andra vuxen minskar aldrig hushållets totala reduktion (fångar att per-person-tak råkar appliceras på hushållsnivå)
- jobbskatteavdrag ≤ kommunalskatt

## Cross-validation

Bygg den parallella Python-implementationen i `reference/python/` och cross-validation-jobbet `npm run test:cross` som kör 1 000 slumpade scenarier genom båda implementationerna och kräver likhet inom 0,01 kr på varje fält (avsnitt 12). Vid oenighet: spara det isolerande fallet i `src/calc/__tests__/regressions/`.

## Arbetsregler

- Ändra aldrig ett Tier 1-testvärde för att få det grönt. Om det är rött är det koden som är fel.
- Hitta aldrig på ett Tier 3-värde. Lämna det som `it.todo()` tills det är fångat från Skatteverket.
- Använd decimal-aritmetik genomgående (decimal.js / integer öre). Aldrig native float för kronor.
- Varje beräkningsfunktion ska producera audit trail-data så att testerna även kan verifiera spårbarhet.
- Lägg alla nya antaganden eller upptäckta avvikelser i `docs/08_source_notes.md` och `docs/11_decision_log.md`.

## När du behöver mig

Om Tier 3-fångst kräver mänsklig åtgärd (t.ex. om du inte kan nå Skatteverkets räknesnurra), ge mig en tydlig lista i detta format, så hämtar jag värdena åt dig:

```
Fångst som behövs:
1. Jobbskatteavdrag, månadslön 25 000, ålder 35, Stockholm → öppna https://www.skatteverket.se/raknautdinskatt, fyll i ..., notera jobbskatteavdrag/år.
2. ...
```

Ge mig även PowerShell-kommandon för det jag ska köra:

```powershell
npm install
npm test
npm run test:cross
```

## Definition of done för detta block

- Alla Tier 1-fall implementerade och gröna
- Alla Tier 2-fall implementerade, härledda från källa, och gröna
- Alla Tier 3-fall implementerade som `it.todo()` med en motsvarande `TODO_capture.md`, ELLER fångade och gröna
- Alla properties i avsnitt 9 och 12 implementerade och gröna
- Cross-validation TS↔Python grön på 1 000 scenarier
- Eventuella regressionsfall sparade
- Sammanfattning till mig: antal gröna tester per nivå, vilka Tier 3-värden som återstår att fånga, och nästa PowerShell-kommando

## Börja nu

Börja med att läsa `docs/16_validated_test_cases.md` i sin helhet. Implementera sedan Tier 1 först (snabb grön baslinje), därefter Tier 2, därefter Tier 3 som todo + fångstmallar, och avsluta med properties och cross-validation. Rapportera efter varje sektion.
