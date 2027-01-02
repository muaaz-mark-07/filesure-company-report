import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { buildReport } from "../src/domain/report";

/** What the page must show, typed from the filings and worked out by hand. Revenue and profit in lakh. */
const TABLE: [year: string, revenue: string, profit: string, margin: string, change: string, filed: string, filings: string][] = [
  ["2016–17", "18.40", "−3.10", "−16.8%", "–", "18,40,000 rupees", "S1014"],
  ["2017–18", "96.40", "4.10", "4.3%", "+423.9%", "96.4 lakhs", "S1042"],
  ["2018–19", "214.70", "18.20", "8.5%", "+122.7%", "214.7 lakhs", "S1081"],
  ["2019–20", "198.30", "−22.60", "−11.4%", "−7.6%", "198.3 lakhs", "S1129"],
  ["2021–22", "412.90", "29.80", "7.2%", "+108.2%", "412.9 lakhs", "S1166S1171"],
  ["2022–23", "638.00", "54.00", "8.5%", "+54.5%", "6.38 crores", "S1204"],
  ["2023–24", "8.91", "0.77", "8.6%", "−98.6%", "8.91 lakhs", "S1239"],
  ["2024–25", "1,124.60", "102.30", "9.1%", "about 126 times", "1,124.6 lakhs", "S1266"],
];
/** The same amounts as the chart and year panel write them. */
const SPOKEN: Record<string, [revenue: string, profit: string, rupees: string]> = {
  "2016–17": ["₹18.40 lakh", "Loss of ₹3.10 lakh", "₹18,40,000"], "2017–18": ["₹96.40 lakh", "Profit of ₹4.10 lakh", "₹96,40,000"],
  "2018–19": ["₹2.15 crore", "Profit of ₹18.20 lakh", "₹2,14,70,000"], "2019–20": ["₹1.98 crore", "Loss of ₹22.60 lakh", "₹1,98,30,000"],
  "2021–22": ["₹4.13 crore", "Profit of ₹29.80 lakh", "₹4,12,90,000"], "2022–23": ["₹6.38 crore", "Profit of ₹54 lakh", "₹6,38,00,000"],
  "2023–24": ["₹8.91 lakh", "Profit of ₹77,000", "₹8,91,000"], "2024–25": ["₹11.25 crore", "Profit of ₹1.02 crore", "₹11,24,60,000"],
};

test("the table, all three charts and every year’s details agree with the filings", async ({ page }) => {
  await page.goto("/");
  const money = page.locator("#financials");
  const rows = money.locator(".numbers tbody tr");
  await expect(rows).toHaveCount(9);
  for (const [year, revenue, profit, margin, change, filed, filings] of TABLE) {
    const cells = rows.filter({ has: page.getByRole("link", { name: year }) }).locator("td");
    await expect(cells.nth(0)).toHaveText(revenue);
    await expect(cells.nth(1)).toHaveText(new RegExp(`^${profit.replace(".", "\\.")}(loss)?$`));
    await expect(cells.nth(2)).toHaveText(margin);
    expect((await cells.nth(3).innerText()).startsWith(change)).toBe(true);
    await expect(cells.nth(4)).toHaveText(filed);
    await expect(cells.nth(5)).toHaveText(filings);
  }
  for (const [metric, pick] of [["Revenue", 0], ["Profit or loss", 1], ["Margin", 2]] as const) {
    await money.getByRole("group", { name: "Show in the chart" }).getByRole("button", { name: metric }).click();
    for (const [year, , , margin] of TABLE) await expect(money.locator(".chart").getByRole("button", { name: new RegExp(`^FY ${year}: `) })).toHaveAccessibleName(new RegExp(`^FY ${year}: ${pick === 2 ? margin : SPOKEN[year]![pick]}`));
    await expect(money.locator(".chart").getByRole("button", { name: /^FY 2020–21: No accounts available/ })).toBeVisible();
  }
  for (const [year, , , margin, , filed] of TABLE) {
    await page.locator("#year select").selectOption({ label: `FY ${year}` });
    const readings = page.locator("#year .readings").first();
    await expect(readings.getByRole("row", { name: /^Revenue/ })).toContainText(`${filed}${SPOKEN[year]![2]}${SPOKEN[year]![0]}`);
    await expect(readings.getByRole("row", { name: /^Margin/ })).toContainText(`Not stated${margin}`);
  }
});

test("every filing opens with the values in the file, and every record is accounted for", async ({ page }) => {
  await page.goto("/");
  const source = JSON.parse(readFileSync("public/filings.json", "utf8")) as { filings: { id: string; filed: string }[] };
  const register = page.locator("#filings tbody tr");
  await expect(register).toHaveCount(19);
  for (const [i, record] of source.filings.entries()) {
    await page.locator("#filings").getByRole("button", { name: `Open filing ${record.id}, record ${i + 1}`, exact: true }).click();
    const original = page.getByRole("dialog").locator(".record").filter({ hasText: `Original record, number ${i + 1} in the file` });
    expect(JSON.parse((await original.locator("pre").textContent())!)).toEqual(record);
    await expect(original.getByRole("row", { name: /^Filing date/ })).toContainText(record.filed);
    await page.keyboard.press("Escape");
  }
  const records = page.locator("#records");
  await records.getByRole("heading", { name: "What happened to each record" }).click();
  await expect(records).toContainText("19 records supplied and 19 kept");
  await expect(records.locator("dl .state")).toHaveText(["8 records", "9 records", "1 record", "1 record"]);
});

test("a filing says how its amounts were converted and what marks it as revised", async ({ page }) => {
  await page.goto("/");
  const open = (id: string) => page.locator("#filings").getByRole("button", { name: new RegExp(`^Open filing ${id},`) }).click();
  await open("S1204");
  await expect(page.getByRole("dialog")).toContainText("Converted at 1 crore = ₹1,00,00,000.");
  await page.keyboard.press("Escape");
  await open("S1171");
  await expect(page.getByRole("dialog").getByRole("row", { name: /^Note/ })).toContainText("RevisedMarks a revised filing");
  await expect(page.getByRole("dialog")).toContainText("Related filings: S1166");
});

/** One file with every kind of trouble at once. */
const TROUBLE = `{"company":"Trouble Ltd","cin":"U1","filings":[
  {"id":"A1","form":"Accounts","filed":"2019-10-30","financial_year":"2018-19","unit":"lakhs","revenue":10,"profit":1},
  {"id":"B1","form":"Accounts","filed":"2020-10-30","financial_year":"2019-20","unit":"lakhs","revenue":20,"profit":2},
  {"id":"B1","form":"Accounts","filed":"2020-10-30","financial_year":"2019-20","unit":"lakhs","revenue":21,"profit":2},
  {"id":"B2","form":"Accounts","filed":"2020-11-30","financial_year":"2019-20","unit":"lakhs","revenue":99,"profit":2},
  {"id":"C1","form":"Accounts","filed":"2021-10-30","financial_year":"2020-21","unit":"dozens","revenue":30,"profit":3},
  {"id":"D1","form":"Accounts","filed":"05/11/2022","financial_year":"2021-22","unit":"lakhs","revenue":40,"revenue":41,"profit":4,"auditor":"X"},
  {"form":"Accounts","financial_year":"2022-23","filed":"2023-10-30","unit":"lakhs","revenue":50,"profit":5},
  {"id":"E2","form":"Accounts","financial_year":"2022-23","filed":"2023-11-30","unit":"lakhs","revenue":50,"profit":5},
  {"id":"F1","form":"Director left","filed":"2999-01-01","name":"P"},
  {"id":"F2","form":"Director left","filed":"2999-01-01","name":"P"},
  null
]}`;
const trouble = async (page: Page, width: number) => {
  await page.setViewportSize({ width, height: 900 });
  await page.route("**/filings.json", (route) => route.fulfill({ body: TROUBLE, contentType: "application/json" }));
  await page.goto("/");
  await expect(page.locator("#method")).toBeVisible();
};

test("a damaged file never shows a figure it cannot support", async ({ page }) => {
  await trouble(page, 1280);
  const row = (year: string) => page.locator(".numbers tbody tr").filter({ has: page.getByRole("link", { name: year }) });
  await expect(row("2019–20")).toContainText("3 records disagree, so no figure is used");
  await expect(row("2020–21")).toContainText("The accounts filing has no usable figures");
  await expect(row("2021–22").locator("td").first()).toHaveText("Unavailable");
  await expect(row("2022–23").locator("td").first()).toHaveText("50.00");
  await expect(page.locator("#financials")).not.toContainText("99.00");
  await expect(page.locator("#overview .facts")).toContainText("3 of 5 years");

  await page.locator("#filings").getByRole("button", { name: /^Open filing D1/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("row", { name: /^Revenue/ })).toContainText("40 and 41");
  await expect(dialog.getByRole("row", { name: /^auditor/ })).toContainText("XNot interpreted");
  await page.keyboard.press("Escape");

  await page.locator("#records summary").click();
  await expect(page.locator("#records")).toContainText("11 records supplied and 11 kept");
  await expect(page.locator("#records")).toContainText("a field this report does not read: cin");
  for (const title of ["D1 gives its revenue more than once", "F1 and F2 may be the same filing", "F1 has a filing date in the future", "Record 7 and E2 give the same figures for FY 2022–23", "1 filing date could be read two ways"]) await expect(page.locator("#quality .finding", { hasText: title }).first()).toBeVisible();
});

for (const width of [320, 1440]) test(`a damaged file still fits and is accessible at ${width}px`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trouble(page, width);
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  await page.screenshot({ path: `test-results/shots/trouble-${width}.png`, fullPage: true });
});

test("the report built here is the one the page shows", async ({ page }) => {
  await page.goto("/");
  const built = buildReport(readFileSync("public/filings.json", "utf8"));
  if (!built.ok) throw new Error(built.title);
  await expect(page.locator("#quality .finding h4")).toHaveText(built.report.findings.map((f) => f.issue.title));
  await expect(page.locator("#timeline .event-open")).toHaveText(built.report.timeline.map((e) => e.key.split("#")[0]!));
  for (const s of built.report.story.statements) await expect(page.locator("#overview .story")).toContainText(s.text);
});
