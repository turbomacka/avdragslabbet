/**
 * calculations.facit.test.ts
 * Executable answer key for Avdragslabbet's calculation engine.
 *
 * The EXPECTED NUMBERS are facit, derived from docs/03_calculation_rules.md and
 * docs/07_testing_strategy.md. Do NOT change them to make a test pass — if a test
 * fails, either fix the code or (if the rule deliberately diverges from docs) update
 * docs + facit in the same commit.
 *
 * ───────────────────────── WIRING ─────────────────────────
 * Adjust ONLY these imports/adapters to match your actual exports. The thin wrappers
 * below let the facit stay readable regardless of your real function signatures.
 */
import { describe, it, expect } from 'vitest';

// EDIT THESE IMPORTS to point at your real modules:
import {
  calcRotRut,
  calcGreenTech,
  calcInvestorDeduction,
  calcInterestDeduction,
  calcJobTaxCredit,
  applyTaxCapacity,
  getLanguageDirection,
} from '../src/calc';

// EDIT IF NEEDED: locale loading for i18n coverage test.
import sv from '../src/i18n/locales/sv.json';
import en from '../src/i18n/locales/en.json';
import ar from '../src/i18n/locales/ar.json';
import fi from '../src/i18n/locales/fi.json';
import so from '../src/i18n/locales/so.json';
import fa from '../src/i18n/locales/fa.json';

// Thin adapters — change the field names to whatever your functions expect.
const rotRut = (adults: number, rotCost: number, rutCost: number) =>
  calcRotRut({ adults, rotEligibleCost: rotCost, rutEligibleCost: rutCost });

const greenTech = (adults: number, solar: number, battery: number, charger: number) =>
  calcGreenTech({ adults, solarCost: solar, batteryCost: battery, chargerCost: charger });

const investor = (adults: number, investment: number) =>
  calcInvestorDeduction({ adults, qualifiedInvestmentAmount: investment });

const interest = (adults: number, mortgage: number, rate: number) =>
  calcInterestDeduction({ adults, mortgageAmount: mortgage, mortgageInterestRate: rate });

// ───────────────────────── 1.1 ROT/RUT ─────────────────────────
describe('ROT/RUT', () => {
  it('R1 single, ROT 100k → 30 000', () => expect(rotRut(1, 100_000, 0)).toBe(30_000));
  it('R2 single, ROT capped at 50 000', () => expect(rotRut(1, 200_000, 0)).toBe(50_000));
  it('R3 single, combined ceiling 75 000', () => expect(rotRut(1, 200_000, 60_000)).toBe(75_000));
  it('R4 single, RUT-only hits 75 000', () => expect(rotRut(1, 0, 200_000)).toBe(75_000));
  it('R5 two adults double the ceiling → 150 000', () => expect(rotRut(2, 400_000, 120_000)).toBe(150_000));
  it('R6 zero cost → 0', () => expect(rotRut(2, 0, 0)).toBe(0));
});

// ───────────────────────── 1.2 Green tech ─────────────────────────
// 2026 rates: solar 15% / battery 50% / charger 50%.
describe('Green tech (2026 rates 15/50/50)', () => {
  it('G1 solar 100k → 15 000', () => expect(greenTech(1, 100_000, 0, 0)).toBe(15_000));
  it('G2 solar 300k → 45 000', () => expect(greenTech(1, 300_000, 0, 0)).toBe(45_000));
  it('G3 battery 50k → 25 000', () => expect(greenTech(1, 0, 50_000, 0)).toBe(25_000));
  it('G4 mixed capped at 50 000 (single)', () => expect(greenTech(1, 200_000, 60_000, 40_000)).toBe(50_000));
  it('G5 mixed capped at 100 000 (two adults)', () => expect(greenTech(2, 400_000, 120_000, 80_000)).toBe(100_000));
});

// ───────────────────────── 1.3 Investor deduction ─────────────────────────
describe('Investor deduction', () => {
  it('I1 zero → 0', () => expect(investor(1, 0)).toBe(0));
  it('I2 1.3M/person → 195 000', () => expect(investor(1, 1_300_000)).toBe(195_000));
  it('I3 2.6M two adults → 390 000', () => expect(investor(2, 2_600_000)).toBe(390_000));
  it('I4 above ceiling does not increase → 195 000', () => expect(investor(1, 2_000_000)).toBe(195_000));
  it('I5 600k → 90 000', () => expect(investor(1, 600_000)).toBe(90_000));
  it('I6 1M → 150 000', () => expect(investor(1, 1_000_000)).toBe(150_000));
});

// ───────────────────────── 1.4 Interest deduction ─────────────────────────
describe('Interest deduction (pure interest = capital deficit)', () => {
  it('T1 2M @4% single → 24 000', () => expect(interest(1, 2_000_000, 0.04)).toBe(24_000));
  it('T2 4M @4% single, 30/21 split → 42 600', () => expect(interest(1, 4_000_000, 0.04)).toBe(42_600));
  it('T3 7M @4% two adults → 76 800', () => expect(interest(2, 7_000_000, 0.04)).toBe(76_800));
  it('T4 5M @3% two adults → 45 000', () => expect(interest(2, 5_000_000, 0.03)).toBe(45_000));
  it('T5 no mortgage → 0', () => expect(interest(1, 0, 0.04)).toBe(0));
});

// ───────────────────────── 2. Tax capacity (logic facit) ─────────────────────────
// applyTaxCapacity(generated, taxCapacity) → { usable, unused, warning }
describe('Tax capacity', () => {
  it('not binding: all usable, no warning', () => {
    const r = applyTaxCapacity(94_000, 300_000);
    expect(r.usable).toBe(94_000);
    expect(r.unused).toBe(0);
    expect(r.warning).toBe(false);
  });
  it('binding: usable = capacity, unused = remainder, warning fires', () => {
    const r = applyTaxCapacity(716_800, 400_000);
    expect(r.usable).toBe(400_000);
    expect(r.unused).toBe(316_800);
    expect(r.warning).toBe(true);
  });
  it('zero capacity: nothing usable', () => {
    const r = applyTaxCapacity(50_000, 0);
    expect(r.usable).toBe(0);
    expect(r.unused).toBe(50_000);
    expect(r.warning).toBe(true);
  });
});

// ───────────────────────── 4. Job tax credit (property facit, no exact numbers) ─────────────────────────
describe('Job tax credit — properties only', () => {
  const monthly = (kr: number, age = 40) => calcJobTaxCredit({ monthlyIncome: kr, age });

  it('zero income → 0', () => expect(monthly(0)).toBe(0));
  it('non-decreasing across low/mid income', () => {
    const a = monthly(15_000), b = monthly(30_000), c = monthly(50_000);
    expect(b).toBeGreaterThanOrEqual(a);
    expect(c).toBeGreaterThanOrEqual(b);
  });
  it('plateaus (does not keep rising forever)', () => {
    expect(monthly(120_000)).toBeLessThanOrEqual(monthly(80_000) * 1.05);
  });
  it('66+ follows a separate 2026 formula and may be lower than the under-66 JSA-only amount', () => {
    expect(monthly(40_000, 66)).toBeLessThan(monthly(40_000, 40));
    expect(monthly(40_000, 66)).toBeGreaterThan(0);
  });
});

// ───────────────────────── 7. i18n key coverage (all six locales) ─────────────────────────
describe('i18n key coverage', () => {
  const flatten = (o: Record<string, unknown>, p = ''): string[] =>
    Object.entries(o).flatMap(([k, v]) =>
      v && typeof v === 'object'
        ? flatten(v as Record<string, unknown>, `${p}${k}.`)
        : [`${p}${k}`],
    );
  const reference = new Set(flatten(sv));
  const locales: Record<string, Record<string, unknown>> = { en, ar, fi, so, fa };

  for (const [code, dict] of Object.entries(locales)) {
    it(`${code}.json has exactly the same keys as sv.json`, () => {
      const keys = new Set(flatten(dict));
      const missing = [...reference].filter((k) => !keys.has(k));
      const extra = [...keys].filter((k) => !reference.has(k));
      expect({ missing, extra }).toEqual({ missing: [], extra: [] });
    });
  }
});

// ───────────────────────── 7. RTL direction (provider level, even if not public yet) ─────────────────────────
describe('Language direction', () => {
  it.each(['ar', 'fa'])('%s is rtl', (c) => expect(getLanguageDirection(c)).toBe('rtl'));
  it.each(['sv', 'en', 'fi', 'so'])('%s is ltr', (c) => expect(getLanguageDirection(c)).toBe('ltr'));
});
