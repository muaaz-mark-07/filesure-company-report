import { defineConfig } from "@playwright/test";

const channel = process.env.PW_CHANNEL ?? "msedge";
const SPEED = /speed\.spec/;

export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  workers: 4,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4173" },
  projects: [
    // The installed Edge. Set PW_CHANNEL=chromium after `npx playwright install chromium`.
    { name: "chromium", testIgnore: SPEED, use: { browserName: "chromium", channel } },
    { name: "firefox", testIgnore: SPEED, use: { browserName: "firefox" } },
    // Safari's engine. Close to Safari, but not Safari itself.
    { name: "webkit", testIgnore: SPEED, use: { browserName: "webkit" } },
    // Run on its own with `npm run test:speed`, so other tests do not compete for the processor.
    { name: "speed", testMatch: SPEED, use: { browserName: "chromium", channel } },
  ],
  webServer: { command: "npm run preview", url: "http://localhost:4173", reuseExistingServer: !process.env.CI },
});
