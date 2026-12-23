import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const output = dirname(fileURLToPath(import.meta.url));
const baseURL = process.env.REVYHUB_BASE_URL ?? "http://localhost:3000";
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(baseURL)) throw new Error("Use a local development server URL");
const browser = await chromium.launch({ headless: true });
try {
  for (const [name, viewport] of [
    ["desktop", { width: 1280, height: 900 }],
    ["mobile", { width: 390, height: 844 }]
  ]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      return url.origin === new URL(baseURL).origin ? route.continue() : route.abort();
    });
    await page.goto(baseURL + "/tools/sponsorship-chain");
    await page.getByLabel("Decoded transaction JSON").fill("{");
    await page.getByRole("button", { name: "Validate chain" }).click();
    await page.getByText("JSON could not be parsed").waitFor();
    await page.getByRole("button", { name: "Load annotated sample" }).click();
    await context.setOffline(true);
    await page.getByRole("button", { name: "Validate chain" }).click();
    await page.getByText("All sponsorship begins have matching ends").waitFor();
    await page.getByText("Matched begin and end").click();
    await page.screenshot({ path: join(output, name + ".png"), fullPage: true });
    await page.getByRole("button", { name: "Reset" }).click();
    await page.getByText("No chain checked yet").waitFor();
    await context.close();
  }
} finally {
  await browser.close();
}
