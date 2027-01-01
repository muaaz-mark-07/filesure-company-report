import { ruleInfo } from "./ruleInfo";
import type { Category, Effect, Finding, Issue } from "./types";

export const CATEGORIES: { id: Category; title: string; intro: string }[] = [
  { id: "verify", title: "Needs verification", intro: "Checking the original document could change how you read these." },
  { id: "missing", title: "Missing information", intro: "Not in the file, or not readable. Missing never means zero." },
  { id: "handled", title: "Handled in this report", intro: "Already dealt with. The original records are kept." },
  { id: "context", title: "Context to consider", intro: "Useful to know. These are not errors." },
];

export const EFFECT_LABEL: Record<Effect, string> = {
  unavailable: "Figures unavailable", changes: "Changes the figures used", may_affect: "May affect interpretation",
  none: "Does not change reported figures", context: "Context only",
};

const CATEGORY_ORDER = CATEGORIES.map((c) => c.id);
const EFFECT_ORDER: Effect[] = ["unavailable", "changes", "may_affect", "none", "context"];
const SEVERITY_ORDER = ["critical", "warning", "info"];

/** Sorts issues by what the reader should do, then by how directly they touch the figures, then by severity. */
export function presentFindings(issues: Issue[]): Finding[] {
  const taken = new Map<string, number>();
  return issues.map((issue): Finding => {
    const { category, effect, note, kind } = ruleInfo(issue.ruleId);
    const slug = `finding-${issue.id.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const n = (taken.get(slug) ?? 0) + 1;
    taken.set(slug, n);
    // A very large movement distorts any growth figure that includes it.
    const distorts = issue.ruleId === "large-revenue-change" && issue.status === "review_required";
    return { issue, anchor: n === 1 ? slug : `${slug}--${n}`, category, kind, effect: distorts ? "may_affect" : effect, note: distorts ? "Read growth that includes this year with care." : note };
  }).sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)
    || EFFECT_ORDER.indexOf(a.effect) - EFFECT_ORDER.indexOf(b.effect)
    || SEVERITY_ORDER.indexOf(a.issue.severity) - SEVERITY_ORDER.indexOf(b.issue.severity));
}

export const countByCategory = (findings: Finding[]) =>
  Object.fromEntries(CATEGORY_ORDER.map((id) => [id, findings.filter((f) => f.category === id).length])) as Record<Category, number>;

/** What to show beside one year’s accounts. A movement belongs to the year it ends in. */
export const findingsForYear = (findings: Finding[], fy: number) =>
  findings.filter(({ issue }) => issue.ruleId !== "missing-annual-returns" && (["large-revenue-change", "profit-to-loss"].includes(issue.ruleId) ? issue.years.at(-1) === fy : issue.years.includes(fy)));
