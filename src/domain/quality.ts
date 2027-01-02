import { groupBy } from "./groupBy";
import { config } from "./config";
import { count, fyLabel, inr, list, longDate, percent, plural, times } from "./format";
import { returnCoverage } from "./coverage";
import { linkLoans } from "./loans";
import { isTwoWayDate, parseDate, parseUnit, SUPPORTED_UNITS, toMoney } from "./normalize";
import { identicalUnderOtherIds } from "./resolve";
import type { Filing, Issue, Period } from "./types";

export interface RuleInput {
  filings: Filing[];
  periods: Period[];
  /** The day of reading, when known. Without it no date is called a future date. */
  today?: string;
}
type Rule = (input: RuleInput) => Issue[];

const byKey = (filings: Filing[], key: string) => filings.find((f) => f.key === key)!;

const duplicates: Rule = ({ filings }) =>
  filings.filter((f) => f.status === "duplicate").map((f) => {
    const original = byKey(filings, f.related[0]!);
    const dates = original.filedRaw === f.filedRaw ? "" : ` The dates are written differently (${original.filedRaw} and ${f.filedRaw}) but are the same day.`;
    const other = f.match === "equivalent" && !dates ? " They are written slightly differently, but say the same." : "";
    return {
      id: `duplicate:${f.key}`, ruleId: "duplicate-record", group: "record", severity: "info", status: "resolved",
      title: `${f.id} appears twice`, summary: "The same filing was supplied twice.", what: `Records ${original.position} and ${f.position} have the same ID and the same content.${dates}${other}`,
      impact: "Counting both would double that filing’s figures.", handling: "Counted it once. Both records stay in the filing list.",
      limitation: "The file does not say why the record was repeated.", evidence: [original.key, f.key], years: f.fy === null ? [] : [f.fy],
    };
  });

const conflicts: Rule = ({ filings }) =>
  [...groupBy(filings.filter((f) => f.status === "conflict"), (f) => [f.key, ...f.related.filter((key) => byKey(filings, key).status === "conflict")].sort().join("|"))].map(([id, group]) => ({
    id: `conflict:${id}`, ruleId: "conflicting-records", group: "record", severity: "critical", status: "review_required",
    title: `${list([...new Set(group.map((f) => f.id))])} ${new Set(group.map((f) => f.id)).size === 1 ? "has records that disagree" : "disagree"}`,
    summary: "Records that should match say different things, so none is used.", what: group[0]!.statusReason, impact: "The file gives more than one answer for the same thing.", handling: "No version was picked. All of them stay in the filing list.",
    limitation: "The file does not say which version is right.", next: "Open the records, compare them, and check which one matches the original document.", evidence: group.map((f) => f.key), years: [...new Set(group.flatMap((f) => f.fy ?? []))],
  }));

const revisions: Rule = ({ filings, periods }) =>
  periods.filter((p) => p.revisionApplied && p.chosen).flatMap((p) => {
    const chosen = byKey(filings, p.chosen!);
    return filings.filter((f) => f.status === "superseded" && f.fy === p.fy).map((old): Issue => {
      const was = old.detail.kind === "accounts" ? old.detail : null;
      const same = was?.revenue?.paise === p.revenue!.paise && was.profit?.paise === p.profit!.paise;
      const figures = same ? "Both give the same revenue and profit." : was?.revenue && was.profit ? `Revenue went from ${inr(was.revenue.paise)} to ${inr(p.revenue!.paise)} and profit from ${inr(was.profit.paise)} to ${inr(p.profit!.paise)}.` : "The first version’s figures could not be read.";
      return {
        id: `revision:${old.key}`, ruleId: "revision-applied", group: "record", severity: "info", status: "resolved",
        title: `${fyLabel(p.fy)} accounts were revised`, summary: `The report uses the revised filing, ${chosen.id}, instead of ${old.id}.`, what: `${old.id} was followed by ${chosen.id}. ${figures}`,
        impact: same ? "The year has two versions, which agree on these figures." : "The two versions give different figures for one year.", handling: `Used the later filing because it is marked “Revised”. ${old.id} stays in the filing list.`,
        limitation: "The filing does not explain the revision.", evidence: [old.key, chosen.key], years: [p.fy],
      };
    });
  });

/** Different records, same year, same revenue and profit. Either gives the same answer, so the year keeps its figures. */
const sameFigures: Rule = ({ filings, periods }) =>
  filings.filter((f) => f.status === "matching").map((f) => {
    const chosen = byKey(filings, periods.find((p) => p.fy === f.fy)!.chosen!);
    return {
      id: `same:${f.key}`, ruleId: "same-figures", group: "record", severity: "info", status: "resolved",
      title: chosen.id === f.id ? `Two versions of ${f.id} give the same figures` : `${chosen.id} and ${f.id} give the same figures for ${fyLabel(f.fy!)}`,
      summary: "Two records cover one year and agree on revenue and profit.", what: f.statusReason, impact: "Counting both would double the year’s figures.",
      handling: "Used the figures once. Both records stay in the filing list, and neither was merged into the other.", limitation: "The file does not say whether they are one filing supplied twice.",
      next: `Compare ${chosen.id === f.id ? `the two records for ${f.id}` : `${chosen.id} with ${f.id}`}.`, evidence: [chosen.key, f.key], years: [f.fy!],
    };
  });

/** Identical in everything but the ID. They may be two real events, so nothing is merged. */
const possibleDuplicates: Rule = ({ filings }) =>
  identicalUnderOtherIds(filings).map((group) => ({
    id: `possible-duplicate:${group[0]!.key}`, ruleId: "possible-duplicate", group: "record", severity: "warning", status: "review_required",
    title: `${group.length <= 3 ? list(group.map((f) => f.id)) : `${count(group.length)} filings`} may be the same filing`, summary: "They say exactly the same thing under different IDs.",
    what: `Each is a “${group[0]!.form}” filing with the same date and the same details. Only the ID differs.`, impact: "If they are one filing, this report shows one event more than once.",
    handling: "Kept them as separate filings. None was merged or removed.", limitation: "Two real events can look alike. The file does not say.", next: "Check both IDs against the original documents.",
    evidence: group.map((f) => f.key), years: [...new Set(group.flatMap((f) => f.fy ?? []))],
  }));

const returnsDisagree: Rule = ({ filings }) =>
  [...groupBy(filings.filter((f) => f.status === "used" && f.detail.kind === "annual_return"), (f) => f.fy!)].flatMap(([fy, group]): Issue[] => {
    const counts = [...new Set(group.map((f) => (f.detail as { shareholders: number }).shareholders))];
    if (counts.length < 2) return [];
    return [{
      id: `returns-disagree:${fy}`, ruleId: "returns-disagree", group: "record", severity: "warning", status: "review_required",
      title: `Annual returns disagree for ${fyLabel(fy)}`, summary: `They report ${list(counts.map(count))} shareholders.`, what: `${list(group.map((f) => f.id))} cover the same year but report ${list(counts.map(count))} shareholders.`,
      impact: "The file gives more than one answer for the same year.", handling: "Each count is shown with its own filing. None was picked.", limitation: "One may correct the other. The file does not say.",
      next: "Check which return is the final one.", evidence: group.map((f) => f.key), years: [fy],
    }];
  });

/** 05/04/2019 is 5 April here. Written month first it would be 4 May, so the choice is stated. */
const dayFirst: Rule = ({ filings }) => {
  const found = filings.filter((f) => f.filed && isTwoWayDate(f.filedRaw));
  if (!found.length) return [];
  const example = found[0]!;
  const [d, m, y] = example.filedRaw.split("/");
  return [{
    id: "date-day-first", ruleId: "date-day-first", group: "chronology", severity: "info", status: "resolved",
    title: `${plural(found.length, "filing date")} could be read two ways`, summary: `${example.filedRaw} was read as ${longDate(example.filed!)}, with the day first.`,
    what: `With the month first, ${example.filedRaw} would be ${longDate(parseDate(`${m}/${d}/${y}`)!)}. ${found.length > 1 ? `The same applies to ${plural(found.length - 1, "other date")}.` : ""}`.trim(),
    impact: "The order of events could differ.", handling: "Read it day first, as dates are usually written in India. The original text is kept.", limitation: "The file does not say which way it writes dates.",
    evidence: found.map((f) => f.key), years: [],
  }];
};

const futureDates: Rule = ({ filings, today }) =>
  filings.filter((f) => today && f.filed && f.filed > today && f.status !== "duplicate").map((f) => ({
    id: `future:${f.key}`, ruleId: "future-date", group: "chronology", severity: "warning", status: "review_required",
    title: `${f.id} has a filing date in the future`, summary: `It is dated ${longDate(f.filed!)}.`, what: `It is dated ${longDate(f.filed!)}, which had not arrived when this page was opened.`,
    impact: "The date may be wrong.", handling: "The date is shown as filed. Nothing was moved.", limitation: "The clock on this device may also be wrong.", next: "Check the filing date in the original document.", evidence: [f.key], years: f.fy === null ? [] : [f.fy],
  }));

const beforeIncorporation: Rule = ({ filings }) => {
  const start = filings.filter((f) => f.detail.kind === "incorporation" && f.status === "used" && f.filed).sort((a, b) => a.filed!.localeCompare(b.filed!))[0];
  if (!start) return [];
  const early = filings.filter((f) => f !== start && !["duplicate", "invalid"].includes(f.status) && ((f.filed && f.filed < start.filed!) || (f.fy !== null && `${f.fy + 1}-03-31` < start.filed!)));
  if (!early.length) return [];
  return [{
    id: "before-incorporation", ruleId: "before-incorporation", group: "chronology", severity: "warning", status: "review_required",
    title: `${plural(early.length, "filing")} ${early.length === 1 ? "belongs" : "belong"} to a time before incorporation was filed`, summary: `Incorporation was filed on ${longDate(start.filed!)}.`,
    what: `${early.length <= 3 ? list(early.map((f) => f.id)) : count(early.length)} ${early.length === 1 ? "was" : "were"} filed before that date, or ${early.length === 1 ? "covers" : "cover"} a year that had already ended.`,
    impact: "A company normally has no filings before it exists.", handling: "All dates and years are shown as filed.", limitation: "The incorporation filing may be a later copy. The file does not say.",
    next: "Check these dates in the original documents.", evidence: [start.key, ...early.map((f) => f.key)], years: [...new Set(early.flatMap((f) => f.fy ?? []))].sort((a, b) => a - b),
  }];
};

const missingYears: Rule = ({ periods }) =>
  periods.filter((p) => p.status === "missing").map((p) => ({
    id: `missing:${p.fy}`, ruleId: "missing-year", group: "financial", severity: "warning", status: "review_required",
    title: `No accounts for ${fyLabel(p.fy)}`, summary: "The file has accounts before and after this year, but none for it.", what: "The file has accounts before and after this year, but none for it.",
    next: "Ask the company for this year’s accounts.",
    impact: "Growth cannot be followed year by year across the gap.", handling: "Left the year blank, not zero.",
    limitation: "The accounts may still have been filed, just not included here.",
    // The nearest accounts on each side are what show that there is a gap.
    evidence: [periods.findLast((q) => q.fy < p.fy && q.evidence.length), periods.find((q) => q.fy > p.fy && q.evidence.length)].flatMap((q) => (q ? [q.chosen ?? q.evidence[0]!] : [])), years: [p.fy],
  }));

const mixedUnits: Rule = ({ filings, periods }) => {
  const used = filings.filter((f) => periods.some((p) => p.chosen === f.key));
  const unitOf = (f: Filing) => (f.detail.kind === "accounts" ? parseUnit((f.detail.revenue ?? f.detail.profit)?.rawUnit) : null);
  const groups = [...groupBy(used.filter((f) => unitOf(f)), (f) => unitOf(f)!)];
  if (groups.length < 2) return [];
  return [{
    id: "mixed-units", ruleId: "mixed-units", group: "financial", severity: "info", status: "resolved",
    title: `Accounts are stated in ${groups.length} different units`, summary: `The accounts use ${list(groups.map(([unit]) => unit))}.`, what: `${list(groups.map(([unit, fs]) => `${plural(fs.length, "filing")} in ${unit}`))}.`,
    impact: "The raw numbers cannot be compared directly.", handling: "Converted every amount to rupees. The original number and unit are kept.",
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
      title: pct >= config.reviewRisePct ? `Revenue in ${fyLabel(p.fy)} was ${times(pct)} the ${fyLabel(change.from)} figure` : `Revenue ${pct < 0 ? "fell" : "rose"} ${percent(Math.abs(pct))} in ${fyLabel(p.fy)}`,
      summary: `It went from ${inr(before.paise)} in ${fyLabel(change.from)} to ${inr(p.revenue.paise)}.`,
      what: `The change is ${percent(pct, true)}, measured against ${basis}.${pct >= config.reviewRisePct ? " It is this large only because the earlier figure is so small." : ""}`,
      impact: review ? "It dominates any growth figure that includes this year." : "It is a large change for one year.",
      handling: "Kept both figures as filed.", limitation: "The filings give no reason. A large change is not proof of an error.",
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
    // A what-if amount, used only to decide whether to ask the question.
    const fit = SUPPORTED_UNITS.filter((unit) => unit !== parseUnit(current.rawUnit)).map((unit) => ({ unit, money: toMoney(current.written, unit) }))
      .find(({ money }) => money && neighbours.every((n) => ratio(money.paise, n) <= fitFactor));
    if (!fit?.money) return [];
    const filing = byKey(filings, p.chosen);
    return [{
      id: `unit:${p.fy}`, ruleId: "unit-worth-checking", group: "financial", severity: "critical", status: "review_required",
      title: `Check the ${fyLabel(p.fy)} revenue unit`,
      summary: `${filing.id} reports ${inr(current.paise)}. The years on either side report ${inr(before.paise)} and ${inr(after.paise)}.`,
      what: `The filing gives revenue as ${current.written} ${current.rawUnit}, much ${current.paise < before.paise ? "less" : "more"} than in the years around it. A different unit could explain that, but the filing does not confirm one.`,
      hypothetical: `If the same number were in ${fit.unit}, it would be ${inr(fit.money.paise)}, closer to the years around it. This is not a corrected figure and is not used anywhere.`,
      impact: "The changes into and out of this year depend on it.",
      handling: "Kept the filed figure. Nothing was corrected.",
      limitation: "Do not assume the unit is wrong. Revenue may have changed for one year.",
      next: `Compare the unit in ${filing.id} with the original accounts for the year.`,
      evidence: [filing.key], years: [p.fy],
    }];
  });
};

const unusualFigures: Rule = ({ periods }) =>
  periods.flatMap((p): Issue[] => {
    const common = { group: "financial", status: "review_required", severity: "warning", evidence: p.evidence, years: [p.fy], handling: "The figure is shown as filed." } satisfies Partial<Issue>;
    const found: Issue[] = [];
    if (p.revenue && p.revenue.paise < 0) found.push({ ...common, id: `negative:${p.fy}`, ruleId: "negative-revenue", title: `Revenue is negative in ${fyLabel(p.fy)}`, summary: `The filing gives ${inr(p.revenue.paise)}.`, next: "Check the sign in the original accounts.", what: `The filing gives ${inr(p.revenue.paise)}.`, impact: "Margin and growth cannot be worked out from it.", limitation: "It may be a reversal or a typing error. The filing does not say." });
    if (p.marginPct !== null && (p.marginPct < config.marginReview.min || p.marginPct > config.marginReview.max)) found.push({ ...common, id: `margin:${p.fy}`, ruleId: "unusual-margin", title: `Profit margin of ${percent(p.marginPct)} in ${fyLabel(p.fy)}`, summary: "Profit is unusually large or small next to revenue.", what: `That is outside the ${config.marginReview.min}% to ${config.marginReview.max}% range this report treats as usual.`, impact: "Profit and revenue for the year may not be like for like.", limitation: "Some businesses do have margins outside this range." });
    return found;
  });

const turnedToLoss: Rule = ({ periods }) =>
  periods.flatMap((p): Issue[] => {
    const change = p.profitChange;
    const before = change && periods.find((q) => q.fy === change.from)!.profit;
    if (!change || !before || !p.profit || before.paise < 0 || p.profit.paise >= 0) return [];
    return [{
      id: `loss:${p.fy}`, ruleId: "profit-to-loss", group: "financial", severity: "info", status: "informational",
      title: `Profit turned into a loss in ${fyLabel(p.fy)}`, summary: `A profit of ${inr(before.paise)} in ${fyLabel(change.from)} became a loss of ${inr(-p.profit.paise)}.`, what: `A profit of ${inr(before.paise)} in ${fyLabel(change.from)} became a loss of ${inr(-p.profit.paise)}.`,
      impact: "The direction of the business’s result changed.", handling: "Kept both figures as filed.", limitation: "The filings do not give a reason.",
      evidence: change.evidence, years: [change.from, p.fy],
    }];
  });

const shortFirstYear: Rule = ({ filings, periods }) => {
  const start = filings.find((f) => f.detail.kind === "incorporation" && f.status === "used" && f.filed);
  const first = periods[0];
  if (!start || !first?.revenue || start.filed! <= `${first.fy}-04-30` || start.filed! > `${first.fy + 1}-03-31`) return [];
  return [{
    id: "short-first-year", ruleId: "short-first-year", group: "financial", severity: "info", status: "informational",
    title: `${fyLabel(first.fy)} was probably not a full year`, summary: "Incorporation was filed after the financial year had begun.", what: `Incorporation was filed on ${longDate(start.filed!)}, after the financial year began on 1 April.`,
    impact: "Growth into the second year may look larger than it was.", handling: "Kept the figures as filed, without adjustment.",
    limitation: "The file gives a filing date, not the day trading began.", evidence: [start.key, ...first.evidence], years: [first.fy],
  }];
};

const LOAN_DATES = "Filing dates are not the dates money moved.";

const describeLoan = (f: Filing) => {
  const d = f.detail as Extract<Filing["detail"], { kind: "loan_registered" | "loan_repaid" }>;
  return `${d.amount ? inr(d.amount.paise) : "an unreadable amount"}${d.lender ? ` ${d.kind === "loan_repaid" ? "to" : "from"} ${d.lender}` : ""}`;
};

/** Both filings state the same loan reference, so they can be compared. Filing ID numbers are never used. */
const loanOrder: Rule = ({ filings }) =>
  linkLoans(filings).linked.flatMap(({ repaid, registrations }): Issue[] => {
    const dated = registrations.filter((f) => f.filed).sort((a, b) => a.filed!.localeCompare(b.filed!));
    const registered = dated[0];
    if (!repaid.filed || !registered || dated.length < registrations.length || registered.filed! <= repaid.filed) return [];
    const { reference } = repaid.detail as { reference: string };
    return [{
      id: `loan:${repaid.key}`, ruleId: "loan-filing-order", group: "chronology", severity: "warning", status: "review_required",
      title: "A loan repayment was filed before its registration",
      summary: `${repaid.id} (repayment) has an earlier filing date than ${registered.id} (registration).`,
      next: "Check the dates of the loan itself in the original documents.",
      what: `${repaid.id} and ${registered.id} both state ${reference.replace("_", " ")}. The repayment was filed on ${longDate(repaid.filed)} and the registration on ${longDate(registered.filed!)}.`,
      impact: "The filing order does not match the usual order for one loan.", handling: "Both filings are shown on their own filing dates. Nothing was reordered.",
      limitation: `Do not assume the loan was repaid before it was taken. ${LOAN_DATES}`, evidence: [repaid.key, ...registrations.map((f) => f.key)], years: [],
    }];
  });

/** Two filings look alike but nothing links them. It says only what the dates show. */
const loanPossible: Rule = ({ filings }) =>
  linkLoans(filings).possible.map(({ repaid, registrations }) => {
    const only = registrations.length === 1 ? registrations[0]! : null;
    return {
      id: `loan-possible:${repaid.key}`, ruleId: "loan-date-possible", group: "chronology", severity: "warning", status: "review_required",
      title: "Possible date discrepancy in the loan filings",
      summary: `A repayment was filed before ${only ? "a registration" : "registrations"} with the same lender and amount. Nothing in the file links them.`,
      next: "Look for a loan or charge reference in the original documents.",
      what: `${repaid.id}, a repayment of ${describeLoan(repaid)}, was filed on ${longDate(repaid.filed!)}. ${only ? `${only.id}, a registration, was filed on ${longDate(only.filed!)}.` : `${registrations.length} registrations with the same lender and amount were all filed later.`} No loan reference connects them.`,
      impact: "If they are the same loan, the filing order is unusual.",
      handling: "Kept them as separate filings. No link was made.",
      limitation: `Do not assume these are the same loan. ${LOAN_DATES}`,
      evidence: [repaid.key, ...registrations.map((f) => f.key)], years: [],
    };
  });

const loansUnlinked: Rule = ({ filings }) => {
  const { unlinked } = linkLoans(filings);
  if (!unlinked.length) return [];
  const registered = unlinked.filter((f) => f.detail.kind === "loan_registered").length;
  const parts = [registered && plural(registered, "registration"), unlinked.length - registered && plural(unlinked.length - registered, "repayment")].filter((part) => typeof part === "string");
  return [{
    id: "loans-unlinked", ruleId: "loans-unlinked", group: "record", severity: "info", status: "informational",
    title: `${plural(unlinked.length, "loan filing")} cannot be matched to another`, summary: "They share no loan reference with any other filing.", what: `${list(parts)} ${unlinked.length === 1 ? "has" : "have"} no loan reference shared with another filing.`,
    impact: "The file cannot show which repayment belongs to which loan, or what is still owed.", handling: "Each is shown as a separate filing. None was paired by lender or amount.",
    limitation: "Do not assume that a registration without a repayment is unpaid, or that matching amounts are the same loan.", evidence: unlinked.map((f) => f.key), years: [],
  }];
};

const earlyFilings: Rule = ({ filings }) =>
  filings.filter((f) => f.detail.kind === "accounts" && f.filed && f.fy !== null && f.filed <= `${f.fy + 1}-03-31` && f.status !== "duplicate").map((f) => ({
    id: `early:${f.key}`, ruleId: "accounts-before-year-end", group: "chronology", severity: "warning", status: "review_required",
    title: `${f.id} was filed before its year ended`, summary: `It covers ${fyLabel(f.fy!)} but was filed on ${longDate(f.filed!)}.`, next: "Check the filing date and the year in the original document.", what: `It covers ${fyLabel(f.fy!)} but was filed on ${longDate(f.filed!)}.`,
    impact: "The date or the year may be wrong.", handling: "Both are shown as filed.", limitation: "The file does not explain it.", evidence: [f.key], years: [f.fy!],
  }));

const missingReturns: Rule = ({ filings, periods }) => {
  // An empty file is reported as such, not as a file with one thing missing.
  if (!filings.some((f) => f.status !== "invalid")) return [];
  const { returns, usable, covered, years, gaps } = returnCoverage(filings, periods);
  const common = { id: "missing-returns", ruleId: "missing-annual-returns", group: "record", severity: "info", status: "informational", years: gaps } satisfies Partial<Issue>;
  if (!covered.length) {
    return [{
      ...common, title: "Shareholder numbers are unavailable", summary: "No annual return in the file gives a usable shareholder count.",
      what: returns.length ? `The file has ${plural(returns.length, "annual return")}, but none gives both a year and a shareholder count that can be read.` : "The file contains no annual returns.",
      impact: "You cannot tell how many shareholders the company had in any year.", handling: "No shareholder count is shown, and none was estimated.",
      limitation: "Do not assume there were no shareholders or that returns were not filed. They may exist outside this file.", evidence: returns.map((f) => f.key),
    }];
  }
  if (!gaps.length) return [];
  return [{
    ...common, title: `Shareholder numbers are known for only ${covered.length} of ${years.length} years`,
    summary: `No usable annual return covers the other ${plural(gaps.length, "year")}.`, next: "Ask the company for the annual returns of those years.",
    what: `There is no usable annual return in this file for ${gaps.length <= 8 ? list(gaps.map(fyLabel)) : `${gaps.length} years between ${fyLabel(gaps[0]!)} and ${fyLabel(gaps.at(-1)!)}`}.`,
    impact: "You cannot tell when the number changed.", handling: "Showed only the reported counts. Nothing was filled in.",
    limitation: "The returns may still have been filed, just not included here.", evidence: usable.map((f) => f.key),
  }];
};

/** One observation per unrecognised type, so a long file stays readable. */
const unknownForms: Rule = ({ filings }) =>
  [...groupBy(filings.filter((f) => f.detail.kind === "unknown" && f.status !== "invalid" && f.status !== "duplicate"), (f) => f.form)].map(([form, group]) => {
    const financial = group.some((f) => ["revenue", "profit"].some((name) => name in (f.raw as object)));
    return {
      id: `unknown-form:${form}`, ruleId: "unknown-form", group: "record", severity: "warning", status: "review_required",
      title: `The filing type “${form}” is not recognised`,
      summary: `${group.length === 1 ? "One filing was" : `${count(group.length)} filings were`} kept as filed, but not interpreted.`, next: "Open the original record and read it yourself.",
      what: `${group.length <= 3 ? list(group.map((f) => f.id)) : count(group.length)} ${group.length === 1 ? "has" : "filings have"} a type this application cannot interpret.${financial ? " It includes revenue or profit fields, which were not used." : ""}`,
      impact: "It may hold something important that this report does not mention.", handling: "It is kept exactly as filed, under its original type, in the timeline and the filing list. Nothing in it was interpreted.",
      limitation: "Do not assume the filing is wrong or unimportant. Open it to read the original record.", evidence: group.map((f) => f.key), years: [...new Set(group.flatMap((f) => f.fy ?? []))].sort(),
    };
  });

/** Every rule is independent. Add one here to add a check. */
export const rules: Rule[] = [unitScale, conflicts, returnsDisagree, possibleDuplicates, futureDates, beforeIncorporation, dayFirst, sameFigures, loanOrder, loanPossible, loansUnlinked, missingYears, revenueMovements, unusualFigures, earlyFilings, turnedToLoss, shortFirstYear, duplicates, revisions, mixedUnits, missingReturns, unknownForms];

const SEVERITY_ORDER = { critical: 0, warning: 1, info: 2 };
const STATUS_ORDER = { review_required: 0, resolved: 1, informational: 2 };

export function findIssues(input: RuleInput, ingestIssues: Issue[] = []): Issue[] {
  const found = [...ingestIssues, ...rules.flatMap((rule) => rule(input))];
  // A movement into or out of a year with a doubtful unit can only be read once the unit is settled.
  for (const unit of found.filter((i) => i.ruleId === "unit-worth-checking")) {
    for (const i of found) if (i.ruleId === "large-revenue-change" && i.years.includes(unit.years[0]!)) Object.assign(i, { related: unit.id, next: `Settle the ${fyLabel(unit.years[0]!)} unit first. This movement uses that year.` });
  }
  return found
    .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
}
