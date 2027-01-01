import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Lists what sticks out sideways, so a failure names the culprit. */
const noOverflow = async (page: Page) => expect(await page.evaluate(() => {
  const width = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth <= width) return [];
  return [...document.querySelectorAll("main *, header *")].filter((e) => !e.closest(".chart-scroll") && e.getBoundingClientRect().right > width + 0.5).slice(0, 8).map((e) => `${e.tagName}.${e.className}: ${Math.round(e.getBoundingClientRect().right)}`);
})).toEqual([]);
const serve = (page: Page, body: string) => page.route("**/filings.json", (route) => route.fulfill({ body, contentType: "application/json" }));

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`fits and is accessible at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tarangini Packaging Private Limited");
    await page.evaluate(() => document.fonts.ready);
    await noOverflow(page);
    const closed = page.locator(".issue:not([open]) summary");
    while (await closed.count()) await closed.first().click();
    await noOverflow(page);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    expect(errors).toEqual([]);
    await page.screenshot({ path: `test-results/shots/${width}.png`, fullPage: true });
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: `test-results/shots/${width}-first.png` });
  });
}

test("the chart, the table and the filing agree", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: /FY 2022–23: ₹6.38 crore/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /FY 2022–23 638\.00/ })).toContainText("6.38 crores");
  await expect(page.getByRole("row", { name: /FY 2020–21/ })).toContainText("No accounts in the file");
  await page.getByRole("button", { name: /FY 2022–23: ₹6.38 crore/ }).click();
  await expect(page.getByRole("dialog")).toContainText("6.38 crores");
});

test("evidence can be opened, followed and closed with the keyboard alone", async ({ page }) => {
  await page.goto("/");
  const flag = page.locator("#timeline").getByRole("button", { name: "Open filing S1171" });
  await flag.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("marked “Revised”");
  await dialog.getByRole("button", { name: "Open filing S1166" }).focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toContainText("Replaced by S1171");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(flag).toBeFocused();
});

test("a repeated filing shows both source records", async ({ page }) => {
  await page.goto("/");
  await page.locator("#timeline").getByRole("button", { name: "Open filing S1081" }).click();
  await expect(page.getByRole("dialog")).toContainText("29/10/2019");
  await expect(page.getByRole("dialog")).toContainText("2 records in the file share this ID");
});

for (const [name, body, message] of [["empty", "", "file is empty"], ["broken", "{", "not valid JSON"], ["wrong shape", "{}", "No list of filings"]] as const) {
  test(`${name} file shows a clear message`, async ({ page }) => {
    await serve(page, body);
    await page.goto("/");
    await expect(page.getByRole("alert")).toContainText(message);
  });
}

test("a failed load can be retried", async ({ page }) => {
  let fail = true;
  await page.route("**/filings.json", (route) => (fail ? route.fulfill({ status: 503 }) : route.continue()));
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("could not be loaded");
  fail = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Tarangini/);
});

test("no accounts: no invented charts", async ({ page }) => {
  await serve(page, JSON.stringify({ company: "Quiet Co", filings: [{ id: "A1", form: "Annual return", filed: "2020-01-01", financial_year: "2018-19", shareholders: 3 }] }));
  await page.goto("/");
  await expect(page.getByText("No yearly figures", { exact: true })).toBeVisible();
  await expect(page.locator(".chart")).toHaveCount(0);
});

test("a very long history and name stay usable on a phone", async ({ page }) => {
  const filings = Array.from({ length: 1200 }, (_, i) => {
    const fy = 1960 + (i % 60);
    return i < 60
      ? { id: `L${i}`, form: "Accounts", filed: `${fy + 1}-10-30`, financial_year: `${fy}-${String((fy + 1) % 100).padStart(2, "0")}`, unit: "crores", revenue: 1e6 + i * 1e5, profit: 5e4 }
      : { id: `L${i}`, form: "Director joined", filed: `${fy}-05-01`, name: `Director ${i}` };
  });
  await serve(page, JSON.stringify({ company: "Extraordinarilylongunbrokencompanynamewithoutspaces Manufacturing and Trading Private Limited", filings }));
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Show all 1,200 events" })).toBeVisible();
  await noOverflow(page);
  await page.screenshot({ path: "test-results/shots/long.png" });
});

test("text does not jump while loading on a slow phone", async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 });
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForTimeout(2000);
  const measured = await page.evaluate(() => new Promise<{ cls: number; lcp: number }>((done) => {
    const result = { cls: 0, lcp: 0 };
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { result.cls += (e as PerformanceEntry & { value: number }).value; })).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { result.lcp = e.startTime; })).observe({ type: "largest-contentful-paint", buffered: true });
    setTimeout(() => done(result), 200);
  }));
  console.log(`Slow phone: layout shift ${measured.cls.toFixed(3)}, largest paint ${Math.round(measured.lcp)} ms`);
  expect(measured.cls).toBeLessThan(0.1);
});
