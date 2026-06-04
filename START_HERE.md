# START_HERE — kopiera och klistra in i Codex

Du arbetar i Avdragslabbet-projektet. Detta är en svensk samhällsinformations-webbapp som låter användare jämföra hur skattereduktioner och avdrag påverkar olika hushåll under inkomståret 2026.

**Korrekthet är inte en ambition — den är ett krav.** Avdragslabbet är offentlig samhällsinformation. En felaktig siffra raserar trovärdigheten för hela produkten. Det är därför `docs/14_calculation_correctness_protocol.md` med sina fem korrekthetsgrindar är icke-förhandlingsbart.

## Steg 1 — Läs in dig

Läs samtliga filer nedan i exakt den här ordningen innan du gör något annat. Du får inte skriva en rad kod innan du har läst dem:

1. `AGENTS.md` (särskilt avsnittet "Absolute correctness requirement")
2. `docs/00_project_brief.md`
3. `docs/01_product_principles.md`
4. `docs/02_domain_model.md`
5. `docs/03_calculation_rules.md` (verifierade 2026-regler)
6. `docs/04_user_profiles.md`
7. `docs/05_ux_flow.md`
8. `docs/06_visual_identity.md`
9. `docs/07_testing_strategy.md`
10. `docs/08_source_notes.md`
11. `docs/09_multilanguage_and_accessibility.md`
12. `docs/10_ux_quality_bar.md`
13. `docs/11_decision_log.md`
14. `docs/12_known_limitations.md`
15. `docs/13_next_steps.md`
16. `docs/14_calculation_correctness_protocol.md`
17. `docs/15_missing_tax_mechanisms.md`
18. `docs/16_validated_test_cases.md` (cirka 80 validerade testfall + property-generator)

## Steg 2 — Skriv en implementationsplan

Innan du börjar bygga, skriv en kort implementationsplan i markdown. Den ska:

- Lista vilka block du planerar att bygga och i vilken ordning (foundation → tax data → calc engine → reference implementation → UI → tests)
- Identifiera vilka skattekonstanter du bedömer som verifierade enligt `docs/08_source_notes.md` och vilka som behöver bekräftas av mig
- Lista vilka filer du planerar att skapa i första iterationen
- Estimera hur många test cases du behöver per beräkningsfunktion

Visa planen för mig innan du börjar bygga. Vänta inte på godkännande för enkla beslut, men ge mig chans att invända om något ser fel ut.

## Steg 3 — Bygg foundation

Följ `prompts/codex_foundation_prompt.md`. Detta block handlar om infrastruktur, inte om skatte­beräkningar:

- Vite + React + TypeScript med `strict: true` och `exactOptionalPropertyTypes: true`
- i18n-system med sv, en, ar, fi, so, fa
- `publicLanguages.ts` med endast sv och en publika
- RTL-stöd för ar och fa (testas även om dolt)
- decimal.js för monetär aritmetik
- Vitest + fast-check
- Översättningsnyckel-täckningstest
- Två förinställda hushåll sida vid sida som default landing (stubbar)
- Firebase Hosting-config

Kör tester. Rapportera resultat.

## Steg 4 — Bygg beräkningsmotorn med korrekthetsgrindar

Följ `prompts/codex_startup_prompt.md`. För varje beräkningsfunktion ska du:

1. Implementera den som en pure function i `src/calc/`
2. Använda decimal-aritmetik genomgående
3. Lägga till unit-tester
4. Lägga till property-based tester med fast-check
5. Lägga till minst tre referensfall från Skatteverkets "Räkna ut din skatt"
6. Implementera samma funktion i `reference/python/` för cross-validation
7. Säkerställa att audit trail-data produceras

Bygg i denna ordning (vägledning, inte absolut):

1. grundavdrag
2. kommunalskatt
3. statlig inkomstskatt
4. allmän pensionsavgift (och dess skattereduktion)
5. public service-avgift
6. jobbskatteavdrag (Skatteverkets exakta formel — inte en approximation)
7. kapitalunderskott och ränteavdrag (inkluderar kapitalinkomster)
8. ROT/RUT (30 % ROT, 50 % RUT, gemensamt tak 75 000 SEK/person, ROT-subtak 50 000 SEK)
9. grön teknik per kategori (15 % solar / 50 % battery / 50 % charging point)
10. investeraravdrag
11. reduktionsordningen (per 67 kap. IL)
12. calculateScenario (orchestrering)

## Steg 5 — Bygg UI:t med jämförelse som default

- Landing visar två hushåll sida vid sida (Medianhushåll i lägenhet vänster, Lärarpar i villa höger), båda redigerbara
- Resultatkort per kategori med plain-language-förklaringar
- Audit trail-panel som öppnas från varje monetärt värde
- Låsta stöd visar orsak och låsupphint
- Skattekapacitetsvarning när reduktioner överstiger tillgänglig skatt
- Antaganden-och-källor-sida med omissions-listan från `docs/15_missing_tax_mechanisms.md`
- Mobile-first
- Endast sv och en synliga i språkväljaren publikt

## Steg 6 — Pre-launch checklist

Innan jag deployer till produktion ska följande vara klart per `docs/14_calculation_correctness_protocol.md`:

- [ ] Alla `verificationStatus: unverified`-regler antingen verifierade eller borttagna
- [ ] Alla fem testlager gröna (unit, property, reference, cross-validation, i18n)
- [ ] Audit trail nåbar från varje resultatkort
- [ ] Antaganden-sidan komplett med omissions
- [ ] WCAG AA-test grönt
- [ ] Expertgranskning av beräkningsmotorn (flagga detta till mig som mänsklig åtgärd)
- [ ] Modersmålsgranskning av varje publik locale (flagga som mänsklig åtgärd)
- [ ] Mobil-användartest med minst 3 icke-tekniska testare

Innan dessa är klara: använd endast preview-deployer, aldrig produktionsmålet.

## Arbetsregler

- **Hitta aldrig på en skattekonstant.** Om en siffra inte kan verifieras mot en primärkälla, flagga regeln `unverified` och göm den från publik output. Lägg till en uppgift i `docs/08_source_notes.md` under "Outstanding verifications" och flagga för mig.
- **Använd aldrig JavaScript native `number` för SEK.** decimal.js eller integer öre.
- **Hårdkoda aldrig användartext.** Alltid översättningsnycklar.
- **Beräkningar är pure functions utanför React.**
- **Audit trail på varje monetärt värde. Inga undantag.**
- **Reduktionsordningen följer 67 kap. IL — inte en hemmasnickrad ordning.**
- **Låsta stöd visar förklaring — aldrig en naken nolla.**
- **Publik launch är sv + en. Övriga locales är infrastructure-only tills modersmålstalare granskat.**

## När du behöver mig

Om du behöver att jag kör ett kommando, ge mig PowerShell-kommandon (inte bash). Exempel:

```powershell
npm install
npm run dev
npm test
firebase login
```

Om du behöver att jag verifierar en skattekonstant, lista den i `docs/08_source_notes.md` under "Outstanding verifications" och flagga det vid slutet av ditt arbetsblock.

Om du behöver expertgranskning eller modersmålsgranskning för pre-launch, flagga det till mig — det är mänsklig åtgärd.

## När du är klar med varje arbetsblock

Sammanfatta:

- Vad du byggde
- Vilka tester du lade till (per lager) och att de är gröna
- Vilka antaganden som fortfarande är oferifierade (med exakta källor jag ska kontrollera)
- Vilka regler du flaggat `unverified` och gömt från publik output
- Det exakta PowerShell-kommando jag ska köra härnäst

## Börja nu

Börja med Steg 1: läs alla dokument. Skriv sedan implementationsplanen från Steg 2 och visa den för mig.
