import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  timeout: 15_000,
  fullyParallel: true,
  workers: 4,
  reporter: [["list"]],
  // Uses the installed Edge. Set PW_CHANNEL=chromium after `npx playwright install chromium`.
  use: { baseURL: "http://localhost:4173", channel: process.env.PW_CHANNEL ?? "msedge" },
  webServer: { command: "npm run preview", url: "http://localhost:4173", reuseExistingServer: !process.env.CI },
});
