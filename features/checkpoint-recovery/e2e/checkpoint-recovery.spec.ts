import { test, expect } from "@playwright/test";

test("corrects invalid input, plans offline, and exposes keyboard details at desktop and mobile sizes", async ({ page, context }) => {
  let externalRequests = 0;
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.hostname === "localhost" || url.hostname === "127.0.0.1") return route.continue();
    externalRequests++;
    return route.abort();
  });
  await page.goto("/tools/checkpoint-recovery");
  await page.getByRole("button", { name: "Plan replay" }).click();
  await expect(page.getByRole("alert")).toContainText("Input required");
  await page.getByRole("button", { name: "Load annotated sample" }).click();
  await page.getByRole("button", { name: "Plan replay" }).click();
  await expect(page.getByText("Recovery plan", { exact: true })).toBeVisible();
  await expect(page.getByText("Ready", { exact: true })).toBeVisible();
  await page.getByLabel("Checkpoint JSON").fill("{");
  await expect(page.getByText("Recovery plan", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Plan replay" }).click();
  await expect(page.getByRole("alert")).toContainText("Invalid JSON");
  await page.getByRole("button", { name: "Load annotated sample" }).click();
  await page.getByRole("button", { name: "Plan replay" }).click();
  await expect(page.getByText("Recovery plan", { exact: true })).toBeVisible();
  await page.screenshot({ path: "features/checkpoint-recovery/e2e/desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  const details = page.locator("summary").first();
  await details.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("First pending ledger").first()).toBeVisible();
  await page.screenshot({ path: "features/checkpoint-recovery/e2e/mobile.png", fullPage: true });
  expect(externalRequests).toBe(0);
});
