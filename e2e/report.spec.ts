import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Lists what sticks out sideways, so a failure names the culprit. */
const noOverflow = async (page: Page) => expect(await page.evaluate(() => {
  const width = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth <= width) return [];
  return [...document.querySelectorAll("main *, header *")].filter((e) => !e.closest(".chart-scroll, thead") && e.getBoundingClientRect().right > width + 0.5).slice(0, 8).map((e) => `${e.tagName}.${e.className}: ${Math.round(e.getBoundingClientRect().right)}`);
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
    await noOverflow(page);
    await page.screenshot({ path: `test-results/shots/${test.info().project.name}-${width}-first.png` });
    await page.screenshot({ path: `test-results/shots/${test.info().project.name}-${width}.png`, fullPage: true });
    // Open everything that opens, then check again.
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
    await page.getByRole("button", { name: "Show details of S1171" }).click();
    await expect(page.locator("#timeline .record").first()).toBeVisible();
    await noOverflow(page);
    await page.evaluate(() => scrollTo(0, 0)); // so the sticky header covers nothing below it
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target).join(", ")}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("journey 1: a business owner gets the picture from the overview", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const overview = page.locator("#overview");
  for (const text of ["Sample data.", "one year in between needs review", "8 of 9", "FY 2020–21"]) await expect(overview.getByText(text).first()).toBeInViewport();
  await expect(overview.getByText("₹11.25 crore").first()).toBeInViewport();
  const words = (await overview.locator(".story").innerText()).split(/\s+/).length;
  expect(words).toBeLessThan(200); // about a minute of reading
  await overview.getByRole("link", { name: "Check the unit on the FY 2023–24 accounts" }).click();
  await expect(page.locator("#finding-0")).toHaveAttribute("open", "");
  await expect(page.locator("#finding-0")).toBeInViewport();
});

test("journey 2: a CA compares years, units and the revision", async ({ page }) => {
  await page.goto("/");
  const money = page.locator("#financials");
  await money.getByRole("button", { name: /FY 2021–22: ₹4.13 crore/ }).click();
  const panel = money.getByRole("group");
  await expect(panel).toContainText("Revised figures");
  await expect(panel).toContainText("412.9 lakhs");
  await expect(panel).toContainText("₹4,12,90,000");
  await expect(panel).toContainText("first filing reported revenue of ₹4.03 crore");
  await expect(panel).toContainText("2 years apart, so this is not year-on-year growth");
  await expect(panel.locator(".basis")).toHaveText("Previous available year");
  await panel.getByLabel("Financial year").selectOption("2020");
  await expect(panel).toContainText("not counted as zero");
  await panel.getByLabel("Financial year").selectOption("2024");
  await expect(panel).toContainText("+12,521.8%");
  await expect(panel).toContainText("was only ₹8.91 lakh");
  await expect(panel.locator(".basis")).toContainText("Year on year");
  await expect(panel.locator(".basis")).toContainText("Uses FY 2023–24, flagged for review");
  await panel.getByLabel("Compare with").selectOption("2022");
  await expect(panel).toContainText("+76.3%");
  await expect(panel.locator(".basis")).toHaveText("Earlier year, not year on year");
  await expect(money.getByRole("row", { name: /FY 2022–23 638\.00/ })).toContainText("6.38 crores");
  await expect(money.getByRole("row", { name: /FY 2020–21/ })).toContainText("No accounts filing available");
  await expect(money.getByRole("row", { name: /FY 2021–22/ })).toContainText("from FY 2019–20, the previous available year");
  await expect(money.getByRole("row", { name: /FY 2024–25/ })).toContainText("uses a year to review");
});

test("a year chosen in the overview chart opens in Financials", async ({ page }) => {
  await page.goto("/");
  await page.locator("#overview").getByRole("button", { name: /FY 2019–20/ }).click();
  await expect(page.locator("#year-title")).toHaveText("FY 2019–20");
  await expect(page.locator("#financials").getByRole("button", { name: /FY 2019–20: Loss of ₹22.60 lakh/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#financials-title")).toBeInViewport();
});

test("journey 3: a lawyer checks directors and the loan dates", async ({ page }) => {
  await page.goto("/");
  const timeline = page.locator("#timeline");
  await timeline.getByRole("button", { name: /Directors/ }).click();
  await expect(timeline.locator(".event")).toHaveCount(2);
  await timeline.getByRole("button", { name: /Loans/ }).click();
  await expect(timeline.locator(".event")).toHaveCount(2);
  const repaid = timeline.locator("summary", { hasText: "Loan repayment filed" });
  await expect(repaid).toContainText("Needs review");
  await repaid.click();
  await expect(timeline.locator(".record")).toContainText("₹1,20,00,000");
  await expect(timeline.locator(".record")).toContainText("30 June 2019");
  await expect(timeline.locator(".record")).toContainText("Cannot be matched to another filing");
  await timeline.getByRole("button", { name: "All" }).click();
  await expect(timeline.locator(".event")).toHaveCount(18);
  await expect(timeline).not.toContainText("No accounts for");
  await expect(timeline).not.toContainText("31 December");
});

test("journey 4: every observation explains itself", async ({ page }) => {
  await page.goto("/");
  const findings = page.locator(".finding");
  await expect(findings).toHaveCount(12);
  for (const finding of await findings.all()) {
    if ((await finding.getAttribute("open")) === null) await finding.locator("summary").click();
    for (const part of ["What was found", "Why it matters", "How it was handled", "Does it change the figures?", "What not to assume"]) await expect(finding.getByText(part)).toBeVisible();
  }
  for (const label of ["Review recommended", "Data unavailable", "Unusual movement", "Duplicate detected", "Revised filing", "Information"]) await expect(page.locator(".finding .badge", { hasText: label }).first()).toBeVisible();
});

test("year labels sit under their own columns on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await expect(page.locator(".chart").first()).toBeVisible();
  const drift = await page.evaluate(() => [...document.querySelectorAll(".chart")].flatMap((chart) => {
    const columns = [...chart.querySelectorAll(".column")];
    return [...chart.querySelectorAll(".chart-years > span")].flatMap((label, i) => {
      if (getComputedStyle(label).visibility === "hidden") return [];
      const a = label.getBoundingClientRect(), b = columns[i]!.getBoundingClientRect();
      return Math.abs((a.left + a.right - b.left - b.right) / 2);
    });
  }));
  expect(drift.length).toBeGreaterThanOrEqual(20);
  expect(Math.max(...drift)).toBeLessThan(6);
});

for (const width of [320, 375, 1024]) test(`amounts in the year panel stay on one line at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto("/");
  const cells = page.locator(".year-panel .readings tbody :is(th, td)");
  await expect(cells).toHaveCount(9);
  const split = await cells.evaluateAll((all) => all.flatMap((cell) => {
    const range = document.createRange();
    range.selectNodeContents(cell.firstChild!);
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1 ? [cell.textContent] : [];
  }));
  expect(split).toEqual([]);
  await noOverflow(page);
});

test("journey 5: the main tasks work on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await page.getByRole("navigation").getByRole("link", { name: "Filings" }).click();
  await expect(page.getByRole("heading", { name: "Filings", exact: true })).toBeInViewport();
  await page.getByLabel("Search").fill("S1204");
  await page.getByRole("button", { name: "Show details of S1204" }).click();
  await expect(page.locator("#filings .record")).toContainText("6.38 crores");
  await noOverflow(page);
  await page.getByRole("navigation").getByRole("link", { name: "Financials" }).click();
  await page.locator("#financials").getByRole("combobox", { name: "Financial year" }).selectOption("2023");
  await expect(page.locator("#financials").getByRole("group")).toContainText("8.91 lakhs");
});

test("filings can be searched, filtered, sorted and reset", async ({ page }) => {
  await page.goto("/");
  const filings = page.locator("#filings");
  const ids = filings.locator("tbody th");
  await expect(ids.first()).toHaveText("S1266");
  await filings.getByLabel("Sort by filing date").selectOption("oldest");
  await expect(ids.first()).toHaveText("S1001");
  await filings.getByLabel("Search").fill("sample bank");
  await expect(filings.getByRole("status")).toHaveText("2 of 19 filings match");
  await expect(ids).toHaveText(["S1190", "S1102"]);
  await filings.getByLabel("Search").fill("");
  await filings.getByLabel("Filing type").selectOption("Accounts");
  await filings.getByLabel("Financial year").selectOption("2018");
  await expect(ids).toHaveText(["S1081", "S1081"]);
  await filings.getByLabel("Search").fill("nothing like this");
  await expect(filings.getByText("No filing matches")).toBeVisible();
  await filings.getByRole("button", { name: "Clear filters" }).click();
  await expect(filings.getByRole("status")).toHaveText("19 filings");
  await expect(ids.first()).toHaveText("S1001");
});

test("evidence can be opened, followed and closed with the keyboard alone", async ({ page }) => {
  await page.goto("/");
  const flag = page.locator("#overview .latest").getByRole("button", { name: "Open filing S1266" });
  await flag.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("₹11,24,60,000");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(flag).toBeFocused();
  const revised = page.locator(".numbers").getByRole("button", { name: "Open filing S1171" });
  await revised.focus();
  await page.keyboard.press("Enter");
  await dialog.getByRole("button", { name: "Open filing S1166" }).focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toContainText("Replaced by S1171");
});

test("a repeated filing shows both source records", async ({ page }) => {
  await page.goto("/");
  await page.locator(".numbers").getByRole("button", { name: "Open filing S1081" }).click();
  await expect(page.getByRole("dialog")).toContainText("29/10/2019");
  await expect(page.getByRole("dialog")).toContainText("2 records in the file share this ID");
});

test("terms explain themselves and the navigation follows the page", async ({ page }) => {
  await page.goto("/");
  await page.locator("#overview").getByRole("button", { name: "Profit margin", exact: true }).click();
  const note = page.locator(".term-note:popover-open");
  await expect(note).toContainText("₹9 of profit from every ₹100");
  await page.keyboard.press("Escape");
  await expect(note).toHaveCount(0);
  const link = page.getByRole("navigation").getByRole("link", { name: "Data quality" });
  await link.click();
  await expect(link).toHaveAttribute("aria-current", "true");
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
  await expect(page.locator("#financials")).toContainText("no figures to show");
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
  await expect(page.getByRole("button", { name: "Show 60 more events" })).toBeVisible();
  await noOverflow(page);
  await page.screenshot({ path: `test-results/shots/${test.info().project.name}-long.png` });
});

const odd = { id: "U1", form: "Charge modified", filed: "2020-03-01", financial_year: "2018-19", holder: "Bank X" };
const ok = { id: "A1", form: "Accounts", filed: "2019-10-30", financial_year: "2018-19", unit: "lakhs", revenue: 100, profit: 10 };
const members = { id: "R1", form: "Annual return", filed: "2019-11-30", financial_year: "2018-19", shareholders: 3 };
const states = [
  { name: "no records supplied", filings: [], state: "no_records", title: "No records supplied", also: "not a clean result" },
  { name: "records supplied but unusable", filings: [null, { form: "Accounts" }], state: "unusable", title: "Records supplied, but none could be used", also: "2 records" },
  { name: "no accounts available", filings: [members], state: "no_accounts", title: "No accounts available", also: "Revenue, profit and growth could not be" },
  { name: "partial data", filings: [ok], state: "partial", title: "Partly assessed", also: "No annual returns were supplied" },
  { name: "assessed with no observations", filings: [ok, members], state: "clear", title: "Assessed, with no observations", also: "does not prove the filings are correct" },
];
for (const { name, filings, state, title, also } of states) {
  test(`data quality state: ${name}`, async ({ page }) => {
    await serve(page, JSON.stringify({ company: "State Co", filings }));
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/");
    const quality = page.locator("#quality");
    await expect(quality.locator(".assessment")).toHaveAttribute("data-state", state);
    await expect(quality.getByRole("heading", { name: title })).toBeVisible();
    await expect(quality).toContainText(also);
    await expect(page.getByText("No problems or unusual movements")).toHaveCount(0);
    await expect(page.locator("#overview .facts")).toContainText(state === "no_records" ? "Not assessed" : "Observations");
    await noOverflow(page);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target).join(", ")}`)).toEqual([]);
  });
}

test("an unknown filing type is shown as filed, flagged and searchable", async ({ page }) => {
  await serve(page, JSON.stringify({ company: "Odd Co", filings: [ok, members, odd] }));
  await page.goto("/");
  const finding = page.locator(".finding", { hasText: "“Charge modified” is not recognised" });
  await expect(finding).toContainText("cannot interpret");
  await expect(finding).toContainText("Does it change the figures?");
  await expect(finding).toContainText("It may.");
  await expect(page.locator("#coverage").getByRole("row", { name: /Unknown filing types/ })).toContainText("Not interpreted: Charge modified");
  await page.locator("#filings").getByLabel("Filing type").selectOption("Charge modified");
  await page.getByRole("button", { name: /Show details of U1/ }).click();
  const row = page.locator("#filings .readings").getByRole("row", { name: /holder/ });
  await expect(row).toContainText("Bank X");
  await expect(row).toContainText("Not interpreted");
});

test("an amount too long to hold is shown as filed and not rounded", async ({ page }) => {
  await serve(page, JSON.stringify({ company: "Big Co", filings: [ok, members] }).replace('"revenue":100', '"revenue":123456789012345678901'));
  await page.goto("/");
  await expect(page.locator(".finding", { hasText: "too long to convert exactly" })).toContainText("123456789012345678901 lakhs");
  await page.getByRole("button", { name: /Show details of A1/ }).click();
  await expect(page.locator("#filings .readings").getByRole("row", { name: /Revenue/ })).toContainText("Unavailable");
  await page.locator("#filings .original summary").click();
  await expect(page.locator("#filings pre")).toContainText('"revenue": 123456789012345678901,');
});

test("coverage, hypothetical figures and the method are easy to find", async ({ page }) => {
  await page.goto("/");
  const coverage = page.locator("#coverage");
  await expect(coverage.getByRole("row", { name: /^Accounts/ })).toContainText("8 of 9 years have revenue and profit. No accounts for FY 2020–21.");
  await expect(coverage.getByRole("row", { name: /^Annual returns/ })).toContainText("None for FY 2018–19, FY 2019–20, FY 2020–21, FY 2021–22, FY 2023–24 and FY 2024–25.");
  await expect(coverage.getByRole("row", { name: /^Unusable/ })).toContainText("None found");
  const unit = page.locator("#finding-0");
  await expect(unit).toContainText("Hypothetical only");
  await expect(unit.locator(".hypothetical")).toContainText("This is not a corrected figure");
  await page.locator("#quality").getByRole("link", { name: "how the figures were prepared" }).click();
  await expect(page.locator("#method-title")).toBeInViewport();
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.getByRole("navigation").getByRole("link", { name: "Method" }).click();
    await expect(page.locator("#method-title")).toBeInViewport();
  }
});

test("headline figures and findings lead to their filings", async ({ page }) => {
  await page.goto("/");
  const latest = page.locator(".latest");
  await expect(latest).toContainText("filed as 1,124.6 lakhs");
  await expect(latest).toContainText("calculated");
  await expect(latest.getByRole("button", { name: "Open filing S1266" })).toBeVisible();
  await expect(latest.getByRole("button", { name: "Open filing S1204" })).toBeVisible();
  await expect(latest.getByRole("button", { name: /FY 2022–23.*Source S1204/ })).toBeVisible();
  for (const statement of await page.locator(".story > div").all()) await expect(statement.locator(".flag").first()).toBeVisible();
  for (const finding of await page.locator(".finding").all()) expect(await finding.locator(".flag").count()).toBeGreaterThan(0);
});
