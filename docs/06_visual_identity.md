# Visual identity

## General style

The app should feel like civic information, not a campaign site.

Design qualities:

- clean
- modern
- mobile-first
- credible
- data-oriented
- slightly editorial
- polished enough to feel professionally designed

## Avoid

- party logos
- official party symbols
- rose emblems
- excessive ideological styling
- meme aesthetics
- cluttered dashboards
- too many colors
- spreadsheet aesthetics in the main mobile flow
- false precision (e.g. showing 12 347,82 SEK when the underlying rule has 1 % uncertainty)

## Color direction

Use a restrained palette:

- deep red as primary accent (used sparingly)
- white / off-white background
- dark gray text
- muted blue or gray for audit/action amounts
- green only for the green technology category
- yellow only for warnings/highlights
- a neutral "audit" color (e.g. desaturated indigo) for audit trail panels

## Typography

Use a strong sans-serif font.

Prioritize readability over personality.

Font requirements:

- supports Swedish characters
- supports Arabic script (needed for ar locale even before public release)
- supports Persian/Dari script
- supports Finnish and Somali text
- renders well on mobile
- has tabular numbers for result amounts

Suggested: Inter, Source Sans, or IBM Plex Sans. Avoid display fonts for body text.

## Data visualization

Use consistent colors per category:

- work-related tax reduction (jobbskatteavdrag) — one color
- housing-related reduction (ROT) — another
- consumption/service reduction (RUT) — another
- green technology — green family
- capital/investment (investeraravdrag) — another
- interest deduction (kapitalunderskott) — another
- unused reduction — neutral gray with hatched fill

No information should be conveyed by color alone. Always include text labels and patterns.

For grouped result categories, the same category should keep the same hue wherever it appears.

## Layout principle

Each view should answer one question:

- What can this household use?
- What is locked?
- What requires private spending?
- What changes when I edit this scenario?
- What assumptions are being made?
- Where does this number come from?

## Accessibility

- high contrast (WCAG AA minimum; aim for AAA on result numbers)
- keyboard navigable controls
- labels for sliders
- visible values
- no information conveyed by color alone
- responsive mobile layout
- readable on small screens
- visible focus states
- aria-live regions for dynamic result updates
- screen-reader-friendly audit trails

## Professional polish

The app should use:

- strong spacing
- large readable typography
- rounded cards
- subtle shadows
- calm transitions
- clear hierarchy
- touch-friendly controls
- tabular numerals in result amounts

The app should not look like a prototype, even in MVP.

## Audit trail visual treatment

The audit trail panel is the trust-building feature. Its visual treatment should:

- feel slightly more "documentary" than the main UI (e.g. monospace for constants, indented steps)
- always link to the primary source URL
- never be hidden behind multiple clicks — one tap from any result card
