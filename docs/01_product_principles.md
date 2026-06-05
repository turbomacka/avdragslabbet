# Product principles

## 1. Discovery before persuasion

The app should let users discover patterns through interaction.

Avoid leading copy such as:

"Rika skor sig på avdrag."

Prefer:

"Vilka stöd kan hushållet faktiskt använda?"

"Vilka stöd kräver ägande, lån eller kapital?"

## 2. Separate formal eligibility from practical access

For each support type, distinguish between:

- rule-based maximum
- user input required to unlock it
- tax capacity required to use it
- actual calculated reduction
- audit trail showing rule id, input value, and constant used

## 3. Show required private spending

For each reduction, show what the household must first spend, borrow, own, or invest.

Examples:

- ROT requires eligible labour cost (not material)
- RUT requires purchase of household services
- green technology requires eligible investment (split by category, with different rates)
- interest deduction requires interest costs net of capital income
- investor deduction requires qualified investment in smaller companies

## 4. Make hidden thresholds visible

The app should show when a household cannot use a reduction because:

- income is too low
- tax is too low after the reduction order is applied
- household has no owned home
- household has no mortgage
- household has no investable capital
- household has only one adult and therefore only one personal ceiling
- household has capital income that offsets the interest deduction

## 5. Use examples and controlled changes

Ready-made examples are the strongest pedagogical entry point. The default state should show one editable active scenario, not two panels at once.

Users should be able to switch between examples or change one condition at a time:

- single vs married couple
- rental vs house
- low income vs high income
- no capital vs large investable capital
- no mortgage vs large mortgage
- occupation median salaries

The app may support explicit side-by-side comparison later, but the MVP keeps comparison mental rather than visual: choose an example, inspect totalbeloppet, change a value, and see the result update immediately.

## 6. Be honest about simplifications, and equally honest about omissions

If the app uses simplified tax calculations, state this clearly.

If the app does **not** model a support mechanism that is materially important to the picture (bostadsbidrag, 3:12, full ISK/KF taxation, reseavdrag, etc.), state this clearly on the assumptions page.

Suggested Swedish copy:

"Beräkningen är pedagogiskt förenklad och ska inte användas som deklarationsrådgivning."

"Denna modell beräknar inte alla stöd. Bostadsbidrag, barnbidrag, försörjningsstöd, 3:12-reglerna, full ISK/KF-beskattning och reseavdrag ingår inte i MVP. Se sidan Antaganden och källor."

## 7. Keep the app politically sharp but mathematically boring

The critique should emerge from boringly clear calculations.

The app should be emotionally restrained, numerically transparent, and difficult to dismiss.

## 8. Multilingual civic access — gated by translation quality

The app is public civic-information infrastructure and must be designed for users who do not have Swedish as their strongest language.

The MVP infrastructure supports:

- Swedish
- English
- Arabic
- Finnish
- Somali
- Persian/Dari

Public launch exposes only sv and en. Other locales remain infrastructure-ready but flagged off until a native speaker has reviewed each one. Wrong civic information in a language the user trusts is worse than no information at all.

Each tax concept should have:

- a short plain-language label
- a one-sentence explanation
- an optional detailed explanation
- an audit trail link

## 9. UX before feature volume

A smaller app that users understand is better than a complete app that feels like a tax spreadsheet wearing lipstick.

Each screen should have one main purpose.

Each result should answer:

- What does this mean?
- Why did I get this result?
- What input caused it?
- What would change the outcome?
- Where in the rule book does this come from?

Avoid long explanatory pages in the main flow.

Use expandable details for sources, assumptions, and formulas.

## 10. Preset first, expert mode second

Users should not be forced to understand the full model before seeing a result.

Start with presets and guided choices.

Place detailed inputs in expert mode.

## 11. No wall-of-text rule

No main user flow screen may contain more than 120 words of explanatory text.

Long explanations must be placed behind expandable details.

## 12. Every number is verifiable

This is a new principle and it is non-negotiable.

Every monetary value shown to the user must have:

1. A visible "Visa beräkning" / "Show calculation" affordance
2. A breakdown showing rule id, constants used, inputs, and intermediate steps
3. A link to the primary source in `docs/08_source_notes.md`

If a calculated number cannot meet this standard, it must not be shown to public users.
