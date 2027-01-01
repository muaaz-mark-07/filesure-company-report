import { groupBy } from "./groupBy";
import { config } from "./config";
import { fyLabel, inr, list, longDate, percent, plural } from "./format";
import { parseUnit } from "./normalize";
import type { Filing, Issue, Period } from "./types";

export interface RuleInput { filings: Filing[]; periods: Period[] }
type Rule = (input: RuleInput) => Issue[];

const byKey = (filings: Filing[], key: string) => filings.find((f) => f.key === key)!;

const duplicates: Rule = ({ filings }) =>
  filings.filter((f) => f.status === "duplicate").map((f) => {
    const original = byKey(filings, f.related[0]!);
    const dates = original.filedRaw === f.filedRaw ? "" : ` The dates are written differently (${original.filedRaw} and ${f.filedRaw}) but are the same day.`;
    return {
      id: `duplicate:${f.key}`, ruleId: "duplicate-record", group: "record", severity: "info", status: "resolved",
      title: `${f.id} appears twice`, what: `Records ${original.position} and ${f.position} have the same ID and the same content.${dates}`,
      impact: "Counting both would double that filing’s figures.", handling: "It is counted once. Both records stay in the filing list.",
      limitation: "The file does not say why the record was repeated.", evidence: [original.key, f.key], years: f.fy === null ? [] : [f.fy],
    };
  });

const conflicts: Rule = ({ filings }) =>
  [...groupBy(filings.filter((f) => f.status === "conflict"), (f) => [f.key, ...f.related].sort().join("|"))].map(([id, group]) => ({
    id: `conflict:${id}`, ruleId: "conflicting-records", group: "record", severity: "critical", status: "review_required",
    title: `${list([...new Set(group.map((f) => f.id))])} ${new Set(group.map((f) => f.id)).size === 1 ? "has records that disagree" : "disagree"}`,
    what: group[0]!.statusReason, impact: "The affected figures are left blank.", handling: "No version was picked. All of them stay in the filing list.",
    limitation: "The file does not say which version is right.", evidence: group.map((f) => f.key), years: [...new Set(group.flatMap((f) => f.fy ?? []))],
  }));

const revisions: Rule = ({ filings, periods }) =>
  periods.filter((p) => p.revisionApplied && p.chosen).flatMap((p) => {
    const chosen = byKey(filings, p.chosen!);
    return filings.filter((f) => f.status === "superseded" && f.fy === p.fy).map((old): Issue => {
      const was = old.detail.kind === "accounts" ? old.detail : null;
      const figures = was?.revenue && was.profit ? `Revenue went from ${inr(was.revenue.paise)} to ${inr(p.revenue!.paise)} and profit from ${inr(was.profit.paise)} to ${inr(p.profit!.paise)}.` : "The first version’s figures could not be read.";
      return {
        id: `revision:${old.key}`, ruleId: "revision-applied", group: "record", severity: "info", status: "resolved",
        title: `${fyLabel(p.fy)} accounts were revised`, what: `${old.id} was followed by ${chosen.id}, which is marked “Revised”. ${figures}`,
        impact: "The two versions give different results for the same year.", handling: `The report uses ${chosen.id}. ${old.id} stays in the filing list.`,
        limitation: "The filing does not explain the revision.", evidence: [old.key, chosen.key], years: [p.fy],
      };
    });
  });

const missingYears: Rule = ({ periods }) =>
  periods.filter((p) => p.status === "missing").map((p) => ({
    id: `missing:${p.fy}`, ruleId: "missing-year", group: "financial", severity: "warning", status: "review_required",
    title: `No accounts for ${fyLabel(p.fy)}`, what: "There are accounts before and after this year, but none for it.",
    impact: "Revenue and profit for the year are unknown, and the next year has no year-on-year comparison.", handling: "The year is shown as a gap, not as zero.",
    limitation: "The accounts may exist but not be in this file. This does not show that they were never filed.", evidence: [], years: [p.fy],
  }));

const mixedUnits: Rule = ({ filings, periods }) => {
  const used = filings.filter((f) => periods.some((p) => p.chosen === f.key));
  const unitOf = (f: Filing) => (f.detail.kind === "accounts" ? parseUnit((f.detail.revenue ?? f.detail.profit)?.rawUnit) : null);
  const groups = [...groupBy(used.filter((f) => unitOf(f)), (f) => unitOf(f)!)];
  if (groups.length < 2) return [];
  return [{
    id: "mixed-units", ruleId: "mixed-units", group: "financial", severity: "info", status: "resolved",
    title: `Accounts are stated in ${groups.length} different units`, what: `${list(groups.map(([unit, fs]) => `${plural(fs.length, "filing")} in ${unit}`))}.`,
    impact: "The raw numbers cannot be compared side by side.", handling: "Every amount was converted to rupees first. The original number and unit are kept with each filing.",
    limitation: "Conversion trusts the unit written on each filing.", evidence: groups.flatMap(([, fs]) => fs.map((f) => f.key)), years: [],
  }];
};

const revenueMovements: Rule = ({ periods }) =>
  periods.flatMap((p): Issue[] => {
    const change = p.revenueChange;
    if (!change || change.pct === null || !p.revenue) return [];
    const { pct } = change;
    if (pct > config.notableFallPct && pct < config.notableRisePct) return [];
    const review = pct <= config.reviewFallPct || pct >= config.reviewRisePct;
    const before = periods.find((q) => q.fy === change.from)!.revenue!;
    const basis = change.kind === "yoy" ? "the year before" : `${fyLabel(change.from)}, the previous year with accounts`;
    return [{
      id: `movement:${p.fy}`, ruleId: "large-revenue-change", group: "financial", severity: review ? "warning" : "info", status: review ? "review_required" : "informational",
      title: `Revenue ${pct < 0 ? "fell" : "rose"} ${percent(Math.abs(pct))} in ${fyLabel(p.fy)}`,
      what: `It went from ${inr(before.paise)} in ${fyLabel(change.from)} to ${inr(p.revenue.paise)}, measured against ${basis}.${pct >= config.reviewRisePct ? " The percentage is this large because the earlier figure is so small, so it says little about growth." : ""}`,
      impact: review ? "It dominates any growth figure that includes this year." : "It is a large change for one year.",
      handling: "Both figures are shown exactly as filed.", limitation: "The filings do not give a reason. A large change is not proof of an error.",
      evidence: change.evidence, years: [change.from, p.fy],
    }];
  });

/** A year far below or above both neighbours that would fit if its number were in another unit. */
const unitScale: Rule = ({ filings, periods }) => {
  const { outlierFactor, fitFactor } = config.unitCheck;
  const ratio = (a: number, b: number) => Math.max(a / b, b / a);
  return periods.flatMap((p, i): Issue[] => {
    const before = periods[i - 1]?.revenue;
    const after = periods[i + 1]?.revenue;
    if (!p.revenue || !before || !after || !p.chosen) return [];
    if ([p.revenue, before, after].some((m) => m.paise <= 0)) return [];
    const current = p.revenue;
    const neighbours = [before.paise, after.paise];
    if (!neighbours.every((n) => ratio(current.paise, n) >= outlierFactor)) return [];
    const fit = ([["rupees", 1], ["lakhs", 1e5], ["crores", 1e7]] as const)
      .find(([unit, factor]) => unit !== parseUnit(current.rawUnit) && neighbours.every((n) => ratio(current.rawAmount * factor * 100, n) <= fitFactor));
    if (!fit) return [];
    const [unit, factor] = fit;
    const filing = byKey(filings, p.chosen);
    return [{
      id: `unit:${p.fy}`, ruleId: "unit-worth-checking", group: "financial", severity: "critical", status: "review_required",
      title: `Check the unit on the ${fyLabel(p.fy)} accounts`,
      what: `${filing.id} says ${current.rawAmount} ${current.rawUnit}, which is ${inr(current.paise)}. The years on either side are ${inr(before.paise)} and ${inr(after.paise)}. The same number in ${unit} would be ${inr(current.rawAmount * factor * 100)}, which falls in line with them.`,
      impact: "If the unit is wrong, this year and the changes into and out of it are wrong too.",
      handling: "The figure is shown as filed and nothing was corrected.",
      limitation: "This is a question to ask, not a finding. Revenue may really have dropped for a year. Check the original document.",
      evidence: [filing.key], years: [p.fy],
    }];
  });
};

const unusualFigures: Rule = ({ periods }) =>
  periods.flatMap((p): Issue[] => {
    const common = { group: "financial", status: "review_required", severity: "warning", evidence: p.evidence, years: [p.fy], handling: "The figure is shown as filed." } satisfies Partial<Issue>;
    const found: Issue[] = [];
    if (p.revenue && p.revenue.paise < 0) found.push({ ...common, id: `negative:${p.fy}`, ruleId: "negative-revenue", title: `Revenue is negative in ${fyLabel(p.fy)}`, what: `The filing gives ${inr(p.revenue.paise)}.`, impact: "Margin and growth cannot be worked out from it.", limitation: "It may be a reversal or a typing error. The filing does not say." });
    if (p.marginPct !== null && (p.marginPct < config.marginReview.min || p.marginPct > config.marginReview.max)) found.push({ ...common, id: `margin:${p.fy}`, ruleId: "unusual-margin", title: `Profit margin of ${percent(p.marginPct)} in ${fyLabel(p.fy)}`, what: `That is outside the ${config.marginReview.min}% to ${config.marginReview.max}% range this report treats as usual.`, impact: "Profit and revenue for the year may not be like for like.", limitation: "Some businesses do have margins outside this range." });
    return found;
  });

const turnedToLoss: Rule = ({ periods }) =>
  periods.flatMap((p): Issue[] => {
    const change = p.profitChange;
    const before = change && periods.find((q) => q.fy === change.from)!.profit;
    if (!change || !before || !p.profit || before.paise < 0 || p.profit.paise >= 0) return [];
    return [{
      id: `loss:${p.fy}`, ruleId: "profit-to-loss", group: "financial", severity: "info", status: "informational",
      title: `Profit turned into a loss in ${fyLabel(p.fy)}`, what: `${fyLabel(change.from)} showed a profit of ${inr(before.paise)}. ${fyLabel(p.fy)} showed a loss of ${inr(-p.profit.paise)}.`,
      impact: "The direction of the business’s result changed.", handling: "Both figures are shown as filed.", limitation: "The filings do not give a reason.",
      evidence: change.evidence, years: [change.from, p.fy],
    }];
  });

const shortFirstYear: Rule = ({ filings, periods }) => {
  const start = filings.find((f) => f.detail.kind === "incorporation" && f.status === "used" && f.filed);
  const first = periods[0];
  if (!start || !first?.revenue || start.filed! <= `${first.fy}-04-30` || start.filed! > `${first.fy + 1}-03-31`) return [];
  return [{
    id: "short-first-year", ruleId: "short-first-year", group: "financial", severity: "info", status: "informational",
    title: `${fyLabel(first.fy)} was probably not a full year`, what: `Incorporation was filed on ${longDate(start.filed!)}, after the financial year began on 1 April.`,
    impact: "Growth into the second year may look larger than it was.", handling: "The figures are shown as filed, without adjustment.",
    limitation: "The file gives a filing date, not the day trading began.", evidence: [start.key, ...first.evidence], years: [first.fy],
  }];
};

const idNumber = (f: Filing) => Number(/(\d+)$/.exec(f.id)?.[1] ?? NaN);

const loanOrder: Rule = ({ filings }) => {
  const dated = filings.filter((f) => f.status === "used" && f.filed);
  const loanKey = (f: Filing) => ((f.detail.kind === "loan_registered" || f.detail.kind === "loan_repaid") && f.detail.lender && f.detail.amount ? `${f.detail.amount.paise}|${f.detail.lender}` : null);
  const registrations = groupBy(dated.filter((f) => f.detail.kind === "loan_registered"), loanKey);
  const numbered = dated.filter((f) => !Number.isNaN(idNumber(f))).sort((a, b) => idNumber(a) - idNumber(b));
  return dated.flatMap((repaid): Issue[] => {
    const r = repaid.detail;
    if (r.kind !== "loan_repaid" || !r.lender || !r.amount) return [];
    const same = registrations.get(loanKey(repaid)) ?? [];
    const registered = same[0];
    if (!registered || same.some((f) => f.filed! <= repaid.filed!)) return [];
    // Filing IDs usually rise over time, so the neighbours hint at when this one was really filed.
    const n = idNumber(repaid);
    const before = numbered.findLast((f) => idNumber(f) < n);
    const after = numbered.find((f) => idNumber(f) > n);
    const outOfPlace = before && after && (repaid.filed! < before.filed! || repaid.filed! > after.filed!);
    return [{
      id: `loan:${repaid.key}`, ruleId: "loan-filing-order", group: "chronology", severity: "warning", status: "review_required",
      title: "A loan repayment is dated before the loan",
      what: `Repayment of ${inr(r.amount.paise)} to ${r.lender} was filed on ${longDate(repaid.filed!)}. A loan of the same amount from the same lender was registered on ${longDate(registered.filed!)}.${outOfPlace ? ` By its number, ${repaid.id} sits between ${before.id} (${longDate(before.filed!)}) and ${after.id} (${longDate(after.filed!)}), so its own date looks out of place.` : ""}`,
      impact: "The file cannot tell you whether this loan is still owed.", handling: "Both filings are shown on the dates given. Nothing was reordered.",
      limitation: "These are filing dates, not the dates money moved. They could also be two separate loans.",
      evidence: [repaid.key, registered.key, ...(outOfPlace ? [before.key, after.key] : [])], years: [],
    }];
  });
};

const earlyFilings: Rule = ({ filings }) =>
  filings.filter((f) => f.detail.kind === "accounts" && f.filed && f.fy !== null && f.filed <= `${f.fy + 1}-03-31` && f.status !== "duplicate").map((f) => ({
    id: `early:${f.key}`, ruleId: "accounts-before-year-end", group: "chronology", severity: "warning", status: "review_required",
    title: `${f.id} was filed before its year ended`, what: `It covers ${fyLabel(f.fy!)} but was filed on ${longDate(f.filed!)}.`,
    impact: "The date or the year may be wrong.", handling: "Both are shown as filed.", limitation: "The file does not explain it.", evidence: [f.key], years: [f.fy!],
  }));

const missingReturns: Rule = ({ filings, periods }) => {
  const returns = filings.filter((f) => f.detail.kind === "annual_return" && f.fy !== null);
  const covered = new Set(returns.map((f) => f.fy));
  const gaps = periods.filter((p) => !covered.has(p.fy)).map((p) => p.fy);
  if (!returns.length || !gaps.length) return [];
  return [{
    id: "missing-returns", ruleId: "missing-annual-returns", group: "record", severity: "info", status: "informational",
    title: `Shareholder numbers are known for only ${returns.length} of ${periods.length} years`, what: `There is no annual return in this file for ${list(gaps.map(fyLabel))}.`,
    impact: "You cannot tell when shareholders joined or left in between.", handling: "Only the reported counts are shown. Nothing was filled in.",
    limitation: "The returns may exist but not be in this file.", evidence: returns.map((f) => f.key), years: gaps,
  }];
};

/** Every rule is independent. Add one here to add a check. */
export const rules: Rule[] = [unitScale, conflicts, loanOrder, missingYears, revenueMovements, unusualFigures, earlyFilings, turnedToLoss, shortFirstYear, duplicates, revisions, mixedUnits, missingReturns];

const SEVERITY_ORDER = { critical: 0, warning: 1, info: 2 };
const STATUS_ORDER = { review_required: 0, resolved: 1, informational: 2 };

export function findIssues(input: RuleInput, ingestIssues: Issue[] = []): Issue[] {
  return [...ingestIssues, ...rules.flatMap((rule) => rule(input))]
    .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
}
