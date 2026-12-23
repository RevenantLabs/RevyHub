import { expect, test } from "@playwright/test";
import { annotatedSampleJson } from "../fixtures/annotated-sample.fixture";
import { reversedBoundsJson } from "../fixtures/adverse.fixture";

test("corrects invalid input and reviews the annotated sample offline", async ({ page }) => {
  await page.goto("/tools/pool-price-bounds");
  await expect(page.getByRole("heading", { name: "Pool Deposit Price Bounds Review" })).toBeVisible();
  await expect(page.getByText("No review yet")).toBeVisible();

  await page.getByLabel("Deposit and pool snapshot JSON").fill(reversedBoundsJson);
  await page.getByRole("button", { name: "Review price bounds" }).click();
  await expect(page.getByRole("alert")).toContainText("The price bounds are reversed");
  await expect(page.getByText("deposit.minPrice")).toBeVisible();

  await page.getByLabel("Deposit and pool snapshot JSON").fill(annotatedSampleJson);
  await page.getByRole("button", { name: "Review price bounds" }).click();
  await expect(page.getByText("Within the submitted range")).toBeVisible();
  await expect(page.getByText("1/2")).toBeVisible();

  await page.getByRole("tab", { name: "Summary" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Detail" })).toHaveAttribute("aria-selected", "true");

  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByText("No review yet")).toBeVisible();
  await expect(page.getByLabel("Deposit and pool snapshot JSON")).toHaveValue("");
});
