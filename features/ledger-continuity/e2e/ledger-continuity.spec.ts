import { mkdir } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { copy } from "@/features/ledger-continuity/copy";
import { sampleText } from "@/features/ledger-continuity/fixtures/ledgerContinuity.fixture";

for (const [name, width, height] of [["desktop", 1280, 900], ["mobile", 390, 844]] as const) {
  test(`${name}: correct invalid input, inspect sample offline, and reset`, async ({ page, context }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/tools/ledger-continuity");
    await context.setOffline(true);
    await page.getByLabel(copy.formLabel).fill("{");
    await page.getByRole("button", { name: copy.analyze }).click();
    await expect(page.getByRole("alert")).toContainText("valid JSON");
    await page.getByRole("button", { name: copy.sample }).click();
    await expect(page.getByRole("alert")).toHaveCount(0);
    await page.getByRole("button", { name: copy.analyze }).click();
    await expect(page.getByText(copy.summaryTitle)).toBeVisible();
    await expect(page.getByText(copy.incomplete)).toBeVisible();
    await mkdir("features/ledger-continuity/screenshots", { recursive: true });
    await page.screenshot({ path: `features/ledger-continuity/screenshots/${name}.png`, fullPage: true });
    await page.getByRole("button", { name: copy.reset }).click();
    await expect(page.getByLabel(copy.formLabel)).toHaveValue("");
    await expect(page.getByText(copy.summaryTitle)).toHaveCount(0);
    await page.getByLabel(copy.formLabel).fill(sampleText);
    await page.getByRole("button", { name: copy.analyze }).click();
    await expect(page.getByText(copy.rangesTitle)).toBeVisible();
  });
}
