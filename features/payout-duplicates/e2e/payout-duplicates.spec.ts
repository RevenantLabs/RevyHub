import { expect, test } from "@playwright/test";
import { annotatedSampleJson } from "../fixtures/annotated-sample.fixture";
import { reversedAmountJson } from "../fixtures/adverse.fixture";

test("corrects invalid input and reviews the annotated sample offline", async ({ page }) => {
  await page.goto("/tools/payout-duplicates");
  await expect(page.getByRole("heading", { name: "Bulk Payout Duplicate Review" })).toBeVisible();
  await expect(page.getByText("No review yet")).toBeVisible();

  await page.getByLabel("Earlier and next payout batches JSON").fill(reversedAmountJson);
  await page.getByRole("button", { name: "Review payout duplicates" }).click();
  await expect(page.getByRole("alert")).toContainText("An amount is not valid");
  await expect(page.getByText("earlier.rows[0].amount")).toBeVisible();

  await page.getByLabel("Earlier and next payout batches JSON").fill(annotatedSampleJson);
  await page.getByRole("button", { name: "Review payout duplicates" }).click();
  await expect(page.getByText("Exact matches: 1")).toBeVisible();
  await expect(page.getByText("Reference conflicts: 2")).toBeVisible();

  await page.getByRole("tab", { name: "Summary" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Detail" })).toHaveAttribute("aria-selected", "true");

  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByText("No review yet")).toBeVisible();
  await expect(page.getByLabel("Earlier and next payout batches JSON")).toHaveValue("");
});
