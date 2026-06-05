# UX flow

## Main user journey

1. User opens the app.
2. User sees one active scenario with example cards above it.
3. User chooses language (sv or en at public launch).
4. User selects a ready-made example or starts with "Egen situation".
5. User adjusts a small number of high-impact inputs in the active scenario.
6. The dashboard updates instantly.
7. User sees:
   - total generated reductions
   - actually usable reductions
   - unused reductions
   - required private spending/investment
   - locked support categories
   - the largest drivers behind totalbeloppet
8. User opens explanations and assumptions only when needed.
9. User opens the audit trail for any number to see how it was computed.
10. User may export or screenshot the scenario summary if feasible.

## Main navigation

- Testa (default landing — examples and one active editable scenario)
- Antaganden och källor (sources, audit, omissions)
- Språk (language picker)

## Default startup state

One active scenario is visible by default, with preset cards above it. This is the central interaction and must not be hidden behind a click.

The active scenario defaults to "Egen situation" so users can immediately edit values. Preset cards include Mediansvensken, Arbetslös i hyresrätt, Gifta akademiker i villa, and Maxade avdrag.

A selected preset loads into the same editable scenario. Any manual change switches the label back to "Egen situation".

## Guided mode

For users who want to build a household from scratch, the guided flow is:

1. Choose household preset OR start with default
2. Adjust income and housing
3. Adjust capital and debt
4. See result
5. Open details only if needed

## Expert mode

Expert mode may include:

- exact monthly income per adult
- mortgage amount and split between adults
- interest rate
- capital on ISK/KF, converted to 2026 schablonintäkt
- other capital expenses
- investment amount
- ROT/RUT eligible labour cost before tax reduction
- green technology investment per category
- municipality selection
- tax assumptions
- ruleset version (default: latest)

Expert mode must not be required for ordinary use.

## Important UI concepts

### Locked support cards

Each support type should show whether it is available.

Example:

ROT:
Status: Locked
Reason: "Hushållet äger ingen bostad där ROT kan användas."
Unlock hint: "Byt boendeform till villa eller bostadsrätt."

### Required input cards

Show what the household must do to generate a reduction.

Example:

Investeraravdrag:
"För att nå maximal effekt krävs en kvalificerad investering på 1 300 000 kr per person."

### Tax capacity warning

Show when reductions exceed available tax.

Example:

"Reglerna ger rätt till mer reduktion än hushållet kan använda. Den beräknade skatten räcker inte efter att jobbskatteavdrag och övriga högre prioriterade reduktioner har räknats av."

### Audit trail per result card

A "Visa beräkning" button on every numerical result opens a panel that shows:

1. The rule id and version
2. The constants used (with primary source links)
3. The user inputs that fed into it
4. The intermediate computation
5. The final amount
6. Where this number sits in the reduction order

This panel is what makes the app credible. It must be production-quality, not a footnote.

## Three explanation levels

Each support type should be explainable in three levels.

### Level 1: Simple amount

"ROT/RUT: 12 500 kr"

### Level 2: Why?

"Hushållet har valt tjänster/arbeten som ger reduktion och har tillräckligt mycket skatt att reducera."

### Level 3: Show calculation

"Underlag × procentsats, begränsat av personligt tak och skatt att reducera. Klicka för att se hela uträkningen och källan hos Skatteverket."

## Tone

User-facing copy should be:

- clear
- calm
- factual
- slightly sharp when appropriate
- never abusive
- never party-political in wording
- never overclaiming what the app shows (e.g. do not imply the app shows "all" public support — be explicit that some mechanisms are excluded)

## Suggested final insight copy

"Det svenska stödsystemet består inte bara av bidrag. Det består också av skattereduktioner som kräver inkomst, ägande och kapital för att kunna användas. Vissa stöd som främst når lägre inkomster (bostadsbidrag, försörjningsstöd, barnbidrag) ingår inte i denna modell — se Antaganden och källor."

This phrasing makes the critique without overclaiming.
