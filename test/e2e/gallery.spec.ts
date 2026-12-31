import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('heading', { level: 1 }).waitFor();
});

for (const colorScheme of ['light', 'dark'] as const)
  test(`passes axe with everything open, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const wrong = async () => (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`);
    expect(await wrong()).toEqual([]);
    await page.getByRole('button', { name: 'View' }).click();
    expect(await wrong()).toEqual([]);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /^Right-click/ }).press('Enter');
    expect(await wrong()).toEqual([]);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Open settings' }).click();
    expect(await wrong()).toEqual([]);
  });

test('a dialog holds the keyboard, and gives it back', async ({ page }) => {
  const opener = page.getByRole('button', { name: 'Open settings' });
  await opener.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Settings' });
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    expect(
      await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest('dialog')),
    ).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('settings apply at once, and are there next time', async ({ page }) => {
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.getByRole('radio', { name: 'Dark' }).check();
  await page.getByRole('radio', { name: 'Larger' }).check();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => getComputedStyle(document.body).fontSize)).toBe('20.8px');
});

test('a menu works from the keyboard, and skips what can’t be done', async ({ page }) => {
  const target = page.getByRole('button', { name: /^Right-click/ });
  await target.press('Enter');
  await expect(page.getByRole('menuitem', { name: 'Duplicate' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown'); // past Paste, which is off
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Duplicate' })).toBeFocused();
  await page.keyboard.press('b');
  await page.keyboard.press('Enter');
  await expect(page.locator('output')).toHaveText('Bring forward');
  await expect(target).toBeFocused();
});

test('a menu near the edge stays in the window', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  const box = (await page.getByRole('button', { name: /^Right-click/ }).boundingBox())!;
  await page.getByRole('button', { name: /^Right-click/ }).click({ button: 'right', position: { x: box.width - 4, y: 90 } });
  const menu = (await page.getByRole('menu').boundingBox())!;
  expect(menu.x).toBeGreaterThanOrEqual(0);
  expect(menu.x + menu.width).toBeLessThanOrEqual(360);
  expect(menu.y + menu.height).toBeLessThanOrEqual(640);
});

test('a pop-up panel closes on Escape and on a click away', async ({ page }) => {
  const button = page.getByRole('button', { name: 'View' });
  await button.click();
  await page.getByRole('checkbox', { name: 'Show the grid' }).check();
  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toBeFocused();
  await button.click();
  await page.getByRole('heading', { level: 1 }).click();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('choosing a segment moves nothing', async ({ page }) => {
  const spots = () =>
    page
      .locator('.segmented')
      .first()
      .locator('label')
      .evaluateAll((all) => all.map((l) => l.getBoundingClientRect().left));
  const before = await spots();
  await page.getByRole('radio', { name: 'Clips' }).check();
  expect(await spots()).toEqual(before);
});

test('nothing runs off a phone, at the largest text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.evaluate(() => document.documentElement.style.setProperty('--text-scale', '1.3'));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

/** Where a row's marker is, against whatever is on in it: left, top, right and bottom, all 0 once it has arrived. */
const off = (page: Page, row: string, on: string) =>
  page.locator(row).evaluate((el, chosen) => {
    const s = getComputedStyle(el, '::before');
    const [r, c] = [el, el.querySelector(chosen)!].map((e) => e.getBoundingClientRect()) as [DOMRect, DOMRect];
    return [
      c.left - r.left - parseFloat(s.left),
      r.right - c.right - parseFloat(s.right),
      r.top + el.clientHeight - c.bottom - parseFloat(s.bottom),
    ]
      .map(Math.abs)
      .reduce((a, b) => Math.max(a, b));
  }, on);

for (const [what, row, on, choose] of [
  [
    'segment',
    '.segmented:has([name=kind])',
    'input:checked + span',
    (p: Page) => p.getByRole('radio', { name: 'Clips' }).check(),
  ],
  ['tool', '.gallery__tools', '[aria-pressed=true]', (p: Page) => p.getByRole('button', { name: 'A longer one' }).click()],
  ['page', '.gallery__pages', '[aria-current]', (p: Page) => p.getByRole('link', { name: 'Find a clip' }).click()],
] as const) {
  test(`what is on slides to the next ${what}`, async ({ page }) => {
    await page.evaluate(() => document.documentElement.style.setProperty('--duration-slide', '1s'));
    await expect.poll(() => off(page, row, on)).toBeLessThan(1);
    await choose(page);
    expect(await off(page, row, on)).toBeGreaterThan(10);
    await expect.poll(() => off(page, row, on)).toBeLessThan(1);
  });

  test(`and goes straight to the next ${what} with less motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await choose(page);
    expect(await off(page, row, on)).toBeLessThan(1);
  });
}

test('a row with nothing on has no marker', async ({ page }) => {
  await page.getByRole('button', { name: 'Select', exact: true }).click();
  expect(await page.locator('.gallery__tools').evaluate((el) => getComputedStyle(el, '::before').content)).toBe('none');
});
