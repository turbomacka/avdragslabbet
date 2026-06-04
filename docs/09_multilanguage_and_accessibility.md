# Multilanguage and accessibility

## Supported MVP languages

The MVP infrastructure supports six languages. The public release exposes only sv and en initially. Additional languages are unlocked when a native speaker has reviewed the full translation file and any associated tax-term glossary.

| Language | Code | Direction | Public release status |
|---|---|---|---|
| Swedish | sv | ltr | public, default |
| English | en | ltr | public |
| Arabic | ar | rtl | infrastructure only |
| Finnish | fi | ltr | infrastructure only |
| Somali | so | ltr | infrastructure only |
| Persian/Dari | fa | rtl | infrastructure only |

## Rationale for the staged release

Wrong civic information in a language the user trusts is worse than no information at all. The original v1 specification required six languages from day one, which would have created two risks:

1. Auto-generated or unreviewed translations could distort tax terminology in ways native speakers cannot easily detect from the UI
2. Volume of translation work could deprioritize correctness verification of the underlying calculations

The staged approach keeps all infrastructure (locale files, RTL support, language picker, key-coverage tests) in place from day one, so adding a verified language is a one-line feature-flag flip.

## Translation principles

Use plain language.

Avoid:

- idioms
- sarcasm
- party-political slogans
- culturally specific metaphors
- long compound tax terms without explanation

Each important concept should have:

1. short label
2. plain-language explanation
3. optional detailed explanation
4. link to source

Example:

Label:
"Ränteavdrag"

Short explanation:
"En skattereduktion för räntekostnader, beräknad på underskott av kapital."

Detailed explanation:
"Beräkningen är förenklad och antar att ifyllda värden täcker räntekostnader, andra kapitalutgifter och kapital på ISK/KF. Kapital på ISK/KF räknas om till schablonintäkt som minskar underskottet."

## Translation architecture

All user-facing strings are stored in translation files.

Structure:

```text
src/i18n/
  index.ts
  types.ts
  LanguageProvider.tsx
  publicLanguages.ts          # Controls which locales are exposed
  locales/
    sv.json                   # Default and source of truth
    en.json
    ar.json
    fi.json
    so.json
    fa.json
```

Translation keys must be semantic, not based on English sentences.

Good:

```json
{
  "dashboard.totalReduction.title": "Total skattereduktion"
}
```

Bad:

```json
{
  "Total tax reduction": "Total skattereduktion"
}
```

## Locale review checklist

Before unlocking a non-sv/en locale for public release, a reviewer fluent in that language must confirm:

- [ ] Every translation key is present and reasonable
- [ ] Tax terminology is appropriate (not literally translated where a local term exists)
- [ ] Numbers and currency are correctly formatted
- [ ] RTL layout (where applicable) does not break inputs, result summaries, or audit trails
- [ ] Disclaimers and warnings retain their force in translation
- [ ] Plain-language reading level is preserved

A locale is only unlocked by setting its entry in `publicLanguages.ts` to `public: true`, accompanied by a commit referencing the reviewer.

## RTL support

Arabic and Persian/Dari require right-to-left layout, and this must be tested even before public release.

When selected language is `ar` or `fa`:

- set `<html dir="rtl">`
- align text appropriately
- mirror card layouts where appropriate
- keep numeric values and SEK amounts clear
- avoid layouts that break when direction changes
- ensure inputs, audit trails, and result panels all work

## Number and currency formatting

Use `Intl.NumberFormat`.

Currency should be formatted based on selected language but remain clearly Swedish kronor.

Examples:

- Swedish: 150 000 kr
- English: SEK 150,000
- Arabic/Persian: use locale-aware formatting, but test readability carefully and verify with native speakers

## Accessibility

The app must meet WCAG 2.1 AA requirements:

- contrast ratio ≥ 4.5:1 for body text, ≥ 3:1 for large text
- keyboard navigation for every interactive element
- visible focus states
- labels for all controls
- no information conveyed only by color
- readable font sizes (16 px minimum body, larger on mobile)
- touch-friendly controls (44×44 px minimum tap target)
- screen-reader friendly result cards
- aria-live regions for dynamic calculation updates
- clear error/warning text
- audit trail panels accessible via keyboard

## Reading level

Main UI text should be understandable without prior tax knowledge.

Use short sentences.

Prefer:

"Du kan inte använda hela reduktionen eftersom skatten inte räcker efter att jobbskatteavdraget har räknats av."

Avoid:

"Reduktionsutrymmet understiger den samlade preliminära reduktionsvolymen efter avräkning av prioriterade reduktioner enligt 67 kap. IL."

The detailed (level 3) explanation may use technical language, but the level 1 and level 2 explanations must not.
