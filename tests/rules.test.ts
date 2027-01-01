import { describe, expect, test } from "vitest";
import { inr, percent } from "../src/domain/format";
import { parseDate, parseFinancialYear, toMoney } from "../src/domain/normalize";
import { buildReport } from "../src/domain/report";
import { accounts, company, report, ruleIds, year } from "./helpers";

describe("normalizing", () => {
  test.each([["2019-10-29", "2019-10-29"], ["29/10/2019", "2019-10-29"], ["29/02/2020", "2020-02-29"], ["31/02/2020", null], ["10-29-2019", null], ["Oct 2019", null], ["2019-13-01", null]])("date %s", (raw, iso) => expect(parseDate(raw)).toBe(iso));
  test.each([["2018-19", 2018], ["1999-00", 1999], ["2018-20", null], ["2018", null]])("financial year %s", (raw, fy) => expect(parseFinancialYear(raw)).toBe(fy));
  test("rupees, lakhs and crores meet in one unit", () => {
    expect([toMoney(63_800_000, "rupees"), toMoney(638, "lakhs"), toMoney(6.38, "Crore")].map((m) => m!.paise)).toEqual([6.38e9, 6.38e9, 6.38e9]);
    expect(toMoney(0.1 + 0.2, "crores")!.paise).toBe(3e8);
    expect(toMoney(1, "thousands")).toBeNull();
    expect(toMoney(1, "constructor")).toBeNull();
  });
  test("display", () => {
    expect([inr(1.1246e10), inr(8.91e7), inr(-3.1e7), inr(0), inr(7_700_000), inr(5e18)]).toEqual(["₹11.25 crore", "₹8.91 lakh", "−₹3.10 lakh", "₹0", "₹77,000", "₹5,00,00,00,000 crore"]);
    expect([percent(-98.6), percent(12521.77, true)]).toEqual(["−98.6%", "+12,521.8%"]);
  });
});

describe("files that cannot be read", () => {
  test.each([["", "empty"], ["   ", "empty"], ["{", "not valid JSON"], ["[]", "No list"], ["null", "No list"], ['{"company":"A"}', "No list"]])("%j", (source, title) => {
    const result = buildReport(source);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.title).toContain(title);
  });
});

describe("incomplete files", () => {
  test("no filings, no company name", () => {
    const r = report({ filings: [] });
    expect(r).toMatchObject({ company: "Company name unavailable", periods: [], timeline: [] });
    expect(ruleIds(r)).toEqual(["company-name-missing"]);
  });
  test("bad records are reported and good ones kept", () => {
    const r = report(company(null, "text", { form: "Accounts" }, accounts("2020-21", 100)));
    expect(r.filings.map((f) => f.status)).toEqual(["invalid", "invalid", "invalid", "used"]);
    expect(ruleIds(r).filter((id) => id === "record-invalid")).toHaveLength(3);
    expect(year(r, 2020).revenue!.rawAmount).toBe(100);
  });
  test("no accounts at all", () => {
    const r = report(company({ id: "A1", form: "Incorporation", filed: "2020-01-01", directors: ["X"], capital_inr: 1 }));
    expect(r.periods).toEqual([]);
    expect(r.story.statements.at(-1)!.text).toMatch(/no usable accounts/);
  });
  test.each([[null], [undefined], [""], ["100"], ["abc"]])("revenue of %j is unavailable, not zero", (value) => {
    const r = report(company(accounts("2020-21", value)));
    expect(year(r, 2020).revenue).toBeNull();
    expect(year(r, 2020).profit).not.toBeNull();
    expect(ruleIds(r)).toContain("field-unusable");
  });
  test.each([["thousands"], [undefined]])("unit %j is not guessed", (unit) => {
    const r = report(company(accounts("2019-20", 100), accounts("2020-21", 100, 1, { unit })));
    expect(year(r, 2020)).toMatchObject({ revenue: null, revenueChange: null });
    expect(ruleIds(r)).toContain("unit-unsupported");
  });
  test("bad dates and years are flagged, and the filing is kept", () => {
    const r = report(company(accounts("2020-21", 100, 1, { filed: "31/02/2021" }), accounts("2020-22", 5)));
    expect(ruleIds(r)).toEqual(expect.arrayContaining(["date-invalid", "year-invalid"]));
    expect(r.timeline.filter((e) => e.date === null)).toHaveLength(1);
    expect(r.periods).toHaveLength(1);
  });
  test("unknown forms are kept as unclassified", () => {
    const r = report(company({ id: "A1", form: "Charge modified", filed: "2020-01-01" }));
    expect(r.filings[0]!.status).toBe("unclassified");
    expect(r.timeline[0]!.title).toBe("Charge modified");
  });
});

test("20,000 filings are processed quickly", () => {
  const filings = Array.from({ length: 20_000 }, (_, i) => (i < 80 ? accounts(`${1930 + i}-${String((1931 + i) % 100).padStart(2, "0")}`, 100 + i, 5) : { id: `B${i}`, form: i % 2 ? "Loan repaid" : "Loan registered", filed: "2015-06-01", lender: `Bank ${i % 50}`, amount_inr: i }));
  const started = performance.now();
  const r = report(company(...filings));
  expect(r.filings).toHaveLength(20_000);
  expect(performance.now() - started).toBeLessThan(3000);
});

describe("calculations", () => {
  test("zero revenue stays zero and blocks the percentage", () => {
    const r = report(company(accounts("2019-20", 0, 0), accounts("2020-21", 50)));
    expect(year(r, 2019)).toMatchObject({ revenue: { paise: 0 }, marginPct: null });
    expect(year(r, 2020).revenueChange).toMatchObject({ pct: null, pctUnavailable: expect.stringContaining("zero") });
  });
  test("negative revenue keeps its sign and is flagged", () => {
    const r = report(company(accounts("2019-20", -5), accounts("2020-21", 50)));
    expect(year(r, 2019).revenue!.paise).toBe(-5e7);
    expect(year(r, 2020).revenueChange!.pct).toBeNull();
    expect(ruleIds(r)).toContain("negative-revenue");
  });
});

describe("repeats, conflicts and revisions", () => {
  const a = accounts("2020-21", 100);
  test("same ID with different figures: neither is used", () => {
    const r = report(company(a, { ...a, revenue: 200 }));
    expect(year(r, 2020)).toMatchObject({ status: "conflict", revenue: null });
    expect(ruleIds(r)).toContain("conflicting-records");
  });
  test("three identical records count once", () => {
    const r = report(company(a, { ...a }, { ...a }));
    expect(r.filings.map((f) => f.status)).toEqual(["used", "duplicate", "duplicate"]);
  });
  test("same date and amount under different IDs are not duplicates", () => {
    const loan = { form: "Loan registered", filed: "2020-01-01", lender: "B", amount_inr: 5 };
    expect(report(company({ id: "A1", ...loan }, { id: "A2", ...loan })).filings.every((f) => f.status === "used")).toBe(true);
  });
  test("two versions without a revision marker are not chosen between", () => {
    const r = report(company(accounts("2020-21", 100), accounts("2020-21", 110, 1, { filed: "2022-01-01" })));
    expect(year(r, 2020).status).toBe("conflict");
  });
  test("the latest marked revision wins; a marker filed first does not", () => {
    const revised = (filed: string) => accounts("2020-21", 110, 1, { filed, note: "Revised" });
    expect(year(report(company(accounts("2020-21", 100), revised("2022-01-01"))), 2020).revenue!.rawAmount).toBe(110);
    expect(year(report(company(accounts("2020-21", 100), revised("2021-05-01"))), 2020).status).toBe("conflict");
  });
});

describe("checks stay quiet when they should", () => {
  const steady = company(...[100, 120, 140, 160].map((n, i) => accounts(`${2018 + i}-${19 + i}`, n, 10)));
  test("steady growth raises nothing", () => expect(ruleIds(report(steady))).toEqual([]));
  test("a real collapse that no unit explains is not blamed on the unit", () => {
    const r = report(company(accounts("2018-19", 600), accounts("2019-20", 30), accounts("2020-21", 650)));
    expect(ruleIds(r)).toContain("large-revenue-change");
    expect(ruleIds(r)).not.toContain("unit-worth-checking");
  });
  test("a loan repaid after it was registered is fine", () => {
    const r = report(company({ id: "A1", form: "Loan registered", filed: "2020-01-01", lender: "B", amount_inr: 5 }, { id: "A2", form: "Loan repaid", filed: "2021-01-01", lender: "B", amount_inr: 5 }));
    expect(ruleIds(r)).toEqual([]);
  });
  test("margin and early filing", () => {
    const r = report(company(accounts("2020-21", 100, 80, { filed: "2021-01-01" })));
    expect(ruleIds(r).sort()).toEqual(["accounts-before-year-end", "unusual-margin"]);
  });
});
