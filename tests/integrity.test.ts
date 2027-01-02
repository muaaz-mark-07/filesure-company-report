import { describe, expect, test } from "vitest";
import { inLakh, percent } from "../src/domain/format";
import { notInterpreted } from "../src/domain/ingest";
import { isTwoWayDate, parseFinancialYear, toMoney } from "../src/domain/normalize";
import { findRepeatedFields } from "../src/domain/repeats";
import { buildReport } from "../src/domain/report";
import type { Report } from "../src/domain/types";
import { accounts, annualReturn, company, loan, report, ruleIds, sampleText, year } from "./helpers";

const A = { id: "A1", form: "Accounts", filed: "2020-10-30", financial_year: "2019-20", unit: "lakhs", revenue: 10, profit: 1 };
const LAKH = 10_000_000; // paise
const statuses = (r: Report) => r.filings.map((f) => f.status);
/** Revenue in lakh for the year of A, or null. */
const revenue = (r: Report) => { const p = r.periods.find((q) => q.fy === 2019); return p?.revenue ? p.revenue.paise / LAKH : null; };
const issue = (r: Report, id: string) => r.issues.find((i) => i.ruleId === id)!;

describe("duplicates: same ID", () => {
  test.each<[string, object, "exact" | "equivalent"]>([
    ["identical", {}, "exact"],
    ["fields in another order", Object.fromEntries(Object.entries(A).reverse()), "exact"],
    ["date written another way", { filed: "30/10/2020" }, "equivalent"],
    ["stray spaces and capitals", { form: " accounts ", financial_year: " 2019-20 " }, "equivalent"],
    ["year written in full", { financial_year: "FY 2019–2020" }, "equivalent"],
    ["a blank optional field", { note: null, remark: "" }, "equivalent"],
    ["the same amounts in another unit", { unit: "rupees", revenue: 1_000_000, profit: 100_000 }, "equivalent"],
  ])("%s counts once", (_, change, match) => {
    const r = report(company(A, { ...A, ...change }));
    expect(statuses(r)).toEqual(["used", "duplicate"]);
    expect(r.filings[1]!.match).toBe(match);
    expect(revenue(r)).toBe(10);
  });
  test("an ID written as a number is still an ID", () => expect(statuses(report(company({ ...A, id: 7 }, { ...A, id: "7" })))).toEqual(["used", "duplicate"]));
  test("different figures: both are kept, neither is used, and the difference is named", () => {
    const r = report(company(A, { ...A, revenue: 11 }));
    expect([statuses(r), revenue(r)]).toEqual([["conflict", "conflict"], null]);
    expect(issue(r, "conflicting-records").what).toMatch(/differ in revenue\./);
  });
  test("a repeat of one version is still a repeat", () => {
    const r = report(company(A, { ...A }, { ...A, revenue: 11 }));
    expect(statuses(r)).toEqual(["conflict", "duplicate", "conflict"]);
    expect(r.issues.filter((i) => i.ruleId === "conflicting-records")).toHaveLength(1);
  });
  test("same figures, one other detail differs: the year keeps its figures and the detail is named", () => {
    const r = report(company(A, { ...A, auditor: "X" }));
    expect([statuses(r), revenue(r)]).toEqual([["used", "matching"], 10]);
    expect(issue(r, "same-figures").what).toMatch(/differ in auditor/);
  });
  test("one ID used for two different years settles nothing", () => {
    const r = report(company(A, { ...A, financial_year: "2020-21", filed: "2021-10-30", revenue: 12 }));
    expect(statuses(r)).toEqual(["conflict", "conflict"]);
  });
});

describe("duplicates: other IDs", () => {
  test("two filings with the same figures for a year are used once and not merged", () => {
    const r = report(company(A, { ...A, id: "A2" }));
    expect([statuses(r), revenue(r)]).toEqual([["used", "matching"], 10]);
    expect(issue(r, "same-figures").evidence).toEqual(["A1#1", "A2#2"]);
    expect(r.timeline).toHaveLength(2);
  });
  test("identical events under two IDs are questioned, never merged", () => {
    const r = report(company(loan("registered", "2020-01-01", { id: "L1" }), loan("registered", "2020-01-01", { id: "L2" }), loan("registered", "2020-01-02", { id: "L3" })));
    expect(statuses(r)).toEqual(["used", "used", "used"]);
    expect(issue(r, "possible-duplicate").evidence).toEqual(["L1#1", "L2#2"]);
  });
  test("two records without IDs are not taken for the same record", () => {
    const r = report(company({ ...loan("repaid", "2020-01-01"), id: undefined }, { ...loan("repaid", "2020-01-01"), id: "" }));
    expect(statuses(r)).toEqual(["used", "used"]);
    expect(r.filings.map((f) => f.id)).toEqual(["Record 1", "Record 2"]);
  });
});

describe("revisions", () => {
  const revised = { ...A, id: "A2", filed: "2020-12-15", revenue: 12, profit: 2, note: "Revised" };
  const outcome = (...filings: object[]) => { const r = report(company(...filings)); return [statuses(r), revenue(r)]; };
  test("original, then a revision", () => expect(outcome(A, revised)).toEqual([["superseded", "used"], 12]));
  test("the file may list them in any order", () => expect(outcome(revised, A)).toEqual([["used", "superseded"], 12]));
  test("several revisions: the last", () => expect(outcome(A, revised, { ...revised, id: "A3", filed: "2021-02-01", revenue: 13 })).toEqual([["superseded", "superseded", "used"], 13]));
  test("a revision under the same ID", () => expect(outcome(A, { ...revised, id: "A1" })).toEqual([["superseded", "used"], 12]));
  test("a repeated revision counts once", () => expect(outcome(A, revised, { ...revised, filed: "15/12/2020" })).toEqual([["superseded", "used", "duplicate"], 12]));
  test.each([["filed before the original", "2020-01-01", /not clearly the last/], ["with an unreadable date", "soon", /no readable date/]])("a revision %s is not chosen", (_, filed, why) => {
    const r = report(company(A, { ...revised, filed }));
    expect([statuses(r), revenue(r)]).toEqual([["conflict", "conflict"], null]);
    expect(r.filings[0]!.statusReason).toMatch(why);
  });
  test("two different revisions on one day are not chosen between", () => expect(outcome(A, revised, { ...revised, id: "A3", revenue: 13 })[1]).toBeNull());
  test("a later date without the marker proves nothing", () => expect(outcome(A, { ...revised, note: undefined })[1]).toBeNull());
  test("“Revised” must be what the note says", () => expect(outcome(A, { ...revised, note: "Not revised" })[1]).toBeNull());
  // This gave 99 before: the contradiction was noticed, then ignored.
  test("a third filing cannot bypass a contradiction", () => expect(outcome(A, { ...A, revenue: 11 }, { ...A, id: "A3", revenue: 99 })).toEqual([["conflict", "conflict", "conflict"], null]));
  test("a clear later revision does settle a contradiction", () => expect(outcome(A, { ...A, revenue: 11 }, revised)).toEqual([["superseded", "superseded", "used"], 12]));
  test("a revision without its original says so", () => expect(report(company(revised)).filings[0]!.statusReason).toMatch(/version it replaces is not in the file/));
});

describe("partly usable records", () => {
  test("a missing ID or filing date does not cost the year its figures", () => {
    for (const change of [{ id: undefined }, { filed: undefined }]) {
      const r = report(company({ ...A, ...change }));
      expect([statuses(r), revenue(r)]).toEqual([["used"], 10]);
      expect(ruleIds(r)).toContain("id" in change ? "id-missing" : "date-invalid");
    }
  });
  test("no type, or nothing to identify it by: kept, not used", () => {
    const r = report(company({ ...A, form: undefined }, { ...A, id: null, filed: null }, []));
    expect(statuses(r)).toEqual(["invalid", "invalid", "invalid"]);
    expect(r.filings).toHaveLength(3);
  });
  test.each([["no year", { financial_year: null }], ["an unknown unit", { unit: "dozens" }], ["no figures", { revenue: null, profit: null }]])("accounts with %s are never described as used", (_, change) => {
    const r = report(company({ ...A, ...change }));
    expect(statuses(r)).toEqual(["excluded"]);
    expect(r.filings[0]!.statusReason).toMatch(/^It has no usable .* The record is kept\./);
    expect(r.periods.every((p) => p.status === "unusable" && p.revenue === null)).toBe(true);
    expect(r.assessment.state).toBe("unusable");
  });
  test("one figure missing: the other still counts", () => {
    const r = report(company({ ...A, profit: null }));
    expect(year(r, 2019)).toMatchObject({ status: "reported", profit: null, marginPct: null });
    expect(r.filings[0]!.statusReason).toBe("Used, but its profit is unavailable.");
  });
  test("an annual return without a year is reported", () => {
    const r = report(company(A, { ...annualReturn("2019-20", 3), financial_year: null }));
    expect(statuses(r)).toEqual(["used", "excluded"]);
    expect(ruleIds(r)).toContain("year-invalid");
  });
  test("a sentence about some of the years does not claim to cover all of them", () => {
    const r = report(company(A, { ...accounts("2020-21", 5, 1), unit: "dozens" }, accounts("2021-22", 9, 1)));
    expect(r.story.statements.map((s) => s.text).join(" ")).toContain("None of the 2 years with a usable profit figure shows a loss.");
  });
  test("the story lists events by filing date, whatever the order of the file", () => {
    const filings = [A, loan("registered", "2020-01-01", { id: "L1" }), loan("repaid", "2021-01-01", { id: "L2" })];
    const told = (list: object[]) => report(company(...list)).story.statements.map((s) => s.text);
    expect(told([...filings].reverse())).toEqual(told(filings));
  });
  test("years with only a profit are not called years without accounts", () => {
    const r = report(company(A, accounts("2020-21", null, 2)));
    expect(r.story.headline).toMatch(/the only year with a usable revenue figure/);
  });
});

describe("nothing disappears", () => {
  const twice = (body: string) => `{"company":"X","filings":[{"id":"A1","form":"Accounts","filed":"2020-10-30","financial_year":"2019-20","unit":"lakhs",${body}}]}`;
  test("a field given twice with different values is unavailable, and both values are kept", () => {
    const r = report(twice('"revenue":10,"revenue":99,"profit":1'));
    expect(revenue(r)).toBeNull();
    expect(year(r, 2019).profit!.paise).toBe(LAKH);
    expect(r.filings[0]!.repeated).toEqual([{ name: "revenue", values: ["10", "99"] }]);
    expect(issue(r, "field-repeated").what).toContain("10 and 99");
    expect(ruleIds(r)).not.toContain("field-unusable"); // one problem, one observation
  });
  test("the same value given twice is harmless", () => expect(revenue(report(twice('"revenue":10,"revenue":10.0,"profit":1')))).toBe(10));
  test("repeated names are found at any depth, and not inside text", () => {
    expect(findRepeatedFields('{"a":"\\"a\\":1,{","b":[{"c":{"d":1,"d":[2,{"d":3}]}}],"a":{}}')).toEqual([
      { path: ["b", 0, "c"], name: "d", values: ["1", '[2,{"d":3}]'] }, { path: [], name: "a", values: ['"\\"a\\":1,{"', "{}"] },
    ]);
  });
  test("two lists of filings are refused, because one would be lost", () => expect(buildReport('{"filings":[1],"filings":[]}')).toMatchObject({ ok: false, title: expect.stringContaining("more than one list") }));
  test("fields nobody reads are kept and named", () => {
    const r = report({ ...company({ ...A, auditor: "X" }), cin: "U1" });
    expect(notInterpreted(r.filings[0]!)).toEqual(["auditor"]);
    expect(r.otherFields).toEqual(["cin"]);
  });
  test("source records cannot be changed", () => {
    const { raw } = report(sampleText).filings[0]! as { raw: { id: string; directors: string[] } };
    expect(() => { raw.id = "x"; }).toThrow();
    expect(() => raw.directors.push("x")).toThrow();
  });
});

describe("dates, years and units", () => {
  test.each([["2018-2019", 2018], ["FY 2018-19", 2018], ["fy2018–19", 2018], ["2018/19", 2018], ["2018-2020", null], ["18-19", null], ["2018-1", null]])("year %s", (text, fy) => expect(parseFinancialYear(text)).toBe(fy));
  test.each([["INR lakh", 1], ["₹ crore", 100], ["inr", 0.00001], ["INR", 0.00001], ["US lakh", null], ["inr dozens", null]])("1 %s", (unit, lakh) => expect(toMoney(1, unit)?.paise ?? null).toBe(lakh === null ? null : Math.round(lakh * LAKH)));
  test("05/04/2019 is read day first, and says so", () => {
    expect([isTwoWayDate("05/04/2019"), isTwoWayDate("29/10/2019"), isTwoWayDate("05/05/2019"), isTwoWayDate("2019-05-04")]).toEqual([true, false, false, false]);
    const r = report(company({ ...A, filed: "05/11/2020" }));
    expect(r.filings[0]!.filed).toBe("2020-11-05");
    expect(issue(r, "date-day-first").what).toContain("11 May 2020");
  });
  test("a date with a time and zone is not guessed", () => expect(ruleIds(report(company({ ...A, filed: "2020-10-30T23:00:00+05:30" })))).toContain("date-invalid"));
  test("future dates are flagged only against a known day", () => {
    const at = (today?: string) => { const r = buildReport(JSON.stringify(company(A)), today); return r.ok && ruleIds(r.report).includes("future-date"); };
    expect([at("2020-10-29"), at("2020-10-30"), at()]).toEqual([true, false, false]);
  });
  test("filings from before incorporation are questioned", () => {
    const start = (filed: string) => ({ id: "I1", form: "Incorporation", filed, directors: ["X"], capital_inr: 1 });
    expect(issue(report(company(start("2021-01-01"), A)), "before-incorporation").evidence).toEqual(["I1#1", "A1#2"]);
    expect(ruleIds(report(company(start("2019-06-01"), A)))).not.toContain("before-incorporation");
  });
  test("annual returns that disagree are not chosen between", () => {
    const r = report(company(A, annualReturn("2019-20", 2), { ...annualReturn("2019-20", 5), filed: "2021-01-01" }));
    expect(issue(r, "returns-disagree").summary).toBe("They report 2 and 5 shareholders.");
  });
  test("small values are never shown as zero", () => {
    expect([inLakh(40_000), inLakh(-40_000), inLakh(0), percent(0.01), percent(-0.01, true), percent(0)]).toEqual(["<0.01", "−<0.01", "0.00", "<0.1%", "−<0.1%", "0.0%"]);
  });
});

describe("the supplied file adds up", () => {
  const r = report(sampleText);
  test("19 records: 8 yearly figures, 9 events, 1 repeat, 1 replaced", () => {
    expect(r.reconciliation).toMatchObject({ supplied: 19, retained: 19, balanced: true });
    expect(Object.fromEntries(r.reconciliation.rows.map((row) => [row.id, row.keys.length]))).toEqual({ figures: 8, events: 9, duplicate: 1, matching: 0, superseded: 1, conflict: 0, excluded: 0, unclassified: 0, invalid: 0 });
  });
  test("S1081 differs only in how its date is written", () => expect(r.filings.find((f) => f.status === "duplicate")).toMatchObject({ id: "S1081", match: "equivalent" }));
  test("growth, worked out by hand", () => {
    // (this year − earlier year) ÷ earlier year, in lakh, from the filed figures.
    const byHand: Record<number, [number, number, string]> = { 2017: [96.4, 18.4, "yoy"], 2018: [214.7, 96.4, "yoy"], 2019: [198.3, 214.7, "yoy"], 2021: [412.9, 198.3, "previous_available"], 2022: [638, 412.9, "yoy"], 2023: [8.91, 638, "yoy"], 2024: [1124.6, 8.91, "yoy"] };
    // Profit can be negative, so its change is given in rupees and never as a percentage. Differences in lakh.
    const profitByHand: Record<number, number> = { 2017: 7.2, 2018: 14.1, 2019: -40.8, 2021: 52.4, 2022: 24.2, 2023: -53.23, 2024: 101.53 };
    for (const p of r.periods) {
      const expected = byHand[p.fy];
      if (!expected) expect(p.revenueChange).toBeNull();
      else { expect(p.revenueChange!.pct).toBeCloseTo(((expected[0] - expected[1]) / expected[1]) * 100, 6); expect(p.revenueChange!.kind).toBe(expected[2]); }
      if (profitByHand[p.fy] === undefined) expect(p.profitChange).toBeNull();
      else expect(p.profitChange).toMatchObject({ diffPaise: Math.round(profitByHand[p.fy]! * LAKH), pct: null, pctUnavailable: expect.stringMatching(/only the rupee change/) });
    }
  });
  test("every observation carries what an auditor needs", () => {
    for (const { issue: i, category, effect, note } of r.findings) {
      for (const text of [i.id, i.severity, i.what, i.impact, i.handling, i.limitation, category, effect, note]) expect(text).toBeTruthy();
      expect(i.evidence.length).toBeGreaterThan(0);
      if (category === "verify") expect(i.next).toBeTruthy();
    }
  });
});

/** Repeatable random numbers, so a failure can be run again. */
function random(seed: number) {
  let s = seed;
  const next = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  return { int: (n: number) => Math.floor(next() * n), pick: <T,>(items: T[]) => items[Math.floor(next() * items.length)]!, chance: (p: number) => next() < p };
}

/** Files full of repeats, revisions, contradictions, gaps and damaged records. */
function messyFile(seed: number): Record<string, unknown>[] {
  const { int, pick, chance } = random(seed);
  const filings: Record<string, unknown>[] = [];
  for (let i = 0; i < 4 + int(14); i++) {
    const fy = 2010 + int(6);
    const day = String(10 + int(18));
    const record: Record<string, unknown> = chance(0.75)
      ? { id: `F${int(12)}`, form: "Accounts", filed: chance(0.2) ? `${day}/11/${fy + 1}` : `${fy + 1}-11-${day}`, financial_year: `${fy}-${String(fy + 1).slice(2)}`, unit: pick(["lakhs", "crores", "rupees", "lakhs", "dozens"]), revenue: pick([0, 12.5, 12.5, 300, -4, null, "7"]), profit: pick([1, 1, -2.25, 0, null]), ...(chance(0.3) ? { note: "Revised" } : {}) }
      : pick([{ id: `R${i}`, form: "Annual return", filed: `${fy}-01-01`, financial_year: `${fy}-${String(fy + 1).slice(2)}`, shareholders: int(4) }, { id: `L${int(3)}`, form: "Loan repaid", filed: `${fy}-02-02`, lender: "B", amount_inr: int(3) }, { id: `U${i}`, form: "Other", filed: "x" }, { form: "Accounts" }]);
    filings.push(record);
    if (chance(0.25)) filings.push({ ...record });
  }
  return filings;
}
const yearly = (r: Report) => r.periods.map((p) => [p.fy, p.status, p.revenue?.paise ?? null, p.profit?.paise ?? null, p.marginPct, p.revenueChange?.pct ?? null, p.revenueChange?.from ?? null]);
const seeds = Array.from({ length: 300 }, (_, i) => i + 1);

describe("true for any file", () => {
  test("every record has exactly one outcome, and is kept as supplied", () => {
    for (const seed of seeds) {
      const filings = messyFile(seed);
      const r = report(company(...filings));
      expect(r.reconciliation.balanced, `seed ${seed}`).toBe(true);
      expect(r.filings.map((f) => f.raw)).toEqual(JSON.parse(JSON.stringify(filings)));
    }
  });
  test("the order of records changes no figure and no outcome", () => {
    for (const seed of seeds) {
      const filings = messyFile(seed);
      const { int } = random(seed + 1000);
      const shuffled = filings.map((f) => [int(1e6), f] as const).sort((a, b) => a[0] - b[0]).map(([, f]) => f);
      const [a, b] = [report(company(...filings)), report(company(...shuffled))];
      expect(yearly(b), `seed ${seed}`).toEqual(yearly(a));
      expect(b.reconciliation.rows.map((x) => x.keys.length)).toEqual(a.reconciliation.rows.map((x) => x.keys.length));
      expect(b.story.headline).toBe(a.story.headline);
    }
  });
  test("adding an exact copy of any record changes no figure", () => {
    for (const seed of seeds) {
      const filings = messyFile(seed);
      const copy = filings[seed % filings.length]!;
      if (copy.id === undefined) continue; // without an ID nothing proves it is a copy
      expect(yearly(report(company(...filings, { ...copy }))), `seed ${seed}`).toEqual(yearly(report(company(...filings))));
    }
  });
  test("the same file always gives the same report", () => {
    for (const seed of seeds.slice(0, 50)) expect(JSON.stringify(report(company(...messyFile(seed))))).toBe(JSON.stringify(report(company(...messyFile(seed)))));
  });
  test("a figure always comes from a filing that states it, and a gap is never zero", () => {
    for (const seed of seeds) {
      const filings = messyFile(seed);
      const r = report(company(...filings));
      for (const p of r.periods) {
        if (p.status !== "reported") { expect([p.revenue, p.profit, p.marginPct, p.chosen]).toEqual([null, null, null, null]); continue; }
        const source = filings[Number(p.chosen!.split("#")[1]) - 1]!;
        const perLakh = { rupees: 1e-5, lakhs: 1, crores: 100 }[source.unit as string]!;
        for (const name of ["revenue", "profit"] as const) expect(p[name]?.paise ?? null).toBe(typeof source[name] === "number" ? Math.round(source[name] * perLakh * LAKH) : null);
        // No other filing may quietly disagree with the chosen one, unless it was replaced by a revision.
        const others = filings.map((f, i) => ({ f, filing: r.filings[i]! })).filter(({ f, filing }) => f.form === "Accounts" && filing.fy === p.fy && filing.key !== p.chosen);
        for (const { filing } of others) expect(["duplicate", "matching", "superseded"], `seed ${seed}`).toContain(filing.status);
        if (others.some(({ filing }) => filing.status === "superseded")) expect(source.note).toBe("Revised");
      }
    }
  });
  test("converting to paise and back gives the filed amount", () => {
    const { int, pick } = random(7);
    for (let i = 0; i < 2000; i++) {
      const [unit, places, per] = pick([["rupees", 2, 100], ["lakhs", 5, LAKH], ["crores", 7, 1e9]] as [string, number, number][]);
      const amount = `${int(2) ? "-" : ""}${int(50_000)}.${String(int(10 ** places)).padStart(places, "0")}`;
      const m = toMoney(amount, unit)!;
      expect(m.rounded).toBe(false);
      expect(m.paise / per).toBeCloseTo(Number(amount), places + 1);
    }
  });
});
