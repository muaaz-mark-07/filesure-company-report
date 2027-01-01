import { describe, expect, test } from "vitest";
import { inr, percent } from "../src/domain/format";
import { parseDate, parseFinancialYear, toMoney } from "../src/domain/normalize";
import { buildReport } from "../src/domain/report";
import { RULE_INFO } from "../src/domain/ruleInfo";
import type { Report } from "../src/domain/types";
import { accounts, annualReturn, company, loan, report, ruleIds, year } from "./helpers";

const loanIds = (r: Report) => ruleIds(r).filter((id) => id.startsWith("loan"));
const money = (revenue: string, unit = "rupees") => report(`{"company":"T","filings":[{"id":"P1","form":"Accounts","filed":"2021-10-30","financial_year":"2020-21","unit":"${unit}","revenue":${revenue},"profit":1}]}`);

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
  test("an unknown form is reported, explained and counted", () => {
    const odd = { id: "A1", form: "Charge modified", filed: "2020-01-01", revenue: 5, nested: { a: 1 } };
    const r = report(company(odd, { ...odd, id: "A2" }, { id: "A3", form: "Name change", filed: "2020-02-01" }));
    const found = r.issues.filter((i) => i.ruleId === "unknown-form");
    expect(found.map((i) => i.title)).toEqual(["The filing type “Charge modified” is not recognised", "The filing type “Name change” is not recognised"]);
    expect(found[0]!.what).toMatch(/A1 and A2 .*cannot interpret.*includes revenue or profit fields, which were not used/);
    expect(found[1]!.what).not.toMatch(/revenue/);
    expect(RULE_INFO["unknown-form"]).toMatchObject({ category: "verify", effect: "may_affect" });
    expect(r.filings[0]).toMatchObject({ form: "Charge modified", raw: odd });
    expect(r.coverage.rows.find((c) => c.id === "unknown")).toMatchObject({ records: 3, state: "attention" });
    expect(r.assessment.state).toBe("unusable");
  });
  test("a repeated unknown form stays unclassified and is reported once", () => {
    const odd = { id: "A1", form: "Charge modified", filed: "2020-01-01" };
    const r = report(company(odd, odd));
    expect(r.filings[0]!.statusReason).toMatch(/not a filing type.*Counted once/);
    expect(r.issues.find((i) => i.ruleId === "unknown-form")!.evidence).toEqual(["A1#1"]);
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
  const steady = company(...[100, 120, 140, 160].flatMap((n, i) => [accounts(`${2018 + i}-${19 + i}`, n, 10), annualReturn(`${2018 + i}-${19 + i}`, 3)]));
  test("steady growth with full coverage raises nothing, and says so", () => {
    const r = report(steady);
    expect(ruleIds(r)).toEqual([]);
    expect(r.assessment.state).toBe("clear");
    expect(r.coverage.rows.find((c) => c.id === "returns")).toMatchObject({ state: "complete", summary: "4 of 4 years have a shareholder count.", gaps: [] });
  });
  test("a real collapse that no unit explains is not blamed on the unit", () => {
    const r = report(company(accounts("2018-19", 600), accounts("2019-20", 30), accounts("2020-21", 650)));
    expect(ruleIds(r)).toContain("large-revenue-change");
    expect(ruleIds(r)).not.toContain("unit-worth-checking");
  });
  test("a referenced loan repaid after it was registered is fine", () => {
    const r = report(company(loan("registered", "2020-01-01", { charge_id: "C1" }), loan("repaid", "2021-01-01", { charge_id: "C1" })));
    expect(loanIds(r)).toEqual([]);
  });
  test("margin and early filing", () => {
    const r = report(company(accounts("2020-21", 100, 80, { filed: "2021-01-01" })));
    expect(ruleIds(r).sort()).toEqual(["accounts-before-year-end", "missing-annual-returns", "unusual-margin"]);
  });
});

describe("loan filings", () => {
  test("two loans with the same lender and amount are never paired", () => {
    const r = report(company(loan("registered", "2018-01-01"), loan("repaid", "2019-01-01"), loan("registered", "2020-01-01"), loan("repaid", "2021-01-01")));
    expect(loanIds(r)).toEqual(["loans-unlinked"]);
    expect(r.issues.find((i) => i.ruleId === "loans-unlinked")).toMatchObject({ title: "4 loan filings cannot be matched to another", handling: expect.stringContaining("None was paired by lender or amount") });
    expect(r.coverage.rows.find((c) => c.id === "loans")!.summary).toBe("2 registrations and 2 repayments. No stated loan reference links a repayment to a registration.");
  });
  test("a stated reference links the right ones among many", () => {
    const r = report(company(
      loan("registered", "2018-01-01", { charge_id: "C1" }), loan("registered", "2020-01-01", { charge_id: "C2" }), loan("registered", "2022-01-01", { charge_id: 3 }),
      loan("repaid", "2019-01-01", { charge_id: "C2" }), loan("repaid", "2021-01-01", { charge_id: "C1" }), loan("repaid", "2023-01-01", { charge_id: "3" }),
    ));
    expect(loanIds(r)).toEqual(["loan-filing-order"]);
    const issue = r.issues.find((i) => i.ruleId === "loan-filing-order")!;
    expect(issue.evidence).toEqual([r.filings[3]!.key, r.filings[1]!.key]);
    expect(issue.what).toMatch(/both state charge id C2/);
    expect(issue.limitation).toMatch(/Filing dates are not the dates money moved/);
  });
  test("without a reference, a repayment filed first is only a possible discrepancy", () => {
    const r = report(company(loan("repaid", "2019-01-01"), loan("registered", "2020-01-01"), loan("registered", "2021-01-01")));
    expect(loanIds(r)).toEqual(["loan-date-possible"]);
    expect(r.issues.find((i) => i.ruleId === "loan-date-possible")!.what).toMatch(/2 registrations with the same lender and amount were all filed later\. No loan reference connects them/);
  });
  test("different stated references are different loans, whatever the amounts", () => {
    expect(loanIds(report(company(loan("repaid", "2019-01-01", { loan_id: "X" }), loan("registered", "2020-01-01", { loan_id: "Y" }))))).toEqual(["loans-unlinked"]);
  });
  test("filing ID numbers change nothing", () => {
    const shape = (a: string, b: string, c: string) => {
      const r = report(company(loan("repaid", "2019-01-01", { id: a }), loan("registered", "2020-01-01", { id: b }), { id: c, form: "Director left", filed: "2022-01-01", name: "N" }));
      return r.issues.map((i) => [i.ruleId, i.what.replaceAll(a, "A").replaceAll(b, "B"), i.evidence.length]);
    };
    expect(shape("S9", "S1", "S5")).toEqual(shape("S1", "S9", "S5"));
    expect(shape("S5", "S1", "S4")).toEqual(shape("X", "Y", "Z"));
  });
  test("a loan record with no counterpart is listed as unmatched", () => {
    const r = report(company(loan("repaid", "2019-01-01"), loan("registered", "2020-01-01", { amount_inr: 7 }), loan("registered", "2018-01-01", { lender: undefined })));
    expect(r.issues.find((i) => i.ruleId === "loans-unlinked")!.evidence).toHaveLength(3);
    expect(loanIds(r)).toEqual(["loans-unlinked"]);
  });
  test("an unreadable date on a linked filing raises no order claim", () => {
    const r = report(company(loan("repaid", "soon", { charge_id: "C" }), loan("registered", "2020-01-01", { charge_id: "C" })));
    expect(loanIds(r)).toEqual([]);
  });
});

describe("annual returns", () => {
  const issueOf = (r: Report) => r.issues.find((i) => i.ruleId === "missing-annual-returns");
  test("none supplied: shareholder numbers are unavailable, not zero", () => {
    const r = report(company(accounts("2019-20", 100), accounts("2020-21", 110)));
    expect(issueOf(r)).toMatchObject({ title: "Shareholder numbers are unavailable", what: "The file contains no annual returns.", years: [2019, 2020] });
    expect(r.coverage.rows.find((c) => c.id === "returns")).toMatchObject({ records: 0, state: "none" });
  });
  test("none supplied and no accounts either", () => expect(issueOf(report(company(loan("repaid", "2020-01-01"))))!.title).toBe("Shareholder numbers are unavailable"));
  test("some supplied: the other years are named", () => {
    const r = report(company(accounts("2018-19", 100), accounts("2019-20", 110), accounts("2020-21", 120), annualReturn("2019-20", 4)));
    expect(issueOf(r)).toMatchObject({ title: "Shareholder numbers are known for only 1 of 3 years", years: [2018, 2020] });
  });
  test("a repeated return, and one without a count, do not count as coverage", () => {
    const a = annualReturn("2019-20", 4);
    const r = report(company(accounts("2019-20", 100), accounts("2020-21", 110), a, a, annualReturn("2020-21", null)));
    expect(issueOf(r)).toMatchObject({ title: "Shareholder numbers are known for only 1 of 2 years", years: [2020] });
  });
  test("returns alone still show the gap between them", () => expect(issueOf(report(company(annualReturn("2018-19", 2), annualReturn("2020-21", 3))))!.years).toEqual([2019]));
  test("zero shareholders is a filed value, not a gap", () => expect(issueOf(report(company(accounts("2020-21", 1, 0), annualReturn("2020-21", 0))))).toBeUndefined());
});

describe("how far the checks could go", () => {
  const state = (...filings: unknown[]) => report(company(...filings)).assessment.state;
  test("no records", () => {
    const r = report(company());
    expect(r.assessment).toMatchObject({ state: "no_records", text: expect.stringContaining("not a clean result") });
    expect(r.issues).toEqual([]);
    expect(r.story.headline).toBe("This file contains no filings.");
  });
  test("records supplied but unusable", () => expect([state(null, "x"), state(accounts("2020-21", 1, 1, { unit: "dozens" }))]).toEqual(["unusable", "unusable"]));
  test("no accounts", () => expect([state(annualReturn("2020-21", 2)), state(annualReturn("2020-21", 2), accounts("bad", 1))]).toEqual(["no_accounts", "no_accounts"]));
  test("partial", () => expect(state(accounts("2020-21", 100))).toBe("partial"));
  test("assessed, with observations but no gaps", () => expect(state(accounts("2020-21", 100, 80), annualReturn("2020-21", 2))).toBe("assessed"));
  test("a year reporting zero is not described as missing", () => {
    const row = report(company(accounts("2020-21", 0, 0), annualReturn("2020-21", 2))).coverage.rows[0]!;
    expect(row).toMatchObject({ state: "complete", gaps: [] });
    expect(row.summary).toMatch(/figure of zero, which is a filed value and not a gap/);
  });
});

describe("exact amounts", () => {
  const MAX = Number.MAX_SAFE_INTEGER; // 9,007,199,254,740,991 paise
  test.each([
    ["90071992547409.91", "rupees", MAX], ["90071992547409.92", "rupees", null], ["9007199.254740991", "crores", MAX], ["9007199.254740992", "crores", null],
    ["-90071992547409.91", "rupees", -MAX], ["1e300", "rupees", null], ["1e400", "rupees", null], ["1e7", "crores", null],
    ["1124.6", "lakhs", 11_246_000_000], ["4.35", "crores", 4_350_000_000], ["1.15", "rupees", 115], ["0.29", "rupees", 29], ["0", "rupees", 0], ["-0", "rupees", 0],
  ])("%s %s", (text, unit, paise) => expect(toMoney(text, unit)?.paise ?? null).toBe(paise));
  test.each([["0.004", 0], ["0.005", 1], ["0.0149999999999999999999", 1], ["0.015", 2], ["-0.005", -1], ["-0.004", 0], ["1e-9", 0]])("%s rupees rounds to %i paise and says so", (text, paise) => {
    expect(toMoney(text, "rupees")).toMatchObject({ paise, rounded: true });
  });
  test("every two-decimal rupee amount converts exactly", () => {
    for (let paise = 0; paise < 20_000; paise++) expect(toMoney((paise / 100).toFixed(2), "rupees")).toMatchObject({ paise, rounded: false });
  });
  test("digits that JSON parsing would lose are read from the file", () => {
    const text = "12345678901234.5600000000000000001";
    const r = money(text);
    expect(year(r, 2020).revenue).toMatchObject({ paise: 1_234_567_890_123_456, written: text, rounded: true });
    expect(ruleIds(r)).toContain("amount-rounded");
  });
  test.each(["9007199254740993", "123456789012345678901234567890", "1e400"])("%s rupees is unavailable, not rounded", (text) => {
    const r = money(text);
    expect(year(r, 2020).revenue).toBeNull();
    const issue = r.issues.find((i) => i.ruleId === "amount-precision")!;
    expect(issue.what).toContain(text);
    expect(year(r, 2020).profit!.paise).toBe(100);
  });
  test("filings that differ only in lost digits are not duplicates", () => {
    const record = (n: string) => `{"id":"S1","form":"Share allotment","filed":"2020-01-01","shares":1,"raised_inr":${n}}`;
    const r = report(`{"company":"T","filings":[${record("9007199254740992")},${record("9007199254740993")}]}`);
    expect(r.filings.map((f) => f.status)).toEqual(["conflict", "conflict"]);
  });
  test("older browsers that hide the source digits refuse rather than guess", () => {
    const real = JSON.parse;
    JSON.parse = ((text: string, reviver?: (this: unknown, key: string, value: unknown) => unknown) => real(text, reviver && function (this: unknown, key: string, value: unknown) { return reviver.call(this, key, value); })) as typeof JSON.parse;
    try {
      expect(year(money("1124.6", "lakhs"), 2020).revenue!.paise).toBe(11_246_000_000);
      const r = money("12345678901234.567");
      expect(year(r, 2020).revenue).toBeNull();
      expect(ruleIds(r)).toContain("amount-precision");
    } finally { JSON.parse = real; }
  });
});
