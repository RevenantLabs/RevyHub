/** Run with a local dev server and Playwright Chromium installed. */
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

const browser = await chromium.launch({
  headless: true,
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : {})
});
try {
  for (const [name, viewport] of [['desktop', { width: 1280, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.goto('http://localhost:3000/tools/alias-conflicts', { waitUntil: 'networkidle' });
    await context.setOffline(true);
    await page.getByRole('textbox', { name: 'First address book JSON' }).fill('bad JSON');
    await page.getByRole('button', { name: 'Compare address books' }).click();
    assert.match(await page.locator('#alias-error').innerText(), /export 1.*Correct the JSON syntax/s);
    await page.getByRole('button', { name: 'Load annotated sample' }).click();
    await page.getByRole('button', { name: 'Compare address books' }).click();
    await page.getByText('Findings found').waitFor();
    assert.equal(await page.getByText('Alias conflicts: 1').count(), 1);
    await page.screenshot({ path: `features/alias-conflicts/e2e/${name}.png`, fullPage: true });
    await page.getByRole('link', { name: /Inspect source: Export 1, row 1/ }).click();
    assert.equal(new URL(page.url()).hash, '#alias-source-1-1');
    await page.getByRole('button', { name: 'Reset' }).click();
    assert.equal(await page.getByText('Findings found').count(), 0);
    console.log(`${name}: correction, offline comparison, and reset passed`);
    await context.close();
  }
} finally { await browser.close(); }
