import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

/** Lists what sticks out sideways, so a failure names the culprit. */
const noOverflow = async (page: Page) => expect(await page.evaluate(() => {
  const width = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth <= width) return [];
  return [...document.querySelectorAll("main *, header *")].filter((e) => !e.closest(".chart-scroll, thead, .strip") && e.getBoundingClientRect().right > width + 0.5).slice(0, 8).map((e) => `${e.tagName}.${e.className}: ${Math.round(e.getBoundingClientRect().right)}`);
})).toEqual([]);
/** Swipes the row until the link shows, then presses it where it is. `link.click()` would first move the page by half a screen. */
const goTo = async (page: Page, name: string) => {
  const at = await page.getByRole("navigation").getByRole("link", { name }).evaluate((a) => {
    a.closest(".strip")!.scrollTo({ left: (a as HTMLElement).offsetLeft - 60, behavior: "instant" });
    const box = a.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  });
  await page.mouse.click(at.x, at.y);
};
/** A finding’s title opens and closes it. */
const openFinding = (finding: Locator) => finding.locator("h4 button").click();
const serve = (page: Page, body: string) => page.route("**/filings.json", (route) => route.fulfill({ body, contentType: "application/json" }));

for (const width of [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920]) {
  test(`fits and is accessible at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tarangini Packaging Private Limited");
    await expect(page.locator("#method")).toBeVisible(); // drawn last
    await noOverflow(page);
    // Every section is one press away, big enough for a finger, and the header stays small.
    const links = page.getByRole("navigation").getByRole("link");
    await expect(links).toHaveText(["Overview", "Financials", "Timeline", "Data quality", "Filings", "Methodology"]);
    expect(await links.evaluateAll((all) => all.filter((a) => a.getBoundingClientRect().height < 44).length)).toBe(0);
    expect(await page.locator("header.top").evaluate((e) => e.getBoundingClientRect().height)).toBeLessThanOrEqual(97);
    if (width >= 720) expect(await page.locator(".tabs").evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
    // No chart is cut off. Firefox rounds fractional widths, which can read as one pixel.
    const cut = await page.locator(".chart-scroll").evaluateAll((all) => all.map((c) => c.scrollWidth - c.clientWidth));
    expect(cut).toHaveLength(2);
    expect(Math.max(...cut)).toBeLessThanOrEqual(1);
    // In the timeline, a date never runs under the filing beside it.
    const touching = await page.locator(".event").evaluateAll((events) => events.filter((event) => {
      const range = document.createRange();
      range.selectNodeContents(event.querySelector(".event-date")!);
      const date = range.getBoundingClientRect(), box = event.querySelector(".event-open")!.getBoundingClientRect();
      return date.left < box.right && box.left < date.right && date.top < box.bottom && box.top < date.bottom;
    }).length);
    expect(touching).toBe(0);
    // No text is smaller than 13px.
    const tiny = await page.evaluate(() => [...document.querySelectorAll("main *, header *")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13).map((e) => e.className));
    expect(tiny).toEqual([]);
    await page.screenshot({ path: `test-results/shots/${test.info().project.name}-${width}-first.png` });
    await page.screenshot({ path: `test-results/shots/${test.info().project.name}-${width}.png`, fullPage: true });
    // Open everything that opens, then check again.
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
    for (const finding of await page.locator(".finding").all().then((all) => all.reverse())) await openFinding(finding);
    if (width < 720) await page.getByRole("button", { name: "Filters" }).click();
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
  for (const text of ["Sample data.", "one year in between needs verification", "8 of 9 years", "FY 2020–21", "2 need verification", "Check the FY 2023–24 revenue unit"]) await expect(overview.getByText(text).first()).toBeInViewport();
  await expect(overview.getByText("₹11.25 crore").first()).toBeInViewport();
  // At 200 words a minute, what an owner reads first takes about a minute.
  const words = async (selector: string) => (await overview.locator(selector).allInnerTexts()).join(" ").split(/\s+/).length;
  expect(await words("h1, .identity, .headline, .latest, .facts, .attention h2, .attention ul")).toBeLessThan(180);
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
  for (const text of ["Latest accounts", "₹11.25 crore", "1,124.6 lakhs", "₹1.02 crore", "102.3 lakhs", "calculated"]) await expect(page.locator(".latest").getByText(text).last()).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".facts")).toBeInViewport();
});

test("journey 2: a CA compares years, units and the revision", async ({ page }) => {
  await page.goto("/");
  const money = page.locator("#financials");
  await money.getByRole("button", { name: /FY 2021–22: ₹4.13 crore/ }).click();
  const panel = money.locator(".financial-grid");
  await expect(panel).toContainText("Revised figures");
  await expect(panel).toContainText("412.9 lakhs");
  await expect(panel).toContainText("₹4,12,90,000");
  await expect(panel).toContainText("Original and revised figures");
  await expect(panel.locator(".revision").getByRole("row", { name: /^Revenue/ })).toHaveText("Revenue₹4.03 crore₹4.13 crore");
  await expect(panel).toContainText("2 years apart, so this is not year-on-year growth");
  await expect(panel.locator(".basis")).toHaveText("Previous available year");
  await money.locator("#year").getByLabel("Financial year").selectOption("2020");
  await expect(panel).toContainText("not counted as zero");
  await money.locator("#year").getByLabel("Financial year").selectOption("2024");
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
  await expect(page.locator("#financials").getByRole("button", { name: /FY 2019–20: ₹1.98 crore/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#year select")).toBeInViewport();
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
  await expect(findings.locator('h4 button[aria-expanded="false"]')).toHaveCount(12); // nothing opens by itself
  for (const finding of await findings.all()) {
    await expect(finding.locator(".effect")).toHaveText(/^(Figures unavailable|Changes the figures used|May affect interpretation|Does not change reported figures|Context only)$/);
    await expect(finding.locator(".finding-head p")).toHaveText(/\.$/);
    await openFinding(finding);
  }
  await expect(findings.locator('h4 button[aria-expanded="true"]')).toHaveCount(12); // all stay open together
  for (const finding of await findings.all()) {
    for (const part of ["Why it matters", "What FileSure did", "Effect on this report"]) await expect(finding.getByText(part, { exact: true })).toBeVisible();
    expect((await finding.innerText()).split(/\s+/).length).toBeLessThanOrEqual(161); // the longest one before the redesign
  }
});

test("observations can be counted, filtered and reset", async ({ page }) => {
  await page.goto("/");
  const quality = page.locator("#quality");
  const filters = quality.getByRole("group", { name: "Show observations" });
  await expect(filters.getByRole("button")).toHaveText(["All observations 12", "Needs verification 2", "Missing information 2", "Handled in this report 3", "Context to consider 5"]);
  await expect(quality.locator(".group > h3")).toHaveText(["Needs verification 2", "Missing information 2", "Handled in this report 3", "Context to consider 5"]);
  await filters.getByRole("button", { name: /Handled/ }).click();
  await expect(quality.locator(".finding h4")).toHaveText(["FY 2021–22 accounts were revised", "S1081 appears twice", "Accounts are stated in 3 different units"]);
  await expect(quality.getByRole("status")).toHaveText("Showing 3 of 12 observations");
  await filters.getByRole("button", { name: /All observations/ }).click();
  await expect(quality.locator(".finding")).toHaveCount(12);
  // A link to a finding works even when a filter hides it.
  await filters.getByRole("button", { name: /Handled/ }).click();
  await page.locator("#overview .facts").getByRole("link", { name: "FY 2020–21" }).click();
  await expect(page.locator("#finding-missing-2020")).toBeInViewport();
  await expect(quality.locator(".finding")).toHaveCount(12);
});

test("an empty category says so without claiming the filings are clean", async ({ page }) => {
  await serve(page, JSON.stringify({ company: "Part Co", filings: [ok] }));
  await page.goto("/");
  await page.locator(".filters").getByRole("button", { name: /Needs verification 0/ }).click();
  await expect(page.locator("#quality .empty")).toContainText("does not prove the filings are complete or correct");
  await page.locator(".filters").getByRole("button", { name: /All observations/ }).click();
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
  await expect(page.locator("#year select")).toBeInViewport();
  await page.locator("#year").getByRole("link", { name: "Check the FY 2023–24 revenue unit" }).click();
  await expect(unit).toBeInViewport();
  await expect(unit.getByText("Why it matters")).toBeVisible();
  const rise = page.locator("#finding-movement-2024");
  await openFinding(rise);
  await expect(rise).toContainText("+12,521.8%");
  await rise.getByRole("link", { name: "Check the FY 2023–24 revenue unit" }).click();
  await expect(unit).toBeInViewport();
});

test("an address that names a finding opens it", async ({ page }) => {
  await page.goto("/#finding-missing-2020");
  const finding = page.locator("#finding-missing-2020");
  await expect(finding.getByText("Why it matters")).toBeVisible();
  await expect(finding).toBeInViewport();
  await expect(page.locator('.finding h4 button[aria-expanded="true"]')).toHaveCount(1);
});

// A screen recording from a phone showed the chosen year’s label covering its neighbours.
for (const width of [320, 360, 430]) test(`every year label is readable whichever year is chosen at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto("/");
  const chart = page.locator("#financials .chart");
  for (const year of ["FY 2016–17", "FY 2021–22", "FY 2024–25"]) {
    await chart.getByRole("button", { name: new RegExp(`^${year}`) }).click();
    const labels = await chart.evaluate((e) => {
      const columns = [...e.querySelectorAll(".column")].map((c) => c.getBoundingClientRect());
      return [...e.querySelectorAll(".chart-years > span")].map((label, i) => {
        const range = document.createRange();
        range.selectNodeContents(label);
        const box = range.getBoundingClientRect(), column = columns[i]!;
        return { out: Math.max(0, column.left - box.left, box.right - column.right), lines: box.height, shown: getComputedStyle(label).visibility };
      });
    });
    expect(labels).toHaveLength(9);
    expect(Math.max(...labels.map((l) => l.out))).toBeLessThanOrEqual(1);
    expect(labels.every((l) => l.shown === "visible")).toBe(true);
  }
});

test("pressing a year with a finger leaves no note covering the chart", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL: baseURL!, hasTouch: true, viewport: { width: 360, height: 800 } });
  const page = await context.newPage();
  await page.goto("/");
  await page.locator("#financials").getByRole("button", { name: /^FY 2021–22/ }).tap();
  await expect(page.locator("#year select")).toHaveValue("2021");
  await expect(page.locator(".tip")).toHaveCount(0);
  await context.close();
});

test("a mouse and a keyboard both get the note, inside the chart", async ({ page }) => {
  await page.goto("/");
  const chart = page.locator("#financials .chart");
  const tip = page.locator(".tip");
  for (const year of ["FY 2016–17", "FY 2020–21", "FY 2024–25"]) {
    await chart.getByRole("button", { name: new RegExp(`^${year}`) }).hover();
    await expect(tip).toContainText(year);
    const inside = await tip.evaluate((t) => { const a = t.getBoundingClientRect(), b = t.closest(".chart-scroll")!.getBoundingClientRect(); return a.left >= b.left - 1 && a.right <= b.right + 1; });
    expect(inside).toBe(true);
  }
  await page.mouse.move(0, 0);
  await chart.getByRole("button", { name: /^FY 2016–17/ }).focus();
  await page.keyboard.press("Tab");
  await expect(tip).toContainText("FY 2017–18");
  await page.keyboard.press("Escape");
  await expect(tip).toHaveCount(0);
});

test("one chart shows all three measures, with the year kept", async ({ page }) => {
  await page.goto("/");
  const money = page.locator("#financials");
  const show = money.getByRole("group", { name: "Show in the chart" });
  await show.getByRole("button", { name: "Profit or loss" }).click();
  await money.getByRole("button", { name: /FY 2019–20: Loss of ₹22.60 lakh/ }).click();
  await show.getByRole("button", { name: "Margin" }).click();
  await expect(money.getByRole("button", { name: /FY 2019–20: −11.4%/ })).toHaveAttribute("aria-pressed", "true");
  await expect(money.getByRole("button", { name: /FY 2020–21: No accounts available/ })).toBeVisible();
  await show.getByRole("button", { name: "Revenue" }).click();
  await expect(money.getByRole("button", { name: /FY 2019–20: ₹1.98 crore/ })).toHaveAttribute("aria-pressed", "true");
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
      const node = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT).nextNode()!;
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
  const row = page.locator("#filings .register tbody tr");
  await expect(row).toHaveCount(1);
  await row.click({ position: { x: 250, y: 30 } }); // anywhere on the row
  const sheet = page.getByRole("dialog");
  await expect(sheet).toContainText("6.38 crores");
  const at = (await sheet.boundingBox())!;
  expect([Math.round(at.x), Math.round(at.width), Math.round(at.y + at.height)]).toEqual([0, 375, 800]); // a sheet from the bottom edge
  await page.mouse.click(180, 20); // outside it
  await expect(sheet).toBeHidden();
  await noOverflow(page);
  await goTo(page, "Financials");
  await page.locator("#year").getByRole("combobox", { name: "Financial year" }).selectOption("2023");
  await expect(page.locator("#year")).toContainText("8.91 lakhs");
  // Finding, explanation, filing, and back to the same place.
  await goTo(page, "Data quality");
  await expect(page.locator("#quality-title")).toBeInViewport();
  const finding = page.locator("#finding-missing-2020");
  await openFinding(finding);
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
  await page.locator("#overview").getByRole("button", { name: "Margin", exact: true }).click();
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
  await expect(page.locator("#coverage dl > div", { hasText: "Unknown filing types" })).toContainText("Not interpreted: Charge modified");
  await page.locator("#filings").getByLabel("Filing type").selectOption("Charge modified");
  await page.locator("#filings").getByRole("button", { name: /Open filing U1/ }).click();
  const row = page.locator("dialog .readings").getByRole("row", { name: /holder/ });
  await expect(row).toContainText("Bank X");
  await expect(row).toContainText("Not interpreted");
});

test("an amount too long to hold is shown as filed and not rounded", async ({ page }) => {
  await serve(page, JSON.stringify({ company: "Big Co", filings: [ok, members] }).replace('"revenue":100', '"revenue":123456789012345678901'));
  await page.goto("/");
  await expect(page.locator(".finding", { hasText: "too long to convert exactly" })).toContainText("123456789012345678901 lakhs");
  await page.locator("#filings").getByRole("button", { name: /Open filing A1/ }).click();
  await expect(page.locator("dialog .readings").getByRole("row", { name: /Revenue/ })).toContainText("Unavailable");
  await page.locator("dialog .original summary").click();
  await expect(page.locator("dialog pre")).toContainText('"revenue": 123456789012345678901,');
});

test("coverage, hypothetical figures and the method are easy to find", async ({ page }) => {
  await page.goto("/");
  const coverage = page.locator("#coverage");
  await coverage.getByRole("heading", { name: "What the file covers" }).click();
  const about = (label: string) => coverage.locator("dl > div").filter({ has: page.locator("dt", { hasText: label }) });
  await expect(about("Accounts")).toContainText("8 of 9 years have revenue and profit. No accounts for FY 2020–21.");
  await expect(about("Annual returns")).toContainText("None for FY 2018–19, FY 2019–20, FY 2020–21, FY 2021–22, FY 2023–24 and FY 2024–25.");
  await expect(about("Unusable")).toContainText("None found");
  const unit = page.locator("#finding-unit-2023");
  await openFinding(unit);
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

test("on a phone the marked section stays visible in the row, and does not flicker on the way", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const nav = page.getByRole("navigation");
  const marked = nav.locator("[aria-current]");
  await expect(marked).toHaveText("Overview");
  // Record every section the marker passes through while the page glides to the one chosen.
  await nav.evaluate((e) => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    new MutationObserver(() => { const now = e.querySelector("[aria-current]")?.textContent; if (now && now !== seen.at(-1)) seen.push(now); }).observe(e, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
  });
  for (const [name, id] of [["Data quality", "quality"], ["Methodology", "method"], ["Financials", "financials"]] as const) {
    await goTo(page, name);
    await expect(page.locator(`#${id}-title`)).toBeInViewport({ ratio: 1 });
    await expect(marked).toHaveText(name);
    await expect.poll(() => marked.evaluate((a) => { const box = a.getBoundingClientRect(); return box.left >= 0 && box.right <= innerWidth; })).toBe(true);
    await page.waitForTimeout(700); // the marker must still be right once everything is still
    await expect(marked).toHaveText(name);
    // The title is not under the header.
    expect(await page.evaluate((t) => document.getElementById(t)!.getBoundingClientRect().top - document.querySelector(".top")!.getBoundingClientRect().bottom, `${id}-title`)).toBeGreaterThan(0);
  }
  expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual(["Data quality", "Methodology", "Financials"]);
});

test("a section chosen before it is drawn is still reached", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => new MutationObserver((_, watch) => {
    const link = document.querySelector<HTMLAnchorElement>('nav a[href="#filings"]');
    if (!link) return;
    watch.disconnect();
    Object.assign(window, { early: !document.getElementById("filings") });
    link.click();
  }).observe(document, { childList: true, subtree: true }));
  await page.goto("/");
  await expect(page.locator("#filings-title")).toBeInViewport();
  expect(await page.evaluate(() => (window as unknown as { early: boolean }).early)).toBe(true);
  await expect(page.getByRole("navigation").locator("[aria-current]")).toHaveText("Filings");
});

test("scrolling by hand marks each section in turn, once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const seen = await page.evaluate(async () => {
    const names: string[] = [];
    for (let y = 0; y <= document.documentElement.scrollHeight; y += 160) {
      scrollTo(0, y);
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 4))));
      const now = document.querySelector("nav [aria-current]")!.textContent!;
      if (now !== names.at(-1)) names.push(now);
    }
    return names;
  });
  expect(seen).toEqual(["Overview", "Financials", "Timeline", "Data quality", "Filings", "Methodology"]);
  // A few pixels back and forth across a boundary must not move the marker.
  const flips = await page.evaluate(async () => {
    const edge = document.getElementById("timeline")!.getBoundingClientRect().top + scrollY - innerHeight * 0.3;
    const marks = new Set<string>();
    scrollTo(0, edge + 30);
    for (let i = 0; i < 12; i++) {
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 4))));
      marks.add(document.querySelector("nav [aria-current]")!.textContent!);
      scrollTo(0, edge + (i % 2 ? 10 : -10));
    }
    return [...marks];
  });
  expect(flips).toEqual(["Timeline"]);
});

test("rows that slide can be swiped, keep their choice in view and never move the page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  for (const [row, last] of [["#timeline .chips", "Directors"], ["#quality .chips", "Context to consider"]] as const) {
    const strip = page.locator(row);
    await expect.poll(() => strip.evaluate((e) => e.scrollWidth > e.clientWidth && e.hasAttribute("data-after"))).toBe(true);
    await strip.getByRole("button", { name: last }).click();
    await expect.poll(() => strip.evaluate((e) => { const a = e.querySelector('[aria-pressed="true"]')!.getBoundingClientRect(); return a.left >= 0 && a.right <= innerWidth && e.hasAttribute("data-before"); })).toBe(true);
  }
  await noOverflow(page);
});

test("the year table on a phone leads to everything about a year", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const table = page.locator(".numbers");
  await expect(table.locator("tbody tr")).toHaveCount(9);
  expect(await table.evaluate((e) => e.getBoundingClientRect().height)).toBeLessThan(560); // it was 2,209px
  await table.getByRole("link", { name: "2021–22" }).click();
  await expect(page.locator("#year select")).toBeInViewport();
  for (const text of ["412.9 lakhs", "Revised figures", "Original and revised figures"]) await expect(page.locator("#year")).toContainText(text);
  await expect(page.locator("#year").getByRole("button", { name: "Open filing S1166" })).toBeVisible();
  await expect(page.locator(".compare")).toContainText("2 years apart");
});

test("phone filters open when wanted and say how many are in use", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const filings = page.locator("#filings");
  await expect(filings.getByLabel("Filing type")).toBeHidden();
  await filings.getByRole("button", { name: "Filters" }).click();
  await filings.getByLabel("Filing type").selectOption("Annual return");
  await expect(filings.getByRole("button", { name: "Filters (1)" })).toHaveAttribute("aria-expanded", "true");
  await expect(filings.locator("tbody tr")).toHaveCount(3);
  for (const row of await filings.locator("tbody tr").all()) expect((await row.boundingBox())!.height).toBeLessThan(80); // it was about 140px
});

test("no word breaks inside a filing row on the smallest phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await expect(page.locator("#filings tbody tr")).toHaveCount(19);
  // Short text fits one line, which is under 30px high. “Share allotment” may wrap between its words.
  const tall = await page.locator("#filings tbody td").evaluateAll((all) => all.filter((cell) => cell.textContent!.length < 14 && !cell.querySelector(".tag")).map((cell) => {
    const range = document.createRange();
    range.selectNodeContents(cell);
    return [cell.textContent, Math.round(range.getBoundingClientRect().height)] as const;
  }).filter(([, height]) => height > 30));
  expect(tall).toEqual([]);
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
  await expect(page.locator("#financials .chart-years .selected")).toHaveText("2022–23");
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
  await expect(page.locator("#quality .finding-kind")).toHaveText(["Possible error", "Dates to check", "Missing", "Missing", "Revised filing", "Duplicate", "Units converted", "Unusual movement", "Unusual movement", "Likely short year", "Unusual movement", "Notable change"]);
});

test("the page carries the FileSure logo, undistorted, and says it is not official", async ({ page }) => {
  await page.goto("/");
  const logo = page.getByRole("banner").getByRole("img", { name: "FileSure" });
  const shape = await logo.evaluate((e: HTMLImageElement) => ({ shown: e.width / e.height, real: e.naturalWidth / e.naturalHeight }));
  expect(Math.abs(shape.shown - 1985 / 293)).toBeLessThan(0.05);
  expect(Math.abs(shape.real - 1985 / 293)).toBeLessThan(0.05);
  await expect(page.getByRole("contentinfo")).toContainText("Not an official FileSure product");
  await expect(page.getByRole("banner").getByText("Sample data")).toBeVisible();
});
