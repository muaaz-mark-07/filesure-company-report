import { describe, expect, test } from "vitest";
import { CATEGORIES, countByCategory, findingsForYear } from "../src/domain/findings";
import { RULE_INFO } from "../src/domain/ruleInfo";
import type { Finding } from "../src/domain/types";
import { accounts, annualReturn, company, loan, report, sampleText } from "./helpers";

const r = report(sampleText);
const rules = (category: string) => r.findings.filter((f) => f.category === category).map((f) => [f.issue.ruleId, f.effect]);
const find = (ruleId: string) => r.findings.find((f) => f.issue.ruleId === ruleId)!;

describe("findings in the supplied file", () => {
  test("are grouped by what the reader should do, with those touching the figures first", () => {
    expect(rules("verify")).toEqual([["unit-worth-checking", "may_affect"], ["loan-date-possible", "none"]]);
    expect(rules("missing")).toEqual([["missing-year", "unavailable"], ["missing-annual-returns", "unavailable"]]);
    expect(rules("handled")).toEqual([["revision-applied", "changes"], ["duplicate-record", "none"], ["mixed-units", "none"]]);
    expect(rules("context")).toEqual([["large-revenue-change", "may_affect"], ["large-revenue-change", "may_affect"], ["short-first-year", "may_affect"], ["large-revenue-change", "context"], ["profit-to-loss", "context"]]);
  });
  test("counts add up to every issue, and no issue is lost or altered", () => {
    expect(countByCategory(r.findings)).toEqual({ verify: 2, missing: 2, handled: 3, context: 5 });
    expect(new Set(r.findings.map((f) => f.issue))).toEqual(new Set(r.issues));
    expect(find("unit-worth-checking").issue).toMatchObject({ severity: "critical", status: "review_required" });
  });
  test("each makes sense when closed, and its detail does not repeat the summary", () => {
    for (const { issue, note } of r.findings) {
      expect(issue.summary.length).toBeGreaterThan(20);
      expect(issue.summary.split(" ").length).toBeLessThanOrEqual(26);
      expect(issue.summary).not.toMatch(/undefined|null|NaN/);
      expect(note).toMatch(/\.$/);
      if (issue.what !== issue.summary) expect(issue.what).not.toContain(issue.summary);
    }
  });
  test("each can be linked to", () => {
    const anchors = r.findings.map((f) => f.anchor);
    expect(new Set(anchors).size).toBe(anchors.length);
    for (const a of anchors) expect(a).toMatch(/^finding-[a-z0-9-]+$/);
    expect(find("unit-worth-checking").anchor).toBe("finding-unit-2023");
  });
  test("movements that use the doubtful year point to it, others do not", () => {
    const related = r.findings.filter((f) => f.issue.ruleId === "large-revenue-change").map((f) => [f.issue.years.at(-1), f.issue.related]);
    expect(related).toEqual([[2023, "unit:2023"], [2024, "unit:2023"], [2017, undefined]]);
  });
  test("a very large rise is not headlined as a percentage", () => {
    const rise = r.findings.find((f) => f.issue.id === "movement:2024")!.issue;
    expect(rise.title).toBe("Revenue in FY 2024–25 was about 126 times the FY 2023–24 figure");
    expect(rise.what).toContain("+12,521.8%");
  });
  test("a year lists its own observations", () => {
    const ids = (fy: number) => findingsForYear(r.findings, fy).map((f) => f.issue.ruleId);
    expect(ids(2023)).toEqual(["unit-worth-checking", "large-revenue-change"]);
    expect(ids(2021)).toEqual(["revision-applied"]);
    expect(ids(2020)).toEqual(["missing-year"]);
    expect(ids(2022)).toEqual([]);
  });
  test("calculated changes are kept apart from what was filed", () => {
    const event = r.timeline.find((e) => e.key.startsWith("S1171"))!;
    expect(event.text).toBe("Revenue was ₹4.13 crore. It reported a profit of ₹29.80 lakh.");
    expect(event.calculated).toBe("Revenue is up 108.2% on FY 2019–20, the previous year with accounts.");
    expect(r.timeline.filter((e) => e.calculated && e.kind !== "accounts")).toEqual([]);
    expect(r.timeline.find((e) => e.key.startsWith("S1166"))!.calculated).toBeNull();
  });
});

test("missing and unusable values are not grouped with unusual ones", () => {
  const found = report(company(accounts("2018-19", 100), accounts("2019-20", "n/a"), accounts("2020-21", 100, 1, { unit: "dozens" }), accounts("2021-22", 100, 80), annualReturn("2018-19", 2), loan("repaid", "2020-01-01"))).findings;
  const category = (ruleId: string) => found.find((f) => f.issue.ruleId === ruleId)?.category;
  expect(category("field-unusable")).toBe("missing");
  expect(category("unit-unsupported")).toBe("verify");
  expect(category("unusual-margin")).toBe("context");
  expect(category("loans-unlinked")).toBe("missing");
});

test("findings with look-alike IDs still get different links", () => {
  const found: Finding[] = report(company({ id: "A-1", form: "Odd/type", filed: "2020-01-01" }, { id: "A 1", form: "Odd type", filed: "2020-01-01" })).findings;
  expect(new Set(found.map((f) => f.anchor)).size).toBe(found.length);
});

test("every rule has a known category", () => {
  const known = CATEGORIES.map((c) => c.id);
  for (const info of Object.values(RULE_INFO)) expect(known).toContain(info.category);
});
