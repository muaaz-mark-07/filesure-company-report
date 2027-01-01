import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Lists what sticks out sideways, so a failure names the culprit. */
const noOverflow = async (page: Page) => expect(await page.evaluate(() => {
  const width = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth <= width) return [];
  return [...document.querySelectorAll("main *, header *")].filter((e) => !e.closest(".chart-scroll, thead") && e.getBoundingClientRect().right > width + 0.5).slice(0, 8).map((e) => `${e.tagName}.${e.className}: ${Math.round(e.getBoundingClientRect().right)}`);
})).toEqual([]);
/** On a phone the sections sit behind one button. */
const goTo = async (page: Page, name: string) => {
  const nav = page.getByRole("navigation");
  await nav.waitFor(); // isVisible does not wait for the page
  const menu = nav.getByRole("button");
  if (await menu.isVisible()) await menu.click();
  await nav.getByRole("link", { name }).click();
};
const serve = (page: Page, body: string) => page.route("**/filings.json", (route) => route.fulfill({ body, contentType: "application/json" }));

for (const width of [320, 360, 375, 390, 768, 1024, 1280, 1440, 1920]) {
  test(`fits and is accessible at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tarangini Packaging Private Limited");
    await noOverflow(page);
    // The menu fits, and its links are big enough to press.
    const button = page.getByRole("navigation").getByRole("button");
    expect(await button.isVisible()).toBe(width < 720);
    if (width < 720) await button.click();
    await expect(page.getByRole("navigation").getByRole("link")).toHaveCount(6);
    const menu = await page.getByRole("navigation").evaluate((nav) => ({ clipped: nav.scrollWidth - nav.clientWidth, short: [...nav.querySelectorAll<HTMLElement>("a, button")].filter((a) => a.offsetParent && a.getBoundingClientRect().height < 44).length }));
    expect(menu).toEqual({ clipped: 0, short: 0 });
    await page.screenshot({ path: `test-results/shots/${test.info().project.name}-${width}-menu.png` });
    if (width < 720) await page.keyboard.press("Escape");
    // No chart is cut off. Firefox rounds fractional widths, which can read as one pixel.
    const cut = await page.locator(".chart-scroll").evaluateAll((all) => all.map((c) => c.scrollWidth - c.clientWidth));
    expect(cut).toHaveLength(4);
    expect(Math.max(...cut)).toBeLessThanOrEqual(1);
    // In the timeline, a date never runs under the symbol or the link beside it.
    const touching = await page.locator(".event").evaluateAll((events) => events.filter((event) => {
      const range = document.createRange();
      range.selectNodeContents(event.querySelector(".event-date")!);
      const date = range.getBoundingClientRect();
      return [".event-node", ".event-open"].some((part) => {
        const box = event.querySelector(part)!.getBoundingClientRect();
        return date.left < box.right && box.left < date.right && date.top < box.bottom && box.top < date.bottom;
      });
    }).length);
    expect(touching).toBe(0);
    // No text is smaller than 13px.
    const tiny = await page.evaluate(() => [...document.querySelectorAll("main *, header *")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13).map((e) => e.className));
    expect(tiny).toEqual([]);
    await page.screenshot({ path: `test-results/shots/${test.info().project.name}-${width}-first.png` });
    await page.screenshot({ path: `test-results/shots/${test.info().project.name}-${width}.png`, fullPage: true });
    // Open everything that opens, then check again.
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
    for (const view of await page.getByRole("button", { name: "View explanation" }).all().then((all) => all.reverse())) await view.click();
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
  for (const text of ["Sample data.", "one year in between needs verification", "8 of 9", "FY 2020–21", "2 need verification", "Check the FY 2023–24 revenue unit"]) await expect(overview.getByText(text).first()).toBeInViewport();
  await expect(overview.getByText("₹11.25 crore").first()).toBeInViewport();
  // At 200 words a minute, what an owner reads first takes about a minute.
  const words = async (selector: string) => (await overview.locator(selector).allInnerTexts()).join(" ").split(/\s+/).length;
  expect(await words("h1, .identity, .headline, .latest, .facts, .attention h2, .attention ul")).toBeLessThan(200);
  expect(await words(".story, .not-said")).toBeLessThan(150);
  await expect(overview).toContainText("do not say what the business makes or sells");
  await overview.getByRole("link", { name: "Check the FY 2023–24 revenue unit" }).click();
  const finding = page.locator("#finding-unit-2023");
  await expect(finding).toBeInViewport();
  await expect(finding.getByText("Why it matters")).toBeVisible();
});

test("the latest revenue and profit are on a phone’s first screen", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  for (const text of ["Latest accounts", "filed as 1,124.6 lakhs", "filed as 102.3 lakhs"]) await expect(page.locator(".latest").getByText(text)).toBeInViewport({ ratio: 1 });
});

test("journey 2: a CA compares years, units and the revision", async ({ page }) => {
  await page.goto("/");
  const money = page.locator("#financials");
  await money.getByRole("button", { name: /FY 2021–22: ₹4.13 crore/ }).click();
  const panel = money.getByRole("group");
  await expect(panel).toContainText("Revised figures");
  await expect(panel).toContainText("412.9 lakhs");
  await expect(panel).toContainText("₹4,12,90,000");
  await expect(panel).toContainText("Original and revised figures");
  await expect(panel.locator(".revision").getByRole("row", { name: /^Revenue/ })).toHaveText("Revenue₹4.03 crore₹4.13 crore");
  await expect(panel).toContainText("2 years apart, so this is not year-on-year growth");
  await expect(panel.locator(".basis")).toHaveText("Previous available year");
  await panel.getByLabel("Financial year").selectOption("2020");
  await expect(panel).toContainText("not counted as zero");
  await panel.getByLabel("Financial year").selectOption("2024");
  await expect(panel).toContainText("about 126 times the earlier figure");
  await expect(panel).toContainText("was only ₹8.91 lakh");
  await expect(panel.locator(".basis")).toContainText("Year on year");
  await expect(panel.locator(".basis")).toContainText("Uses FY 2023–24, which needs verification");
  await panel.getByLabel("Compare with").selectOption("2022");
  await expect(panel).toContainText("+76.3%");
  await expect(panel.locator(".basis")).toHaveText("Earlier year, not year on year");
  await expect(money.getByRole("row", { name: /FY 2022–23 638\.00/ })).toContainText("6.38 crores");
  await expect(money.getByRole("row", { name: /FY 2020–21/ })).toContainText("No accounts filing available");
  await expect(money.getByRole("row", { name: /FY 2021–22/ })).toContainText("from FY 2019–20, the previous available year");
  await expect(money.getByRole("row", { name: /FY 2024–25/ })).toContainText("uses a year that needs verification");
});

test("a year chosen in the overview chart opens in Financials, and Back returns to the chart", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator("#overview").getByRole("button", { name: /FY 2019–20/ }).click();
  await expect(page.locator("#year-title")).toHaveText("FY 2019–20");
  await expect(page.locator("#financials").getByRole("button", { name: /FY 2019–20: Loss of ₹22.60 lakh/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#year-title")).toBeInViewport();
  await page.goBack();
  await expect(page.locator("#overview").getByRole("button", { name: /FY 2019–20/ })).toBeInViewport();
});

test("journey 3: a lawyer checks directors and the loan dates", async ({ page }) => {
  await page.goto("/");
  const timeline = page.locator("#timeline");
  await timeline.getByRole("button", { name: /Directors/ }).click();
  await expect(timeline.locator(".event")).toHaveCount(2);
  await timeline.getByRole("button", { name: /Loans/ }).click();
  await expect(timeline.locator(".event")).toHaveCount(2);
  const repaid = timeline.locator("summary", { hasText: "Loan repayment filed" });
  await expect(repaid).toContainText("Needs verification");
  await expect(repaid.locator(".event-date")).toHaveText("Filed 30 June 2019");
  await repaid.click();
  await expect(timeline.locator(".record")).toContainText("₹1,20,00,000");
  await expect(timeline.locator(".record")).toContainText("30 June 2019");
  await expect(timeline.locator(".record")).toContainText("Cannot be matched to another filing");
  await timeline.getByRole("button", { name: "All" }).click();
  await expect(timeline.locator(".event")).toHaveCount(18);
  await expect(timeline).not.toContainText("No accounts for");
  await expect(timeline).not.toContainText("31 December");
  await expect(timeline.locator("summary", { hasText: "Revised accounts" })).toContainText("Calculated: Revenue is up 108.2%");
  await expect(timeline.locator("summary", { hasText: "Company incorporated" })).toContainText("First directors: Meera Joshi and Arvind Rao");
});

test("journey 4: every finding is useful closed and explains itself open", async ({ page }) => {
  await page.goto("/");
  const findings = page.locator(".finding");
  await expect(findings).toHaveCount(12);
  await expect(page.getByRole("button", { name: "View explanation" })).toHaveCount(12); // nothing opens by itself
  for (const finding of await findings.all()) {
    await expect(finding.locator(".effect")).toHaveText(/^(Figures unavailable|Changes the figures used|May affect interpretation|Does not change reported figures|Context only)$/);
    await expect(finding.locator(".finding-head p")).toHaveText(/\.$/);
    await finding.getByRole("button", { name: "View explanation" }).click();
  }
  await expect(page.getByRole("button", { name: "Hide explanation" })).toHaveCount(12); // all stay open together
  for (const finding of await findings.all()) {
    for (const part of ["Why it matters", "What FileSure did", "Effect on this report"]) await expect(finding.getByText(part, { exact: true })).toBeVisible();
    expect((await finding.innerText()).split(/\s+/).length).toBeLessThanOrEqual(161); // the longest one before the redesign
  }
});

test("observations can be counted, filtered and reset", async ({ page }) => {
  await page.goto("/");
  const quality = page.locator("#quality");
  const filters = quality.getByRole("group", { name: "Show observations" });
  await expect(filters.getByRole("button")).toHaveText(["12 All observations", "2 Needs verification", "2 Missing information", "3 Handled in this report", "5 Context to consider"]);
  await expect(quality.locator(".group > h3")).toHaveText(["Needs verification 2", "Missing information 2", "Handled in this report 3", "Context to consider 5"]);
  await filters.getByRole("button", { name: /Handled/ }).click();
  await expect(quality.locator(".finding h4")).toHaveText(["FY 2021–22 accounts were revised", "S1081 appears twice", "Accounts are stated in 3 different units"]);
  await expect(quality.getByRole("status")).toHaveText("Showing 3 of 12 observations");
  await quality.getByRole("button", { name: "Show all observations" }).click();
  await expect(quality.locator(".finding")).toHaveCount(12);
  // A link to a finding works even when a filter hides it.
  await filters.getByRole("button", { name: /Handled/ }).click();
  await page.locator("#overview .attention").getByRole("link", { name: "No accounts for FY 2020–21" }).click();
  await expect(page.locator("#finding-missing-2020")).toBeInViewport();
  await expect(quality.locator(".finding")).toHaveCount(12);
});

test("an empty category says so without claiming the filings are clean", async ({ page }) => {
  await serve(page, JSON.stringify({ company: "Part Co", filings: [ok] }));
  await page.goto("/");
  await page.locator(".filters").getByRole("button", { name: /0 Needs verification/ }).click();
  await expect(page.locator("#quality .empty")).toContainText("does not prove the filings are complete or correct");
  await page.getByRole("button", { name: "Show all observations" }).click();
  await expect(page.locator(".finding")).toHaveCount(1);
});

test("a finding leads to its filing and its year, and the year leads back", async ({ page }) => {
  await page.goto("/");
  const unit = page.locator("#finding-unit-2023");
  await unit.getByRole("button", { name: "Open filing S1239" }).click();
  await expect(page.getByRole("dialog")).toContainText("8.91 lakhs");
  await page.getByRole("button", { name: "Close" }).click();
  await expect(unit).toBeInViewport();
  await unit.getByRole("link", { name: /FY 2023–24/ }).click();
  await expect(page.locator("#year-title")).toHaveText("FY 2023–24");
  await expect(page.locator("#year-title")).toBeInViewport();
  await page.locator("#year").getByRole("link", { name: "Check the FY 2023–24 revenue unit" }).click();
  await expect(unit).toBeInViewport();
  await expect(unit.getByRole("button", { name: "Hide explanation" })).toBeVisible();
  const rise = page.locator("#finding-movement-2024");
  await rise.getByRole("button", { name: "View explanation" }).click();
  await expect(rise).toContainText("+12,521.8%");
  await rise.getByRole("link", { name: "Check the FY 2023–24 revenue unit" }).click();
  await expect(unit).toBeInViewport();
});

test("an address that names a finding opens it", async ({ page }) => {
  await page.goto("/#finding-missing-2020");
  const finding = page.locator("#finding-missing-2020");
  await expect(finding.getByText("Why it matters")).toBeVisible();
  await expect(finding).toBeInViewport();
  await expect(page.getByRole("button", { name: "Hide explanation" })).toHaveCount(1);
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
  const cells = page.locator(".year-panel > .readings tbody :is(th, td)");
  await expect(cells).toHaveCount(9);
  const split = await cells.evaluateAll((all) => all.flatMap((cell) => {
    const range = document.createRange();
    range.selectNodeContents(cell.firstChild!);
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1 ? [cell.textContent] : [];
  }));
  expect(split).toEqual([]);
  await noOverflow(page);
});

for (const width of [320, 1024]) test(`a filing’s names and amounts do not break at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto("/");
  for (const id of ["S1190", "S1171"]) {
    await page.locator("#quality").getByRole("button", { name: `Open filing ${id}` }).first().click();
    const broken = await page.locator("dialog .fields tbody :is(th, td)").evaluateAll((cells) => cells.flatMap((cell) => {
      const node = cell.firstChild!;
      return [...node.textContent!.matchAll(/[^\s-]+/g)].flatMap((word) => {
        const range = document.createRange();
        range.setStart(node, word.index); range.setEnd(node, word.index + word[0].length);
        return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1 ? [word[0]] : [];
      });
    }));
    expect(broken).toEqual([]);
    await page.getByRole("button", { name: "Close" }).click();
  }
});

test("journey 5: the main tasks work on a phone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // a script presses faster than the smooth scroll ends
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await goTo(page, "Filings");
  await expect(page.getByRole("heading", { name: "Filings", exact: true })).toBeInViewport();
  await page.getByLabel("Search").fill("S1204");
  await page.getByRole("button", { name: "Show details of S1204" }).click();
  await expect(page.locator("#filings .record")).toContainText("6.38 crores");
  await expect(page.locator("#filings .readings td").last()).toHaveCSS("text-align", "left");
  await noOverflow(page);
  await goTo(page, "Financials");
  await page.locator("#financials").getByRole("combobox", { name: "Financial year" }).selectOption("2023");
  await expect(page.locator("#year")).toContainText("8.91 lakhs");
  // Finding, explanation, filing, and back to the same place.
  await goTo(page, "Data quality");
  await expect(page.locator("#quality-title")).toBeInViewport();
  const finding = page.locator("#finding-missing-2020");
  await finding.getByRole("button", { name: "View explanation" }).click();
  await finding.getByRole("button", { name: "Open filing S1129" }).click();
  const place = await page.evaluate(() => scrollY);
  const box = (await page.getByRole("dialog").boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  expect(box.y + box.height).toBeLessThanOrEqual(800);
  await page.getByRole("button", { name: "Close" }).click();
  await expect(finding.getByText("Why it matters")).toBeInViewport();
  expect(await page.evaluate(() => scrollY)).toBe(place);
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
  const source = page.locator("#overview .latest").getByRole("button", { name: "Open filing S1266" });
  await source.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("₹11,24,60,000");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(source).toBeFocused();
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
  await expect(finding.locator(".effect")).toHaveText("May affect interpretation");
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
  const unit = page.locator("#finding-unit-2023");
  await unit.getByRole("button", { name: "View explanation" }).click();
  await expect(unit).toContainText("Hypothetical only");
  await expect(unit.locator(".hypothetical")).toContainText("This is not a corrected figure");
  await page.locator("#quality").getByRole("link", { name: "How the checks work" }).click();
  await expect(page.locator("#method-title")).toBeInViewport();
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await goTo(page, "Method");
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
  await expect(page.locator("#overview").getByRole("button", { name: /FY 2022–23.*Source S1204/ })).toBeVisible();
  for (const statement of await page.locator(".story > div").all()) await expect(statement.locator(".source").first()).toBeVisible();
  for (const finding of await page.locator(".finding").all()) expect(await finding.locator(".source").count()).toBeGreaterThan(0);
});

test("the phone menu names the section in view, closes with Escape and after a choice", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  const nav = page.getByRole("navigation");
  const button = nav.getByRole("button");
  await expect(button).toContainText("Overview");
  await expect(nav.getByRole("link")).toHaveCount(0);
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(nav.getByRole("link")).toHaveCount(0);
  await expect(button).toBeFocused();
  await goTo(page, "Timeline");
  await expect(page.locator("#timeline-title")).toBeInViewport();
  await expect(nav.getByRole("link")).toHaveCount(0);
  await expect(button).toContainText("Timeline");
});

test("years can be stepped through without losing the keyboard’s place", async ({ page }) => {
  await page.goto("/");
  const panel = page.locator("#year");
  await expect(panel.getByRole("button", { name: "Next year" })).toBeDisabled();
  const back = panel.getByRole("button", { name: "Previous year" });
  await back.focus();
  for (const year of ["FY 2023–24", "FY 2022–23"]) {
    await page.keyboard.press("Enter");
    await expect(page.locator("#year-title")).toHaveText(year);
    await expect(back).toBeFocused();
  }
  await expect(page.locator("#financials .chart-years .selected")).toHaveText(["2022–23", "2022–23", "2022–23"]);
});

test("the filing date heading sorts and says which way", async ({ page }) => {
  await page.goto("/");
  const heading = page.locator("#filings").getByRole("columnheader", { name: "Filed" });
  await expect(heading).toHaveAttribute("aria-sort", "descending");
  await heading.getByRole("button").click();
  await expect(heading).toHaveAttribute("aria-sort", "ascending");
  await expect(page.locator("#filings tbody th").first()).toHaveText("S1001");
  await expect(page.locator("#filings").getByLabel("Sort by filing date")).toHaveValue("oldest");
});

test("each finding says what sort of thing it is", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".finding-kind")).toHaveText(["Possible error", "Dates to check", "Missing", "Missing", "Revised filing", "Duplicate", "Units converted", "Unusual movement", "Unusual movement", "Likely short year", "Unusual movement", "Notable change"]);
});

test("every section has its own colour, and a measure keeps one colour everywhere", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".section-mark")).toHaveCount(5);
  const look = await page.evaluate(() => {
    const colour = (e: Element) => getComputedStyle(e).backgroundColor;
    return {
      heads: [document.querySelector(".cover")!, ...document.querySelectorAll(".section-head")].map(colour),
      revenue: [...new Set([...document.querySelectorAll(".chart.revenue .bar")].map(colour))],
      profit: [...new Set([...document.querySelectorAll(".chart.profit .bar:not(.loss)")].map(colour))],
    };
  });
  expect(new Set(look.heads).size).toBe(6);
  expect(look.revenue).toHaveLength(1);
  expect(look.profit).toHaveLength(1);
  expect(look.revenue).not.toEqual(look.profit);
});
