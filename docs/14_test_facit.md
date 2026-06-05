# Avdragslabbet — testfacit och automatiseringsplan

Detta dokument är ett **oberoende facit** för Avdragslabbets beräkningsmotor, framtaget ur
reglerna i `docs/03_calculation_rules.md` och måtten i `docs/07_testing_strategy.md`.

Syftet är att Codex automatiserade tester ska kunna jämföras mot en sanning som inte är
producerad av samma kod de testar. Det skiljer två frågor åt:

- **"Stämmer koden mot den dokumenterade modellen?"** → fullt automatiserbart (det här facit).
- **"Stämmer den dokumenterade modellen mot gällande svensk skattelag?"** → kräver
  skattekompetens (din kategori 9). Se avsnitt 7.

---

## 0. Vad kan automatiseras?

| # | Kategori | Metod | Automatiserbar? | Kräver människa |
|---|---|---|---|---|
| 1 | Smoke test | Playwright | Ja | – |
| 2 | Exempel + egna värden | Playwright + facit (avsnitt 1–5) | Ja | – |
| 3 | Formulär | Playwright | Ja | – |
| 4 | Belopp + audit trail | Playwright (struktur + intern konsistens) | Ja, struktur | Visuell rimlighet |
| 5 | Tangentbord | Playwright (fokus, Escape, focus-trap) | Ja | – |
| 6 | Mobil/responsivitet | Playwright (3 viewports, ingen h-scroll) | Ja | Estetik |
| 7 | Språk | Vitest (nyckeltäckning) + Playwright (UI + rå-nyckel-scan) | Ja | Översättnings­**kvalitet** |
| 8 | Antaganden/källor | Playwright (länkar + utelämnade mekanismer) | Ja | Sakgranskning av källor |
| 9 | Sakkunnig granskning | Facit jämfört med modell = auto; lag = manuellt | Delvis | **Ja, skattejurist** |

---

## Noteringar om omfång och avvikelser från docs

Två saker i din testplan skiljer sig från originaldokumenten — jag har följt **din plan**,
inte docs, men noterar det så ni inte blir förvirrade:

1. **Publika språk = endast `sv` + `en`.** Docs föreskriver sex språk (sv, en, ar, fi, so, fa)
   med RTL. Din plan säger att språkväljaren publikt bara ska visa svenska och engelska
   (rimligt: `docs/12_known_limitations.md` kräver att översättningar granskas före publik
   lansering). Därför:
   - **UI-test (kat. 7):** språkväljaren får visa **bara sv + en**.
   - **Infra-test (i18n-täckning):** alla **sex** locale-filer ska ändå ha identiska nycklar,
     och provider-nivån ska sätta `dir="rtl"` för ar/fa. Översättningsinfrastrukturen testas
     även om de inte är publikt valbara ännu.

2. **Exempelnamn skiljer sig.** Din UI har *Egen situation, Mediansvensken, Arbetslös i
   hyresrätt, Gifta akademiker i villa, Maxade avdrag*. Docs listar andra presetnamn. Facit nedan
   använder **dina** namn.

---

## 1. Deterministiskt facit per regel (oberoende av skattemodellen)

Dessa fyra reduktioner beräknas direkt ur underlag och tak — de beror **inte** på
kommunalskatt eller skatteutrymme, så facit är exakt. (Skatteutrymmet kapar dem *efteråt*,
se avsnitt 2.)

### 1.1 ROT/RUT

Modell: användaren fyller i arbetskostnad före avdrag, inte själva avdraget. ROT 30 % av arbetskostnad, RUT 50 %. ROT-tak 50 000 kr/person.
Kombinerat ROT+RUT-tak 75 000 kr/person. Två vuxna ⇒ dubbla tak (hushållstak
ROT = 50 000 × antal vuxna, kombinerat = 75 000 × antal vuxna).

| ID | Vuxna | ROT-kostnad | RUT-kostnad | ROT rå | RUT rå | **Facit (kombinerat)** |
|---|---|---|---|---|---|---|
| R1 | 1 | 100 000 | 0 | 30 000 | 0 | **30 000** |
| R2 | 1 | 200 000 | 0 | 60 000→50 000 | 0 | **50 000** |
| R3 | 1 | 200 000 | 60 000 | 60 000→50 000 | 30 000 | **75 000** (kombitak) |
| R4 | 1 | 0 | 200 000 | 0 | 100 000→ | **75 000** (kombitak) |
| R5 | 2 | 400 000 | 120 000 | 120 000→100 000 | 60 000 | **150 000** (kombitak ×2) |
| R6 | 2 | 0 | 0 | 0 | 0 | **0** |

> **Modellbeslut att verifiera:** vid två vuxna antas underlag poolas och taket dubblas.
> Vid per-person-allokering kan gränsfall (t.ex. all kostnad på en vuxen) ge lägre resultat.
> R1–R5 ger samma svar i båda tolkningarna utom vid extrem snedfördelning.

### 1.2 Grön teknik

Modell: reduktion = sats × kostnad, kapat till **50 000 kr/person** (100 000 kr för två).
Verifierade 2026-satser:

- Solceller: **15 %**
- Batteri/lagring: **50 %**
- Laddpunkt: **50 %**

| ID | Vuxna | Solceller | Batteri | Laddpunkt | Rå summa | **Facit** |
|---|---|---|---|---|---|---|
| G1 | 1 | 100 000 | 0 | 0 | 15 000 | **15 000** |
| G2 | 1 | 300 000 | 0 | 0 | 45 000 | **45 000** |
| G3 | 1 | 0 | 50 000 | 0 | 25 000 | **25 000** |
| G4 | 1 | 200 000 | 60 000 | 40 000 | 80 000 | **50 000** (tak) |
| G5 | 2 | 400 000 | 120 000 | 80 000 | 160 000 | **100 000** (tak ×2) |

> **Checkbox "befintliga solceller":** betyder att batteriet behandlas som kopplat till en
> redan befintlig solcellsanläggning. Utan samtidig solcellskostnad eller befintliga
> solceller är batteri-only låst i modellen.

### 1.3 Investeraravdrag

Modell: max kvalificerad investering 1 300 000 kr/person → underlag 50 % (max 650 000/person)
→ skatteeffekt 30 % (max 195 000/person; 390 000 för två).

| ID | Vuxna | Investering | Underlag | **Facit (skatteeffekt)** |
|---|---|---|---|---|
| I1 | 1 | 0 | 0 | **0** |
| I2 | 1 | 1 300 000 | 650 000 | **195 000** |
| I3 | 2 | 2 600 000 | 1 300 000 | **390 000** |
| I4 | 1 | 2 000 000 | 650 000 (kapat) | **195 000** (ingen ökning över tak) |
| I5 | 1 | 600 000 | 300 000 | **90 000** |
| I6 | 1 | 1 000 000 | 500 000 | **150 000** |

> Förutsätter `availableInvestableCapital ≥ qualifiedInvestment`. Skatteeffekten kapas
> dessutom av skatteutrymmet (avsnitt 2) — den ligger sist i reduktionsordningen.

### 1.4 Ränteavdrag / underskott av kapital

Modell: årsränta = bolån × ränta; delas lika mellan vuxna; per person 30 % på underskott
upp till 100 000 kr, 21 % däröver.

| ID | Vuxna | Bolån | Ränta | Årsränta | Per person | **Facit** |
|---|---|---|---|---|---|---|
| T1 | 1 | 2 000 000 | 4 % | 80 000 | 80 000 | **24 000** |
| T2 | 1 | 4 000 000 | 4 % | 160 000 | 160 000 | **42 600** (30 %·100 000 + 21 %·60 000) |
| T3 | 2 | 7 000 000 | 4 % | 280 000 | 140 000 | **76 800** (38 400 ×2) |
| T4 | 2 | 5 000 000 | 3 % | 150 000 | 75 000 | **45 000** (22 500 ×2) |
| T5 | 1 | 0 | 4 % | 0 | 0 | **0** + LÅST (inget bolån) |

> **ISK/KF-utökning:** formuläret har `Kapital på ISK eller KF` och
> `övriga kapitalutgifter`. Om koden räknar netto­underskott
> = ränta + övriga kapitalutgifter − ISK/KF-schablonintäkt − andra kapitalinkomster, gäller:
> 350 000 kr ISK/KF för en vuxen ⇒ (350 000 − 300 000) × 3,55 % = 1 775 kr schablonintäkt.
> En vuxen med 1 000 000 kr bolån @ 4 % får då 40 000 − 1 775 = 38 225 kr kapitalunderskott
> och **11 467,50 kr** ränteavdrag.

---

## 2. Skatteutrymme + reduktionsordning (logikfacit)

Det exakta skatteutrymmet beror på den implementerade (förenklade) skattemodellen, så
exakta kronor kan jag inte ge utan funktionen. Däremot är **logiken** ett hårt facit:

Låt `G` = total genererad reduktion (efter varje kategoris eget tak), `T` = reducerbar skatt.

- `usableReduction   = min(G, T)`
- `unusedReduction   = max(0, G − T)`
- **Varning "otillräcklig skatt" ⇔ `G > T`**
- `final ≤ calculated` alltid; `unused = calculated − final` när skatten är bindande.

**Reduktionsordning (förenklad, docs):** 1) jobbskatteavdrag, 2) ränteavdrag, 3) ROT/RUT,
4) grön teknik, 5) investeraravdrag.

**Testbar egenskap:** när `T` är bindande "tar slut" reduktionerna i denna ordning, så
**investeraravdraget är det första som blir outnyttjat**, därefter grön teknik osv.
(Detta är hela poängen i "Maxade avdrag", se 5.3.)

---

## 3. Låsta stöd (sanningstabell)

| Villkor | ROT | RUT | Grön teknik (husinstallation) | Ränteavdrag | Investeraravdrag |
|---|---|---|---|---|---|
| Hyresrätt | **LÅST** | tillgänglig | **LÅST** (solceller/batteri på egen bostad) | beror på bolån | beror på kapital |
| Bostadsrätt | tillgänglig (inre ROT) ⚠ | tillgänglig | delvis ⚠ (tak på förening) | beror på bolån | beror på kapital |
| Villa | tillgänglig | tillgänglig | tillgänglig | beror på bolån | beror på kapital |
| Inget bolån | – | – | – | **LÅST** | – |
| Inget kapital (investerbart = 0) | – | – | – | – | **LÅST** |
| 1 vuxen | halva tak | halva tak | halva tak | per person | halva tak |
| Inkomst/skatt ≈ 0 | genereras ev., men **outnyttjbar** + varning | samma | samma | – | – |

> ⚠ **Bostadsrätt är en nyans att verifiera:** ROT gäller det inre du äger, inte fastighetens
> yttre; solceller på BRF-tak tillhör föreningen. Markera som "förenklat" i UI eller verifiera.

---

## 4. Jobbskatteavdrag + grundavdrag — egenskapsfacit (inga exakta tal)

Jobbskatteavdraget är trappstegsberäknat på inkomst, prisbasbelopp, kommunalskatt,
grundavdrag och ålder. Docs säger uttryckligen att det är **approximativt**, så jag ger
**inget exakt krontal** — det vore falsk precision. Testa i stället dessa egenskaper, som är
sanna oavsett exakta konstanter:

- Inkomst 0 ⇒ jobbskatteavdrag = **0**.
- Funktionen är **icke-avtagande** i låg-/mellaninkomstintervallet och **planar ut** mot ett tak.
- 66+ använder en separat formel. Själva jobbskatteavdraget kan vara lägre än
  under-66-beloppet vid samma inkomst; förhöjt grundavdrag modelleras separat och påverkar
  den samlade skatten.
- Förhöjt **grundavdrag** för 66+ ⇒ högre grundavdrag vid samma inkomst (monotont i ålder vid tröskeln).
- Jobbskatteavdraget är en reduktion ⇒ den användbara delen begränsas av skatteutrymmet.

---

## 5. Genomräknade scenarier (integration)

Antagna indata anges i varje box. **Om Codex preset använder andra tal, räkna om med
formlerna i avsnitt 1.** Talen nedan är facit *för de antagna indata*.

### 5.1 Arbetslös i hyresrätt
**Antagna indata:** 1 vuxen, hyresrätt, bolån 0, investerbart kapital 0, mycket låg/ingen
arbetsinkomst.

**Facit (kvalitativt + logik):**
- `lockedSupports` ska innehålla **ROT** (hyresrätt), **ränteavdrag** (inget bolån),
  **investeraravdrag** (inget kapital), **grön teknik husinstallation** (hyresrätt).
- Jobbskatteavdrag ≈ **0** (ingen/låg arbetsinkomst).
- Skatteutrymme lågt ⇒ om användaren lägger in RUT-kostnad: `usable RUT ≤ skatteutrymme`,
  resten **outnyttjat** + **varning** fyras av.
- Inget belopp får visa NaN/undefined/tomt/negativt. "0 kr" ska alltid ha en förklaring.

### 5.2 Gifta akademiker i villa
**Antagna indata** (⚠ bekräfta presetlönen mot SCB): 2 vuxna ~37 000 kr/mån vardera,
villa, bolån 3 000 000 @ 4 %, ROT 60 000, RUT 40 000, solceller 100 000, investering 0.

| Post | Uträkning | **Facit** |
|---|---|---|
| Ränteavdrag | 120 000 / 2 = 60 000/pers → 30 % | **36 000** |
| ROT/RUT | 18 000 + 20 000 (< tak) | **38 000** |
| Grön teknik | 15 % · 100 000 | **15 000** |
| Investeraravdrag | 0 | **0** + LÅST |
| **Totalt genererat (exkl. JSA)** | | **89 000** |
| Skatteutrymme | två lärarinkomster ⇒ ej bindande | usable = **89 000**, outnyttjat **0**, **ingen varning** |

### 5.3 Maxade avdrag (den pedagogiska klimaxen)
**Antagna indata:** 2 vuxna; ROT ~333 334 + RUT 100 000; grön teknik nog för 100 000-taket;
investering 2 600 000; bolån 7 000 000 @ 4 %.

| Post | **Facit** |
|---|---|
| ROT/RUT | **150 000** |
| Grön teknik | **100 000** |
| Investeraravdrag | **390 000** |
| Ränteavdrag | **76 800** |
| **Totalt genererat (exkl. JSA)** | **716 800** |
| Skatteutrymme | Om 716 800 + jobbskatteavdrag **> reducerbar skatt** ⇒ **varning fyras av** och **investeraravdraget blir outnyttjat först** (reduktionsordning). |

> **716 800 kr** är ett starkt, exakt ankare: oavsett inkomst ska summan av de fyra
> köp-/investeringsdrivna reduktionerna vid dessa indata bli exakt detta.

### 5.4 Mediansvensken
**Antagna indata** (⚠ bekräfta mot preset): 1 vuxen, medianlön ~37 000 kr/mån, hyresrätt.
**Facit (kvalitativt):** ROT och husrelaterad grön teknik **LÅST** (hyresrätt); ränteavdrag
LÅST om inget bolån; måttligt jobbskatteavdrag; RUT tillgänglig. Använd avsnitt 1 för exakta
tal när presetens indata är fastlagda.

---

## 6. UI- och strukturfacit (kat. 1, 4, 5, 6, 7, 8)

### Audit-panel (kat. 4) — intern konsistens (inget externt facit behövs)
För varje klickbart belopp ska panelen visa: **regel-id, verifieringsstatus, slutbelopp,
beräknat belopp, outnyttjat belopp, reduktionsordning (där relevant), inputs, konstanter med
källänkar**. Testbara invarianter:
- `slutbelopp ≤ beräknat belopp`
- `outnyttjat = beräknat − slut` när skatten är bindande, annars `outnyttjat = 0`
- panelens `regel-id` matchar reduktionen
- för **Totalbelopp** ska tekniska detaljer vara **kollapsade** som default

### Språk (kat. 7)
- Publika väljaren visar **bara `sv` + `en`**.
- Belopp visas alltid i SEK i båda språken (`kr` i sv, `SEK` i en, `Intl.NumberFormat`).
- **Rå-nyckel-scan:** ingen synlig textnod får matcha mönstret
  `/^[a-z][a-zA-Z0-9]*(\.[a-z][a-zA-Z0-9]*)+$/` (fångar t.ex. `summary.usable`).

### Responsivitet (kat. 6)
Vid 390×844, 768×1024, 1280×800: `document.documentElement.scrollWidth ≤ window.innerWidth`
(ingen horisontell scroll), Totalbelopp synligt, källänkar bryter rad.

### Antaganden (kat. 8)
- Primärkällor klickbara; länkar till **Skatteverket, SCB, Riksdagen** finns.
- Utelämnade mekanismer listas: **bostadsbidrag, 3:12, ISK, reseavdrag**.
- Sidan påstår **inte** att modellen visar hela skatte-/stödsystemet.

---

## 7. Vad som verkligen kräver en människa

- **Kategori 9 — juridisk korrekthet:** att modellens *konstanter* stämmer med 2026 års
  svenska regler. Verifiera särskilt (volatila/osäkra):
  - **Grön teknik-satserna** (har ändrats politiskt — högst prioritet att kontrollera).
  - Tillfälliga ROT/RUT-justeringar (tak/uppdelning har varierat per år).
  - Brytpunkt/skiktgräns och hur statlig skatt påverkar skatteutrymmet vid höga inkomster.
  - Ränteavdragets 30/21-procentsatser och 100 000-tröskeln (länge stabila — sannolikt OK).
  - Investeraravdragets tak (länge stabila — sannolikt OK).
- **Översättnings*kvalitet*** (inte täckning): native-granskning av sv/en (och ar/fi/so/fa
  före publik lansering).
- **Visuell polish och estetik:** subjektivt.

> Mitt facit ovan är *mot den dokumenterade modellen*. Min kunskapsgräns är jan 2026 — om du
> vill kan jag slå upp aktuella 2026-siffror från Skatteverket så din skattegranskare slipper
> börja från noll.

---

## 8. Klart-att-klistra-in Codex-uppgift (koppla testerna till koden)

```
Läs AGENTS.md och docs/. Koppla testfilerna avdragslabbet_facit.md,
calculations.facit.test.ts och e2e/smoke_and_ux.spec.ts till den faktiska koden.

1. Exportera rena beräkningsfunktioner som testerna importerar (se WIRING-blocket
   överst i calculations.facit.test.ts). Justera importnamn vid behov, ÄNDRA INTE
   de förväntade talen — de är facit ur docs/03_calculation_rules.md.
2. Lägg till stabila attribut för e2e: data-testid och, på varje klickbart belopp,
   data-rule-id (se TESTID-CONTRACT-blocket överst i spec-filen).
3. Kör: npm run test  och  npx playwright test
4. Om ett facit-test faller: avgör om det är en bugg i koden eller om regeln medvetet
   avviker från docs. Avviker den medvetet → uppdatera docs/03_calculation_rules.md,
   docs/08_source_notes.md OCH detta facit i samma commit. Annars: fixa koden.
5. Sammanfatta vilka tester som passerar, vilka som faller och varför.
```

PowerShell-kommandon för dig att köra lokalt:

```powershell
npm install -D vitest @playwright/test
npx playwright install
npm run test
npx playwright test
```
