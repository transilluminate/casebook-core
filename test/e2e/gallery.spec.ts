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

test('a dialog told how wide its content is makes room for all of it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole('button', { name: 'Open a wide picture' }).click();
  const body = page.getByRole('dialog', { name: 'A wide picture' }).locator('.dialog__body');
  await expect(body).toBeVisible();
  expect(await body.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
});

test('settings apply at once, and are there next time', async ({ page }) => {
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.getByRole('radio', { name: 'Dark' }).check();
  await page.getByRole('radio', { name: 'Larger' }).check();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize))).toBeCloseTo(20.8);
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

/** How far a row's marker is, as drawn, from whatever is on in it. */
const off = (page: Page, row: string, on: string) =>
  page.locator(row).evaluate((el, chosen) => {
    const s = getComputedStyle(el, '::before');
    const [r, c] = [el, el.querySelector(chosen)!].map((e) => e.getBoundingClientRect()) as [DOMRect, DOMRect];
    const x = r.left + parseFloat(s.left) + (parseFloat(s.translate) || 0);
    return Math.max(Math.abs(c.left - x), Math.abs(c.width - parseFloat(s.width)));
  }, on);
const slower = (page: Page) => page.evaluate(() => document.documentElement.style.setProperty('--duration-slide', '1s'));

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
    await slower(page);
    await expect.poll(() => off(page, row, on)).toBeLessThan(1);
    await choose(page);
    expect(await off(page, row, on)).toBeGreaterThan(5);
    await expect.poll(() => off(page, row, on)).toBeLessThan(1);
  });

  test(`and goes straight to the next ${what} with less motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await choose(page);
    expect(await off(page, row, on)).toBeLessThan(1);
  });
}

test('changing its mind half way, the marker goes on from where it is', async ({ page }) => {
  await slower(page);
  const box = () =>
    page.locator('.gallery__tools').evaluate((el) => {
      const s = getComputedStyle(el, '::before');
      return parseFloat(s.left) + (parseFloat(s.translate) || 0);
    });
  await page.getByRole('button', { name: 'A longer one' }).click();
  await page.waitForTimeout(150);
  const [before, after] = await page.locator('.gallery__tools').evaluate(async (el) => {
    const at = () => {
      const s = getComputedStyle(el, '::before');
      return parseFloat(s.left) + (parseFloat(s.translate) || 0);
    };
    const was = at();
    el.querySelectorAll('button')[0]!.click();
    await new Promise((done) => requestAnimationFrame(done));
    return [was, at()] as const;
  });
  expect(before).toBeGreaterThan(1);
  expect(Math.abs(after - before)).toBeLessThan(40);
  await expect.poll(box).toBeLessThan(1);
});

test('nothing moves while nothing is happening', async ({ page }) => {
  const moving = async () => {
    // Once whatever has just opened has arrived, however slow the machine. What never ends never gets past this.
    await page.waitForTimeout(100);
    await page.waitForFunction(() => !document.getAnimations().some((a) => a.playState === 'running'), null, { timeout: 5000 });
    return page.evaluate(async () => {
      let seen = 0;
      for (const end = performance.now() + 500; performance.now() < end;) {
        seen = Math.max(seen, document.getAnimations().filter((a) => a.playState === 'running').length);
        await new Promise((done) => requestAnimationFrame(done));
      }
      return seen;
    });
  };
  expect(await moving()).toBe(0);
  await page.getByRole('button', { name: 'View' }).click();
  expect(await moving()).toBe(0);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /^Right-click/ }).press('Enter');
  expect(await moving()).toBe(0);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Open settings' }).click();
  expect(await moving()).toBe(0);
});

test('a row with nothing on has no marker', async ({ page }) => {
  await page.getByRole('button', { name: 'Select', exact: true }).click();
  expect(await page.locator('.gallery__tools').evaluate((el) => getComputedStyle(el, '::before').content)).toBe('none');
});

test('what is on keeps its look under the pointer', async ({ page }) => {
  await page.goto('/');
  const tools = page.getByRole('group', { name: 'Tools' });
  const on = tools.locator('[aria-pressed="true"]').first();
  const off = tools.locator('[aria-pressed="false"]').first();
  const colour = (button: typeof on) => button.evaluate((el) => getComputedStyle(el).backgroundColor);
  const [before, offBefore] = [await colour(on), await colour(off)];
  await off.hover();
  await expect.poll(() => colour(off)).not.toBe(offBefore);
  await on.hover();
  await expect.poll(() => colour(off)).toBe(offBefore);
  expect(await colour(on)).toBe(before);
});
