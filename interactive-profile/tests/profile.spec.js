import { test, expect } from '@playwright/test';

test('photograph, assets, keyboard and single interaction owner', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./');
  const card = page.getByRole('button', { name: "Flip Eswar B's developer profile card" });
  await expect(page.locator('.profile-card__photo')).toHaveJSProperty('naturalWidth', 897);
  await expect(card.locator('button, a, [role="button"]')).toHaveCount(0);
  await expect(page.locator('.profile-card')).toHaveAttribute('data-passive', 'true');
  await card.focus();
  await page.keyboard.press('Enter');
  await expect(card).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.flip-card__face--front')).toHaveAttribute('inert', '');
  await page.keyboard.press('Space');
  await expect(card).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.flip-card__face--back')).toHaveAttribute('inert', '');
  const images = await page.locator('img').evaluateAll(imgs => imgs.every(i => i.complete && i.naturalWidth > 0));
  expect(images).toBe(true);
  expect(errors).toEqual([]);
});

test('click and deliberate horizontal drag flip', async ({ page }) => {
  await page.goto('./');
  const card = page.getByRole('button');
  await card.click();
  await expect(card).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(1200);
  await card.focus();
  await page.keyboard.press('Enter');
  await expect(card).toHaveAttribute('aria-pressed', 'false');
  const box = await card.boundingBox();
  await page.mouse.move(box.x + 35, box.y + 180);
  await page.mouse.down();
  await page.mouse.move(box.x + 270, box.y + 180, { steps: 30 });
  await page.waitForTimeout(100);
  await page.mouse.up();
  await expect(card).toHaveAttribute('aria-pressed', 'true');
});

test('reduced motion has no 3D rotation and mobile fits', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  const card = page.getByRole('button');
  await card.click();
  await expect(card).toHaveAttribute('data-fade', 'back');
  await expect(page.locator('.flip-card__rotor')).toHaveCSS('transform', 'none');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.locator('.profile-back').evaluate(el => el.scrollHeight <= el.clientHeight)).toBe(true);
});

test('changing reduced motion on an open page stops 3D motion', async ({ page }) => {
  await page.goto('./');
  const card = page.getByRole('button');
  await card.click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(card).toHaveAttribute('data-fade', 'back');
  await expect(page.locator('.flip-card__rotor')).toHaveCSS('transform', 'none');
  await card.focus();
  await page.keyboard.press('Enter');
  await expect(card).toHaveAttribute('data-fade', 'front');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(card).not.toHaveAttribute('data-fade');
  await card.click();
  await expect(card).toHaveAttribute('aria-pressed', 'true');
});
