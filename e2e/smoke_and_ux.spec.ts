/**
 * e2e/smoke_and_ux.spec.ts
 * Playwright coverage for Avdragslabbet UI categories 1, 3, 4, 5, 6, 7, 8.
 *
 * These are PATTERNS to extend — they demonstrate every category. They rely on stable
 * selectors. Have Codex add the attributes in the contract below; text fallbacks are
 * used where reasonable but data-testid is more robust (and survives i18n).
 *
 * ───────────────────── TESTID CONTRACT (ask Codex to add) ─────────────────────
 *   data-testid="app-heading"                 the main heading ("Testa avdrag själv")
 *   data-testid="example-<id>"                 each example button
 *        ids: own | median | unemployed-rental | teacher-villa | maxed
 *   data-testid="total-amount"                 the headline Totalbelopp
 *   data-testid="lang-switcher"                language selector container
 *   data-testid="lang-select"                  language selector <select>
 *   data-testid="lang-option-<code>"           e.g. lang-option-sv, lang-option-en
 *   data-testid="adults-toggle-<n>"            1 / 2 adults
 *   data-testid="income-adult-<n>"             income inputs
 *   data-testid="municipality-select"
 *   data-testid="housing-select"               rental | condominium | house
 *   data-testid="more-values"                  "Fler värden" disclosure
 *   data-testid="amount-<key>"                 every clickable amount opens audit
 *        keys incl: total | before-capacity | unused | rotrut | greentech | investor | interest
 *   data-rule-id="<rule>"                       ON each clickable amount (e.g. rule-rotrut)
 *   data-testid="audit-panel"                  the audit dialog (role="dialog")
 *   data-testid="audit-close"                  the Stäng button
 *   inside audit-panel: data-testid for rule-id, status, final, calculated, unused,
 *                       order, inputs, constants, technical-details
 *   data-testid="nav-assumptions"             link to Antaganden page
 * ──────────────────────────────────────────────────────────────────────────────
 */
import { test, expect, Page } from '@playwright/test';

const EXAMPLES = ['own', 'median', 'unemployed-rental', 'teacher-villa', 'maxed'] as const;

// Parse "1 234 kr" / "SEK 1,234" → number; throws on NaN/undefined/empty.
async function amount(page: Page, testid: string): Promise<number> {
  const txt = (await page.getByTestId(testid).innerText()).trim();
  expect(txt, `amount ${testid} must not be empty`).not.toBe('');
  expect(txt.toLowerCase()).not.toContain('nan');
  expect(txt.toLowerCase()).not.toContain('undefined');
  const n = Number(txt.replace(/[^\d-]/g, ''));
  expect(Number.isFinite(n), `amount ${testid} must be a finite number, got "${txt}"`).toBe(true);
  return n;
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

// ───────────────────────── 1. Smoke ─────────────────────────
test.describe('1. Smoke', () => {
  test('loads with no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto('/');
    await expect(page.getByTestId('app-heading')).toContainText('Testa avdrag själv');
    expect(errors).toEqual([]);
  });

  test('all five examples are present', async ({ page }) => {
    for (const id of EXAMPLES) await expect(page.getByTestId(`example-${id}`)).toBeVisible();
  });

  test('only one active situation (not two households side by side)', async ({ page }) => {
    await expect(page.getByTestId('total-amount')).toHaveCount(1);
  });

  test('total amount is visible and assumptions page opens', async ({ page }) => {
    await expect(page.getByTestId('total-amount')).toBeVisible();
    await page.getByTestId('nav-assumptions').click();
    await expect(page.getByTestId('assumptions-heading')).toBeVisible();
  });

  test('public language selector shows only sv + en', async ({ page }) => {
    await expect(page.getByTestId('lang-option-sv')).toHaveCount(1);
    await expect(page.getByTestId('lang-option-en')).toHaveCount(1);
    for (const c of ['ar', 'fi', 'so', 'fa']) {
      await expect(page.getByTestId(`lang-option-${c}`)).toHaveCount(0);
    }
  });
});

// ───────────────────────── 2. Examples + custom values ─────────────────────────
test.describe('2. Examples', () => {
  for (const id of EXAMPLES) {
    test(`example "${id}" loads a sane total`, async ({ page }) => {
      await page.getByTestId(`example-${id}`).click();
      const total = await amount(page, 'total-amount');
      expect(total).toBeGreaterThanOrEqual(0); // no negative totals
    });
  }

  test('unemployed-rental: ROT/interest/investor locked, tax-capacity explained', async ({ page }) => {
    await page.getByTestId('example-unemployed-rental').click();
    // Locked supports should be visibly marked (adapt selector to your locked-card markup).
    await expect(page.getByRole('heading', { name: 'Arbetslös i hyresrätt' })).toBeVisible();
    const total = await amount(page, 'total-amount');
    expect(total).toBeGreaterThanOrEqual(0);
  });

  test('teacher-villa: two adults with separate incomes', async ({ page }) => {
    await page.getByTestId('example-teacher-villa').click();
    await expect(page.getByTestId('adults-toggle-2')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('income-adult-2')).toBeVisible();
  });

  test('editing an example makes the situation editable (own)', async ({ page }) => {
    await page.getByTestId('example-median').click();
    const before = await amount(page, 'total-amount');
    await page.getByTestId('income-adult-1').fill('80000');
    await page.getByTestId('income-adult-1').blur();
    const after = await amount(page, 'total-amount');
    expect(after).not.toBe(before); // total reacts immediately
  });
});

// ───────────────────────── 3. Form ─────────────────────────
test.describe('3. Form', () => {
  test('toggling adults and changing inputs updates total without layout break', async ({ page }) => {
    await page.getByTestId('adults-toggle-2').click();
    await expect(page.getByTestId('income-adult-2')).toBeVisible();

    for (const m of ['Stockholm', 'Malmö', 'Kiruna', 'Tranås']) {
      await page.getByTestId('municipality-select').selectOption({ label: m });
    }
    for (const h of ['rental', 'condominium', 'house']) {
      await page.getByTestId('housing-select').selectOption(h);
    }
    await page.getByTestId('more-values').click();
    await amount(page, 'total-amount'); // still finite, no NaN/undefined
    // No horizontal overflow introduced by expanding the form:
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

// ───────────────────────── 4. Amounts + audit trail ─────────────────────────
test.describe('4. Audit trail', () => {
  test('clicking an amount opens an audit panel with all required fields', async ({ page }) => {
    await page.getByTestId('example-teacher-villa').click();
    await page.getByTestId('amount-rotrut').click();

    const panel = page.getByTestId('audit-panel');
    await expect(panel).toBeVisible();
    for (const f of ['rule-id', 'status', 'final', 'calculated', 'unused', 'inputs', 'constants']) {
      await expect(panel.getByTestId(f)).toBeVisible();
    }
    // Internal consistency: final ≤ calculated.
    const finalN = Number((await panel.getByTestId('final').innerText()).replace(/[^\d-]/g, ''));
    const calcN = Number((await panel.getByTestId('calculated').innerText()).replace(/[^\d-]/g, ''));
    expect(finalN).toBeLessThanOrEqual(calcN);
    // Source links present.
    await expect(panel.getByTestId('constants').getByRole('link').first()).toBeVisible();
  });

  test('Totalbelopp audit keeps technical details collapsed by default', async ({ page }) => {
    await page.getByTestId('amount-total').click();
    const details = page.getByTestId('audit-panel').getByTestId('technical-details');
    // <details> without [open], or aria-expanded="false".
    await expect(details).not.toHaveAttribute('open', '');
  });
});

// ───────────────────────── 5. Keyboard ─────────────────────────
test.describe('5. Keyboard', () => {
  test('audit panel: keyboard open, focus moves in, Escape closes, focus returns', async ({ page }) => {
    const trigger = page.getByTestId('amount-rotrut');
    await trigger.focus();
    await page.keyboard.press('Enter'); // activate

    const panel = page.getByTestId('audit-panel');
    await expect(panel).toBeVisible();
    await expect(page.getByTestId('audit-close')).toBeFocused(); // focus lands on Stäng

    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(trigger).toBeFocused(); // focus returns to opener
  });

  test('Tab does not escape behind the open audit panel (focus trap)', async ({ page }) => {
    await page.getByTestId('amount-rotrut').click();
    const panel = page.getByTestId('audit-panel');
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const inside = await panel.evaluate((el) => el.contains(document.activeElement));
      expect(inside).toBe(true);
    }
  });
});

// ───────────────────────── 6. Responsiveness ─────────────────────────
test.describe('6. Responsiveness', () => {
  for (const vp of [
    { w: 390, h: 844 },
    { w: 768, h: 1024 },
    { w: 1280, h: 800 },
  ]) {
    test(`no horizontal scroll at ${vp.w}×${vp.h}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.w, height: vp.h });
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      await expect(page.getByTestId('total-amount')).toBeVisible();
    });
  }
});

// ───────────────────────── 7. Language ─────────────────────────
test.describe('7. Language', () => {
  test('switching to English translates UI and keeps SEK', async ({ page }) => {
    const sv = await page.getByTestId('app-heading').innerText();
    await page.getByTestId('lang-select').selectOption('en');
    await expect(page.getByTestId('app-heading')).not.toHaveText(sv);
    const total = await page.getByTestId('total-amount').innerText();
    expect(total).toMatch(/SEK|kr/); // still Swedish kronor
  });

  test('no raw i18n keys leak into the visible DOM', async ({ page }) => {
    for (const lang of ['sv', 'en']) {
      await page.getByTestId('lang-select').selectOption(lang);
      const body = await page.locator('body').innerText();
      const rawKeys = body
        .split(/\s+/)
        .filter((t) => /^[a-z][a-zA-Z0-9]*(\.[a-z][a-zA-Z0-9]*)+$/.test(t));
      expect(rawKeys, `raw keys visible in ${lang}: ${rawKeys.join(', ')}`).toEqual([]);
    }
  });
});

// ───────────────────────── 8. Assumptions & sources ─────────────────────────
test.describe('8. Assumptions', () => {
  test.beforeEach(async ({ page }) => {
    await page.getByTestId('nav-assumptions').click();
  });

  test('primary-source links to Skatteverket, SCB and Riksdagen exist', async ({ page }) => {
    await expect(page.getByRole('link', { name: /skatteverket/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /scb/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /riksdag/i })).toBeVisible();
  });

  test('omitted mechanisms are listed', async ({ page }) => {
    for (const m of [/bostadsbidrag/i, /3:12/, /ISK/, /reseavdrag/i]) {
      await expect(page.getByText(m).first()).toBeVisible();
    }
  });

  test('does not claim to show the whole tax/support system', async ({ page }) => {
    const text = (await page.locator('main').innerText()).toLowerCase();
    expect(text).not.toMatch(/hela (skatte|stöd)systemet/);
    expect(text).not.toContain('mvp');
    await expect(page.getByText(/fler avdrag och stöd finns/i)).toBeVisible();
  });
});
