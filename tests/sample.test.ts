import { describe, expect, test } from "vitest";
import { compare } from "../src/domain/analytics";
import { describeBasis, steadierComparison } from "../src/domain/story";
import { report, ruleIds, sampleText, year } from "./helpers";

const r = report(sampleText);
const issue = (ruleId: string) => r.issues.find((i) => i.ruleId === ruleId)!;
const ids = (keys: string[]) => keys.map((k) => k.split("#")[0]);

describe("the supplied filings", () => {
  test("keeps all 19 source records unchanged", () => {
    expect(r.filings.map((f) => f.raw)).toEqual(JSON.parse(sampleText).filings);
    expect(r.filings).toHaveLength(19);
  });

  // Expected values are typed by hand from the file, in lakh, not produced by the code under test.
  test.each([
    [2016, 18.4, -3.1, "S1014"], [2017, 96.4, 4.1, "S1042"], [2018, 214.7, 18.2, "S1081"], [2019, 198.3, -22.6, "S1129"],
    [2021, 412.9, 29.8, "S1171"], [2022, 638, 54, "S1204"], [2023, 8.91, 0.77, "S1239"], [2024, 1124.6, 102.3, "S1266"],
  ])("FY starting %i: revenue %d lakh, profit %d lakh from %s", (fy, revenue, profit, id) => {
    const p = year(r, fy);
    expect(p.revenue!.paise).toBe(Math.round(revenue * 1e7));
    expect(p.profit!.paise).toBe(Math.round(profit * 1e7));
    expect(p.marginPct).toBeCloseTo((profit / revenue) * 100, 8);
    expect(ids([p.chosen!])).toEqual([id]);
  });

  test("FY 2020-21 is a gap, not zero", () => {
    expect(year(r, 2020)).toMatchObject({ status: "missing", revenue: null, profit: null, marginPct: null });
    expect(issue("missing-year").years).toEqual([2020]);
    expect(ids(issue("missing-year").evidence)).toEqual(["S1129", "S1171"]);
  });

  test("the year after the gap is not called year on year", () => {
    expect(year(r, 2021).revenueChange).toMatchObject({ kind: "previous_available", from: 2019 });
    expect(year(r, 2022).revenueChange!.kind).toBe("yoy");
  });

  test("large movements match hand calculations", () => {
    expect(year(r, 2023).revenueChange!.pct).toBeCloseTo(-98.6034, 3);
    expect(year(r, 2024).revenueChange!.pct).toBeCloseTo(12521.7733, 3);
    expect(steadierComparison(r.periods, r.issues)!.pct).toBeCloseTo(76.2696, 3);
  });

  test("S1081 is a duplicate despite its two date formats", () => {
    const pair = r.filings.filter((f) => f.id === "S1081");
    expect(pair.map((f) => f.status)).toEqual(["used", "duplicate"]);
    expect(pair.map((f) => f.filed)).toEqual(["2019-10-29", "2019-10-29"]);
    expect(r.timeline.filter((e) => e.key.startsWith("S1081"))).toHaveLength(1);
    expect(issue("duplicate-record").status).toBe("resolved");
  });

  test("S1171 replaces S1166, which stays on record", () => {
    expect(r.filings.find((f) => f.id === "S1166")!.status).toBe("superseded");
    expect(ids(issue("revision-applied").evidence)).toEqual(["S1166", "S1171"]);
  });

  test("FY 2023-24 unit is questioned but not changed", () => {
    expect(issue("unit-worth-checking")).toMatchObject({ years: [2023], status: "review_required" });
    expect(year(r, 2023).revenue).toMatchObject({ rawAmount: 8.91, rawUnit: "lakhs", paise: 89_100_000 });
  });

  test("the timeline holds only source filings, on their own filing dates", () => {
    expect(r.timeline).toHaveLength(18); // 19 records, one of them a repeat
    for (const e of r.timeline) expect(e.date).toBe(r.filings.find((f) => f.key === e.key)!.filed);
    expect(r.timeline.some((e) => e.date?.endsWith("-12-31"))).toBe(false);
  });

  test("the loan dates are a possible discrepancy, not a link", () => {
    const loan = issue("loan-date-possible");
    expect(ids(loan.evidence)).toEqual(["S1190", "S1102"]);
    expect(loan.what).toMatch(/No loan reference connects them/);
    expect(loan.limitation).toMatch(/Do not assume these are the same loan.*Filing dates are not the dates money moved/);
    expect(JSON.stringify(loan)).not.toMatch(/S1171|S1204|number/);
  });

  test("the other unit is offered as hypothetical and used nowhere", () => {
    expect(issue("unit-worth-checking").hypothetical).toMatch(/If the same number were in crores, it would be ₹8.91 crore.*not a corrected figure/);
    expect(issue("unit-worth-checking").what).not.toContain("crores would");
    expect(JSON.stringify([r.periods, r.story, r.timeline, r.coverage])).not.toContain("8.91 crore");
  });

  test("coverage is counted from the file", () => {
    expect(r.coverage.rows.map((c) => [c.id, c.records, c.state, c.gaps])).toEqual([
      ["accounts", 10, "partial", [2020]], ["returns", 3, "partial", [2018, 2019, 2020, 2021, 2023, 2024]],
      ["directors", 2, "recorded", []], ["loans", 2, "recorded", []], ["unknown", 0, "clear", []], ["unusable", 0, "clear", []],
    ]);
    expect(r.assessment.state).toBe("partial");
  });

  test("comparisons are described by what they compare", () => {
    const basis = (fy: number, from?: number) => {
      const change = from === undefined ? year(r, fy).revenueChange! : compare(year(r, from), year(r, fy), "revenue")!;
      const { kind, review } = describeBasis(change, r.periods, [2023]);
      return [kind, review];
    };
    expect(basis(2022)).toEqual(["consecutive", []]);
    expect(basis(2021)).toEqual(["previous_available", []]);
    expect(basis(2024)).toEqual(["consecutive", [2023]]);
    expect(basis(2024, 2022)).toEqual(["chosen", []]);
  });

  test("same-day director changes are two events", () => {
    expect(r.timeline.filter((e) => e.date === "2020-12-02").map((e) => e.kind)).toEqual(["director_left", "director_joined"]);
  });

  test("the timeline is in date order", () => {
    const dates = r.timeline.map((e) => e.date!);
    expect(dates).toEqual([...dates].sort());
  });

  test("nothing else is raised", () => {
    expect(ruleIds(r).sort()).toEqual(["duplicate-record", "large-revenue-change", "large-revenue-change", "large-revenue-change", "loan-date-possible", "missing-annual-returns", "missing-year", "mixed-units", "profit-to-loss", "revision-applied", "short-first-year", "unit-worth-checking"]);
  });

  test("the story covers the start, money, events, latest position and limits", () => {
    expect(r.story.statements.map((s) => s.title)).toEqual(["How it started", "Revenue", "Profit and loss", "Main events", "Latest accounts", "Read with care"]);
    const text = r.story.statements.map((s) => s.text).join(" ");
    for (const fact of ["11 July 2016", "Meera Joshi and Arvind Rao", "₹1 lakh", "FY 2019–20 (₹22.60 lakh)", "₹45 lakh", "Farah Khan", "₹11.25 crore", "9.1%", "FY 2020–21"]) expect(text).toContain(fact);
  });

  test("other company events keep their reported values", () => {
    expect(r.filings.filter((f) => f.detail.kind === "annual_return").map((f) => [f.fy, "shareholders" in f.detail && f.detail.shareholders])).toEqual([[2016, 2], [2017, 2], [2022, 5]]);
    expect(r.filings.find((f) => f.id === "S1077")!.detail).toMatchObject({ shares: 15000, raised: { paise: 450_000_000 } });
  });

  test("every claim has evidence, and no cause or verdict is given", () => {
    const keys = new Set(r.filings.map((f) => f.key));
    for (const s of [...r.story.statements, ...r.issues]) for (const k of s.evidence) expect(keys.has(k)).toBe(true);
    for (const s of r.story.statements) expect(s.evidence.length).toBeGreaterThan(0);
    const words = JSON.stringify([r.story, r.issues, r.timeline]).toLowerCase();
    expect(words).not.toMatch(/fraud|because of|due to|healthy|crisis|complian|suspicious|illegal/);
  });
});
