# Project brief: Avdragslabbet

## Purpose

Avdragslabbet is a multilingual Swedish civic-information web application that lets users explore how tax reductions, deductions, and income-related public support mechanisms vary between households.

The central idea is that users should discover how the system works by choosing ready-made examples, adjusting inputs, and seeing how one active scenario changes.

The app should not simply argue that wealthy households benefit more from deductions. Instead, it should let users see how support through the tax system often requires income, tax capacity, home ownership, debt, consumption, and investable capital — and balance this with the support mechanisms that primarily benefit lower-income households (which must be at least mentioned even when not modelled).

## Core question

Who can actually use Sweden's tax reductions and deductions, and what does that say about how public support is distributed through the tax system?

## Key insight

Many forms of support are formally available to broad groups, but practically available only to households that have:

- enough taxable income
- enough tax to reduce (after the reduction order is applied)
- owned housing
- mortgage debt
- ability to buy household services
- ability to renovate
- ability to invest in green technology
- ability to invest capital in qualified smaller companies
- two adults who can use separate personal ceilings

## Product stance

The application should be factual and transparent.

It should avoid exaggerated claims.

It should show:

- possible reduction according to rules
- actually usable reduction
- unused reduction due to insufficient tax
- required private spending or investment
- support categories that are locked because the household lacks housing, capital, or income conditions
- an audit trail per result so any user can verify the math against Skatteverket

It should also disclose, in the assumptions and sources page, the support mechanisms not modelled or only partially modelled (bostadsbidrag, försörjningsstöd, bostadstillägg, barnbidrag, 3:12, full ISK/KF taxation, reseavdrag, tjänstepensionsavdrag, etc.) so the picture is honest about both directions of selectivity.

## MVP

The first public version includes:

1. Language selection (sv and en publicly visible; other locales infrastructure-ready)
2. Example browser and guided single-scenario builder
3. Editable active household with separate adult incomes
4. Tax reduction summary with audit trail per amount
5. Locked/unlocked support categories with reasons
6. Assumptions and sources page
7. Collapsed advanced values for detailed inputs
8. Mobile-first polished interface
9. Six-language i18n infrastructure with RTL support
10. Decimal-precision arithmetic for all monetary values
11. Reference implementation in a second language (Python) for cross-validation

## Not in MVP

The MVP does not include:

- login
- user accounts
- database
- backend
- personalized legal tax advice
- exact final tax calculation in all edge cases
- automatic Skatteverket integration
- storage of user inputs
- analytics/tracking

## Mechanisms explicitly out of MVP scope but mentioned

The following are out of scope for the MVP calculator but must be mentioned on the assumptions page so the app does not give a misleading impression of completeness:

- bostadsbidrag, försörjningsstöd, bostadstillägg, barnbidrag (income-tested transfers)
- 3:12-reglerna (closely-held company dividend rules)
- ISK och kapitalförsäkring (schablonskatt vs. reavinstskatt)
- reseavdrag (commuting deduction)
- avdrag för dubbel bosättning, tjänsteresor, hemmakontor
- tjänstepensionsavdrag
- skattereduktion för gåva, fackföreningsavgift, sjuk- och aktivitetsersättning

These may be added in later phases.

## Target users

The app should be usable by:

- citizens with no tax expertise
- teachers and civic educators
- journalists and communicators
- policy-interested users
- users who prefer Swedish or English at launch; other languages added as native-speaker review is completed

## Success criterion

A first-time user should understand the main result of a scenario within 30 seconds without needing to read a long explanation — and a tax-knowledgeable user should be able to reproduce any number shown via the audit trail.
