# UX quality bar

## Product ambition

Avdragslabbet must feel like a polished public-interest product, not an internal prototype.

The app should be:

- beautiful
- calm
- fast
- extremely easy to understand
- credible (every number traceable to a source)
- mobile-first
- visually clear
- usable without tax knowledge
- multilingual-ready

## Design rule

One screen. One main question.

Examples:

- "Vilka stöd kan det här hushållet använda?" (the default active scenario)
- "Vad händer om bara boendet ändras?"
- "Varför blev resultatet så här?"
- "Var kommer den här siffran ifrån?"

## Required UX patterns

### 1. Examples as default

The app opens with ready-made examples and one active editable scenario. This is the central pedagogical interaction.

Default active state: Egen situation.

The user can load Mediansvensken, Arbetslös i hyresrätt, Gifta akademiker i villa, or Maxade avdrag into the active scenario, then change values directly.

### 2. Guided mode

For single-household builds:

1. Choose household preset OR start with default
2. Adjust income and housing
3. Adjust capital and debt
4. See result
5. Open details only if needed

### 3. Expert mode

Advanced users can open all inputs.

Expert mode may include:

- exact monthly income per adult
- mortgage amount and split between adults
- interest rate
- capital income (interest, dividends, capital gains)
- investment amount
- ROT/RUT split
- green technology investment per category (solar/battery/charging)
- municipality selection
- tax assumptions
- ruleset version

### 4. Preset first, sliders second

Do not force the user to build everything from scratch.

Start with presets:

- Mediansvensken
- Arbetslös i hyresrätt
- Gifta akademiker i villa
- Maxade avdrag
- Egen situation
- Företagarpar med kapital
- Höginkomsttagare 2 mkr/år
- Egen modell

Then allow editing. When a preset is edited, the displayed name should change to "Egen modell baserad på [preset]".

### 5. Immediate feedback

Every slider change must immediately update:

- total usable support
- locked supports
- required private spending
- the audit trail data (lazily computed but available on click)

### 6. Explain every result

Each result card should include:

- amount
- plain explanation
- why this household gets it
- what would increase/decrease it
- assumption badge if simplified
- "Visa beräkning" button that opens the audit trail
- "Källa" link to primary source

### 7. Audit trail (new in v2)

Every monetary value the user sees has a "Visa beräkning" affordance that opens a panel showing:

- rule id and version
- constants used (with primary source links)
- user inputs that fed the calculation
- intermediate steps
- final amount
- where this number sits in the reduction order
- a link to Skatteverket's matching documentation

This is the trust-building feature. It must be production-quality.

### 8. Avoid dashboard overload

The main dashboard should not show everything at once.

Use progressive disclosure:

- show the headline number
- show category cards
- allow "Visa beräkning"
- allow "Visa antaganden"

### 9. Controlled changes as core interaction

The active scenario flow answers:

"What changes when only one condition changes?"

Examples:

- same income, rental vs house
- same house, one adult vs two adults
- same income, no capital vs high capital
- same household, no mortgage vs large mortgage
- same household, low-tax kommun vs high-tax kommun

These should be done through presets and editable fields in the MVP. Side-by-side comparison is explicitly out of the current UX unless reintroduced by a later decision.

### 10. Visual hierarchy

Each screen needs:

- one dominant number or question
- clear primary action
- maximum 3–5 visible cards before scrolling
- no dense tables on mobile unless collapsed
- audit trail accessible but not crowding the main view

## Visual quality

Use:

- strong spacing
- large readable typography (tabular numerals in result amounts)
- rounded cards
- subtle shadows
- restrained color palette
- data visualizations with clear labels
- no clutter
- no decorative noise

Avoid:

- cheap political poster style inside the app
- too many colors
- tiny sliders
- spreadsheet aesthetics
- long legal text in main flow
- false precision in display (round at the display layer, keep internal precision)

## Mobile-first requirements

The app must work excellently on mobile.

Minimum requirements:

- controls usable with thumb
- result cards readable without zoom
- scenario flow stays readable on narrow screens (under ~768 px)
- sticky summary at bottom or top
- language selector accessible but not intrusive
- audit trail expands inline rather than as a modal where possible
- no horizontal scrolling except controlled charts

## Empty and locked states

A zero result should never be unexplained.

Bad:

"0 kr"

Good:

"0 kr — hushållet saknar ägd bostad, därför kan ROT inte användas i denna modell. Se 'Antaganden' för vad som krävs."

## Honest empty states

If a mechanism is not modelled (3:12, ISK, reseavdrag, bostadsbidrag, etc.), the user can find this on the assumptions page rather than seeing a misleading 0. The result card for an unmodelled mechanism should not be displayed at all in MVP — only the documented list of omissions.

## Definition of UX done

A feature is not done until:

- it is understandable without reading documentation
- it works on mobile
- it has Swedish copy
- it uses translation keys
- it has clear empty states
- it has accessible labels
- it does not overload the screen
- it works with RTL languages where relevant
- it has an audit trail for every monetary value
- it has a link to the primary source
- it has been visually polished, not just functional
