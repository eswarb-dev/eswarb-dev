// Run from interactive-profile after starting its preview server.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const require = createRequire(new URL('../interactive-profile/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const sharp = require('sharp');
const browser = await chromium.launch(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {});
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 840 }, deviceScaleFactor: 3, reducedMotion: 'reduce' });
  await page.goto(process.env.CARD_RENDER_URL || 'http://127.0.0.1:4173/eswarb-dev/?capture=1');
  await page.locator('.profile-card__photo').evaluate(img => img.decode());
  await page.evaluate(() => document.fonts.ready);
  // Allow decoded image tiles to reach the compositor before capturing. There
  // are no active animations in this route; immediate capture can race raster.
  await page.waitForTimeout(300);
  const png = await page.locator('.capture').screenshot({ omitBackground: true, animations: 'disabled' });
  const webp = await sharp(png).webp({ quality: 94, effort: 6 }).toBuffer();
  const destination = fileURLToPath(new URL('../assets/profile/profile-card.webp', import.meta.url));
  await mkdir(fileURLToPath(new URL('../assets/profile/', import.meta.url)), { recursive: true });
  const old = await readFile(destination).catch(() => null);
  if (!old?.equals(webp)) await writeFile(destination, webp);
  console.log(`profile-card.webp: 960x1260, ${webp.length} bytes${old?.equals(webp) ? ' (unchanged)' : ''}`);
} finally { await browser.close(); }
