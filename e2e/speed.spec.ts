import { expect, test, type Browser } from "@playwright/test";

/** Google rates 2,500 ms as good and over 4,000 ms as poor. This simulates a slow phone on a slow network. */
const LCP_LIMIT_MS = 4000;
const SHIFT_LIMIT = 0.1;
const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]!;

async function load(browser: Browser, baseURL: string) {
  const context = await browser.newContext({ baseURL, viewport: { width: 375, height: 800 } });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForTimeout(2000);
  const measured = await page.evaluate(() => new Promise<{ shift: number; lcp: number }>((done) => {
    const result = { shift: 0, lcp: 0 };
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { result.shift += (e as PerformanceEntry & { value: number }).value; })).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { result.lcp = e.startTime; })).observe({ type: "largest-contentful-paint", buffered: true });
    setTimeout(() => done(result), 200);
  }));
  await context.close();
  return measured;
}

test("loads within limits on a slow phone", async ({ browser, baseURL }) => {
  const runs = [];
  for (let i = 0; i < 3; i++) runs.push(await load(browser, baseURL!));
  console.log(`Slow phone: largest paint ${runs.map((r) => Math.round(r.lcp)).join(", ")} ms. Layout shift ${runs.map((r) => r.shift.toFixed(3)).join(", ")}`);
  expect(Math.min(...runs.map((r) => r.lcp))).toBeGreaterThan(0);
  expect(median(runs.map((r) => r.lcp))).toBeLessThan(LCP_LIMIT_MS);
  expect(Math.max(...runs.map((r) => r.shift))).toBeLessThan(SHIFT_LIMIT);
});
