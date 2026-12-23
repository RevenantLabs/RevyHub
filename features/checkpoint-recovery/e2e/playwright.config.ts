import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: ".", testMatch: "checkpoint-recovery.spec.ts",
  use: { baseURL: "http://localhost:3000", browserName: "chromium", headless: true },
  webServer: { command: "npm run start", url: "http://localhost:3000", reuseExistingServer: true, timeout: 120_000 }
});
