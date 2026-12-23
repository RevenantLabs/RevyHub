import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: ".",
  testMatch: "ledger-continuity.spec.ts",
  use: { baseURL: "http://localhost:3000", browserName: "chromium", headless: true },
  webServer: { command: "WATCHPACK_POLLING=true npm run dev -- --webpack", url: "http://localhost:3000", reuseExistingServer: true, timeout: 120_000 }
});
