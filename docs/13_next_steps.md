# Next steps

## Work blocks

Build in order. Do not start a block before the previous one's tests pass.

### Block 1: Foundation

1. Create Vite + React + TypeScript app with `strict: true` and `exactOptionalPropertyTypes: true`
2. Add mobile-first layout shell
3. Add i18n system with sv, en, ar, fi, so, fa
4. Add `publicLanguages.ts` feature flag — only sv and en exposed publicly
5. Add visible language selector
6. Add RTL support for ar and fa (tested even though hidden)
7. Add initial start screen
8. Add placeholder scenario flow
9. Add Vitest setup
10. Add fast-check setup
11. Add decimal.js for monetary arithmetic
12. Add test that verifies all locale files contain the same translation keys
13. Add Firebase Hosting config

Test pass criterion: `npm test`, `npm run build`, `npm run lint` all green.

### Block 2: Tax rule data and reference cases

1. Create `src/data/tax_rules_2026.ts` with all verified constants and `verificationStatus`
2. Create `src/data/municipalities_2026.ts` with verified municipalities. Current status: all 290 SCB 2026 municipalities loaded, including Stockholm/Tranås burial-fee special cases and regional skattereduktion eligibility.
3. Create `src/data/occupations.ts` with sourced median salaries
4. Create `src/data/reference_cases/` directory with captured Skatteverket outputs — done; 35 automated 2026 captures cover all ten reference groups

### Block 3: Calculation engine (core)

Build calculation modules with unit tests AND property tests AND reference cases. Each module must pass all three before moving on:

1. `grundavdrag` (with förhöjt grundavdrag for 66+)
2. `kommunalskatt`
3. `statligInkomstskatt`
4. `allmänPensionsavgift` and its skattereduktion
5. `publicServiceAvgift`
6. `jobbskatteavdrag` (using actual Skatteverket formula)
7. `kapitalUnderskott` and `ränteavdrag`
8. `rotRut`
9. `grönTeknik` (per-category)
10. `investeraravdrag`
11. `reduktionsordning` — applies reductions to tax pool in statutory order
12. `taxCapacity` and `unusedReduction`

### Block 4: Reference implementation (Python)

1. Create `reference/python/` with the same calculation modules
2. Cross-validation harness: same inputs run through both implementations
3. CI job that fails if outputs differ by > 0.01 SEK on 1 000 deterministic random cases, including complete household scenarios

### Block 5: UI and presets

1. Single active scenario as default landing — done
2. Preset browser with Mediansvensken, arbetslös hyresrätt, gifta akademiker i villa, and maxade avdrag — done
3. Pedagogical preset cards with income, housing, and short interpretation — done
4. Scenario editor with core fields first and separate adult incomes for two-adult households — done
5. Result cards with locked/unlocked status — done
6. Largest drivers shown directly under Totalbelopp as public-facing grouped categories — done
7. Locked support reasoning — done
8. Full reduction summary including generated, usable, and unused totals — done
9. Audit trail panel for every result card, reduction summary, and tax-capacity value — done
10. Assumptions and sources page with omission list and primary-source links — done
11. Mobile polish for the simplified one-scenario flow — done; manual visual review remains
12. RTL render smoke test for ar and fa — done; manual visual review remains before public unlock

### Block 6: Pre-launch hardening

1. Automated Skatteverket API reference captures for all ten groups — done; keep re-capturing after rule changes
2. Add all 290 kommuner — done 2026-05-28 from SCB's 2026 table
3. WCAG AA compliance audit — keyboard handling for audit dialog and core color-pair contrast covered by automated tests; manual screen-reader, full-page contrast, and navigation review remains
4. Independent expert review of calculation engine
5. Native-speaker review of any locale to be unlocked
6. Decision log finalised

## Human setup commands

Initial project folder:

```powershell
mkdir avdragslabbet
cd avdragslabbet
mkdir docs
mkdir prompts
code .
```

Firebase tools when needed:

```powershell
npm install -g firebase-tools
firebase login
```

After Codex has scaffolded the app:

```powershell
npm install
npm run dev
```

To run tests:

```powershell
npm test
npm run test:watch
npm run capture:skatteverket
npm run test:reference
npm run test:cross
```

To build:

```powershell
npm run build
```

To deploy preview to Firebase:

```powershell
firebase deploy --only hosting:preview
```

## When NOT to launch publicly

Do not run `firebase deploy --only hosting` (the production target) until:

- All `verificationStatus: unverified` rules removed or verified
- All five test layers green
- Expert review sign-off recorded in `docs/11_decision_log.md`
- Audit trail working from every result card
- Native-speaker review of every public locale
