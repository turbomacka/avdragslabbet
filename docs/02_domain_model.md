# Domain model

## Core entities

### Household

A household contains one or two adults and optional children.

Fields:

- householdType: single | cohabiting | married
- adults: Person[]
- children: number
- municipality: Municipality
- housingType: rental | condominium | house
- mortgageAmount: number (SEK)
- mortgageInterestRate: number (decimal, e.g. 0.042 for 4.2 %)
- availableInvestableCapital: number (SEK)
- annualCapitalIncome: number (SEK) — interest received, dividends, realized capital gains; used to compute net capital deficit

### Person

Fields:

- id: string
- age: number
- monthlyIncome: number (gross, SEK)
- annualIncome: number (gross, SEK) — derived: monthlyIncome × 12
- occupationPresetId?: string
- isAge66OrOver: boolean (derived, used for jobbskatteavdrag and grundavdrag)

### Municipality

Fields:

- id: string (e.g. "stockholm", "kiruna")
- nameKey: string (i18n key)
- kommunalskattRate: number (decimal, e.g. 0.3015 = 30.15 %)
- regionskattRate: number (decimal)
- begravningsavgiftRate: number (decimal)
- effectiveFrom: ISO date
- source: URL
- verificationStatus: "verified" | "unverified"

Municipal tax rate varies materially across Sweden (~29 % to ~35 % including region). This affects tax capacity and therefore which reductions are usable.

### Scenario

A scenario is a complete set of household inputs and deduction inputs.

Fields:

- id: string
- household: Household
- deductionInputs: DeductionInputs
- options: CalculationOptions
- ruleSetVersion: string (e.g. "2026-01-01") — which tax year's rules apply

### DeductionInputs

Fields:

- rotEligibleLabourCost: number (SEK) — labour only, not material
- rutEligibleLabourCost: number (SEK)
- greenTechSolarCost: number (SEK) — combined labour + material
- greenTechBatteryCost: number (SEK) — combined labour + material
- greenTechChargingPointCost: number (SEK) — combined labour + material
- qualifiedInvestmentAmount: number (SEK) — total qualified investment for investor deduction

Note: mortgage interest is computed from `Household.mortgageAmount × Household.mortgageInterestRate` and combined with `Household.annualCapitalIncome` to derive the capital deficit. Do not duplicate this as an input.

### CalculationOptions

Fields:

- includeJobTaxCredit: boolean
- includeStatlligInkomstskatt: boolean (always true for correctness)
- useSimplifiedJobTaxCredit: boolean (always false in production — use the real formula)
- language: SupportedLanguageCode
- currencyLocale: string

### CalculationResult

Fields:

- ruleSetVersion: string
- person results: PersonTaxResult[]
- household-level aggregates:
  - totalGrossIncome: number
  - totalKommunalskatt: number
  - totalStatligInkomstskatt: number
  - totalAllmänPensionsavgift: number
  - totalPublicServiceAvgift: number
  - totalReducibleTaxBeforeReductions: number — the pool from which reductions are taken
  - jobTaxCredit: ReductionResult
  - rotRutReduction: ReductionResult
  - greenTechReduction: ReductionResult (with per-category breakdown)
  - investorDeductionReduction: ReductionResult
  - interestReduction: ReductionResult
  - totalTheoreticalReduction: number
  - totalGeneratedReduction: number
  - totalUsableReduction: number
  - unusedReductionDueToTaxLimit: number
  - finalNetTax: number
  - requiredPrivateSpending: number
  - lockedSupports: LockedSupport[]
  - warnings: CalculationWarning[]
  - auditTrail: AuditEntry[]

### PersonTaxResult

Fields:

- personId: string
- annualGrossIncome: number
- grundavdrag: number
- beskattningsbarInkomst: number
- kommunalskatt: number
- statligInkomstskatt: number
- allmänPensionsavgift: number
- jobTaxCredit: number
- publicServiceAvgift: number

### ReductionResult

Fields:

- ruleId: string
- labelKey: string
- theoreticalMax: number — the legal ceiling
- calculatedBeforeTaxCapacityLimit: number
- usableAmount: number — after reduction order is applied
- unusedAmount: number
- requiredInputAmount: number — what the household had to spend/invest
- assumptions: string[] (translation keys)
- warnings: string[] (translation keys)
- simplified: boolean
- verificationStatus: "verified" | "unverified" | "simplified"
- auditEntries: AuditEntry[]

### AuditEntry

Fields:

- ruleId: string
- ruleVersion: string
- step: string (i18n key, e.g. "audit.rot.computeBase")
- inputValue: number | string
- constantUsed: { name: string; value: number | string; sourceUrl: string }
- intermediateResult: number
- finalContribution: number

The audit trail is what makes the app verifiable. Each calculated amount must be reproducible from its audit trail alone.

### LockedSupport

Fields:

- supportType: string
- locked: boolean
- reasonKey: string (translation key)
- unlockHintKey: string (translation key)

### CalculationWarning

Fields:

- code: string
- messageKey: string (translation key)
- severity: "info" | "warning" | "critical"
- relatedRuleId?: string

### SupportedLanguage

Fields:

- code: "sv" | "en" | "ar" | "fi" | "so" | "fa"
- label: string
- nativeLabel: string
- direction: "ltr" | "rtl"
- publicReleaseStatus: "public" | "infrastructure-only"

### RuleSet

A versioned bundle of all tax rules for a given year.

Fields:

- version: string (e.g. "2026")
- effectiveFrom: ISO date
- effectiveTo: ISO date | null
- rules: Rule[]

### Rule

Fields:

- id: string (e.g. "rot.ceiling.combined.perPerson")
- value: number | string
- unit: "SEK" | "percentage" | "ratio" | "other"
- effectiveFrom: ISO date
- effectiveTo: ISO date | null
- source: { name: string; url: string; retrievedAt: ISO date }
- verificationStatus: "verified" | "unverified" | "simplified"
- notes: string (free-form caveats)

## Important distinctions

### Theoretical maximum

The maximum amount according to rule ceilings.

### Generated reduction

The amount generated by the user's scenario before checking whether the household has enough tax to reduce, **and before applying the reduction order**.

### Usable reduction

The amount that can actually be used after applying the lagstadgade reduction order and the available tax capacity.

### Required private spending

The money the household must spend, borrow, or invest to create the reduction.

### Locked support

A support category that is unavailable because required conditions are missing.

### Translation key

User-facing labels and explanations must be stored as translation keys rather than plain strings in calculation outputs.

### Verification status

- `verified` — value comes from a primary source (Skatteverket, regeringen.se, riksdagen.se) cited in `docs/08_source_notes.md`
- `simplified` — value is a deliberate pedagogical simplification, clearly labelled in the UI
- `unverified` — value has not been confirmed against a primary source; must not appear in public output
