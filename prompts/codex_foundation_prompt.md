# Codex foundation prompt (v2)

Read AGENTS.md and all files in docs/ before doing anything else. The most important new files are:

- docs/03_calculation_rules.md (verified 2026 tax rules)
- docs/14_calculation_correctness_protocol.md (the five gates)
- docs/15_missing_tax_mechanisms.md (what we are not modelling and why)

Before implementing tax calculations, create the application foundation:

1. Vite + React + TypeScript with `strict: true` and `exactOptionalPropertyTypes: true`
2. Mobile-first layout shell
3. i18n system with sv, en, ar, fi, so, fa
4. `publicLanguages.ts` feature flag exposing only sv and en publicly; the others are infrastructure-only
5. Visible language selector (showing only public languages)
6. RTL support for ar and fa (tested even though hidden)
7. Default landing: two-household comparison stub (Medianhushåll i lägenhet vs Lärarpar i villa, both placeholder data)
8. Placeholder guided scenario flow
9. Vitest setup
10. fast-check setup for property-based tests
11. decimal.js (or equivalent) for monetary arithmetic — verify import works
12. Translation key coverage test that fails when locale files diverge
13. Audit trail panel component skeleton (no real data yet)
14. Firebase Hosting config (`firebase.json` and `.firebaserc` placeholder)
15. README and CONTRIBUTING (short) in the repository root

Do not implement the full calculator yet. Do not implement real tax rules yet. The foundation block is about infrastructure, not numbers.

Do create a `src/data/tax_rules_2026.ts` stub with a single example rule (e.g. ROT cap) following the rule schema in docs/02_domain_model.md so the rule-loading machinery exists.

Do create a `reference/python/` directory with a `README.md` explaining the cross-validation purpose, and an empty `calc.py` placeholder, so the structure exists.

Run `npm test` and `npm run build`.

If I need to run commands, provide PowerShell commands only.

When done, summarize:

- what you built
- which tests pass
- what's deliberately incomplete
- the exact PowerShell command for the next step
