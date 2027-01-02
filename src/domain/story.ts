import { compare } from "./analytics";
import { config } from "./config";
import { sameDecimal } from "./decimal";
import { count, fyLabel, inr, list, longDate, percent, plural, times } from "./format";
import type { Change, Filing, Issue, Money, Period, Statement, Story, TimelineEvent } from "./types";

const upDown = (pct: number) => (pct === 0 ? "unchanged" : `${pct > 0 ? "up" : "down"} ${percent(Math.abs(pct))}`);

export function describeChange(change: Change): string {
  const against = change.kind === "yoy" ? `on ${fyLabel(change.from)}` : `on ${fyLabel(change.from)}, the previous year with accounts`;
  if (change.pct !== null && change.pct >= config.reviewRisePct) return `${times(change.pct)} the ${fyLabel(change.from)} figure`;
  if (change.pct !== null) return change.pct === 0 ? `unchanged from ${fyLabel(change.from)}` : `${upDown(change.pct)} ${against}`;
  return change.diffPaise === 0 ? `unchanged from ${fyLabel(change.from)}` : `${change.diffPaise > 0 ? "up" : "down"} ${inr(Math.abs(change.diffPaise))} ${against}`;
}

export const profitPhrase = (paise: number) => (paise < 0 ? `a loss of ${inr(-paise)}` : paise === 0 ? "no profit or loss" : `a profit of ${inr(paise)}`);

const isUsed = (f: Filing) => f.status === "used";

/** A few items by name, or a count when there are too many to read. */
const few = (items: string[], many: (n: number) => string) => (items.length <= 3 ? items : [many(items.length)]);

/** Every sentence is a template over resolved figures, and carries the filings that support it. */
export function buildStory(filings: Filing[], periods: Period[], issues: Issue[]): Story {
  const statements: Statement[] = [];
  // In filing order, so the text does not depend on how the file is sorted.
  const used = filings.filter(isUsed).sort((a, b) => (a.filed ?? "9999").localeCompare(b.filed ?? "9999") || a.position - b.position);
  const withRevenue = periods.filter((p) => p.revenue);
  const withProfit = periods.filter((p) => p.profit);
  const first = withRevenue[0];
  const latest = withRevenue.at(-1);
  const inDoubt = periods.filter((p) => issues.some((i) => i.ruleId === "unit-worth-checking" && i.years[0] === p.fy));
  const doubtful = inDoubt[0];
  const accountsYears = periods.filter((p) => p.status !== "missing").length;

  const start = used.find((f) => f.detail.kind === "incorporation");
  if (start?.detail.kind === "incorporation") {
    const { directors, capital } = start.detail;
    const extras = [directors.length && `${plural(directors.length, "director")} (${list(directors)})`, capital && `${inr(capital.paise)} of capital`].filter(Boolean) as string[];
    statements.push({ title: "How it started", text: `The company’s incorporation was filed${start.filed ? ` on ${longDate(start.filed)}` : ""}${extras.length ? `, with ${list(extras)}` : ""}.`, evidence: [start.key] });
  }

  if (first && latest && first !== latest) {
    const beforeDoubt = doubtful && withRevenue.findLast((p) => p.fy < doubtful.fy);
    const points = [...new Set([first, beforeDoubt, latest])].filter((p) => p !== undefined);
    statements.push({
      title: "Revenue",
      text: `The accounts report revenue of ${list(points.map((p) => `${inr(p.revenue!.paise)} in ${fyLabel(p.fy)}`))}.`,
      evidence: points.map((p) => p.chosen!),
    });
  }

  const losses = withProfit.filter((p) => p.profit!.paise < 0);
  if (withProfit.length > 1) {
    const rest = withProfit.length - losses.length;
    const counted = withProfit.length === accountsYears ? "with accounts" : "with a usable profit figure";
    statements.push({
      title: "Profit and loss",
      text: !losses.length ? `None of the ${withProfit.length} years ${counted} shows a loss.`
        : `It reported a loss in ${list(few(losses.map((p) => `${fyLabel(p.fy)} (${inr(-p.profit!.paise)})`), (n) => `${n} years`))}. ${rest ? `The other ${plural(rest, "year")} ${counted} ${rest === 1 ? "shows" : "show"} no loss.` : `No year ${counted} shows a profit.`}`,
      evidence: (losses.length ? losses : withProfit).map((p) => p.chosen!),
    });
  }

  const shares = used.filter((f) => f.detail.kind === "share_allotment");
  const loans = used.filter((f) => f.detail.kind === "loan_registered");
  const left = used.filter((f) => f.detail.kind === "director_left");
  const joined = used.filter((f) => f.detail.kind === "director_joined");
  const name = (f: Filing) => ("name" in f.detail && f.detail.name) || "a director";
  const events = [
    ...few(shares.map((f) => (f.detail.kind === "share_allotment" && f.detail.raised ? `${inr(f.detail.raised.paise)} raised by issuing shares` : "a share issue")), (n) => `${n} share issues`),
    ...few(loans.map((f) => (f.detail.kind === "loan_registered" && f.detail.amount ? `a loan of ${inr(f.detail.amount.paise)}${f.detail.lender ? ` from ${f.detail.lender}` : ""}` : "a loan")), (n) => `${n} loans`),
    ...few(left.map((f) => `${name(f)} leaving the board`), (n) => `${n} directors leaving`),
    ...few(joined.map((f) => `${name(f)} joining the board`), (n) => `${n} directors joining`),
  ];
  if (events.length) statements.push({ title: "Main events", text: `The filings record ${list(events)}.`, evidence: [shares, loans, left, joined].flatMap((group) => (group.length <= 3 ? group.map((f) => f.key) : [])) });

  // The latest figures and anything to verify have their own places in the overview, so they are not repeated here.
  if (!periods.some((p) => p.revenue || p.profit)) {
    statements.push({ title: "Read with care", text: filings.length ? "The file has no usable accounts, so revenue and profit are not shown." : "The file lists no filings, so nothing can be said about this company.", evidence: [], caution: true });
  }

  let headline = filings.length ? "No yearly figures are available in these filings." : "This file contains no filings.";
  if (first && latest) {
    headline = first === latest
      ? `Reported revenue was ${inr(latest.revenue!.paise)} in ${fyLabel(latest.fy)}, the only year with ${accountsYears === 1 ? "accounts" : "a usable revenue figure"}.`
      : `Reported revenue went from ${inr(first.revenue!.paise)} to ${inr(latest.revenue!.paise)} in ${latest.fy - first.fy} years${inDoubt.length === 1 ? ", but one year in between needs verification" : inDoubt.length ? `, but ${inDoubt.length} years in between need verification` : ""}.`;
  }
  return { headline, statements };
}

/** For a latest year whose comparison year is in doubt, a second comparison with the year before that. */
export function steadierComparison(periods: Period[], issues: Issue[]): Change | null {
  const latest = periods.findLast((p) => p.revenue);
  const doubtful = issues.find((i) => i.ruleId === "unit-worth-checking" && i.years[0] === latest?.revenueChange?.from);
  if (!latest || !doubtful) return null;
  const inDoubt = new Set(issues.flatMap((i) => (i.ruleId === "unit-worth-checking" ? i.years : [])));
  const earlier = periods.findLast((p) => p.revenue && p.fy < doubtful.years[0]! && !inDoubt.has(p.fy));
  return earlier ? compare(earlier, latest, "revenue") : null;
}

/** The amount exactly as filed, with its own unit. */
export const asFiled = (m: Money) => `${sameDecimal(m.written, String(m.rawAmount)) ? m.rawAmount.toLocaleString("en-IN", { maximumFractionDigits: 20 }) : m.written} ${m.rawUnit}`;

/** How a comparison may be described, so that a gap or a doubtful year is never read as plain growth. */
export function describeBasis(change: Change, periods: Period[], flagged: number[]): { kind: "consecutive" | "previous_available" | "chosen"; label: string; review: number[] } {
  const previous = periods.find((p) => p.fy === change.to)?.revenueChange?.from === change.from;
  const kind = change.kind === "yoy" ? "consecutive" : previous ? "previous_available" : "chosen";
  const label = { consecutive: "Year on year", previous_available: "Previous available year", chosen: "Earlier year, not year on year" }[kind];
  return { kind, label, review: flagged.filter((fy) => fy === change.from || fy === change.to) };
}

function accountsText(f: Filing): string {
  if (f.detail.kind !== "accounts") return "";
  const { revenue, profit } = f.detail;
  const first = revenue ? `Revenue was ${inr(revenue.paise)}.` : "Revenue is unavailable.";
  const second = !profit ? "Profit is unavailable." : profit.paise < 0 ? `It reported a loss of ${inr(-profit.paise)}.` : profit.paise === 0 ? "It reported no profit or loss." : `It reported a profit of ${inr(profit.paise)}.`;
  return `${first} ${second}`;
}

function describe(f: Filing): { title: string; text: string } {
  const d = f.detail;
  switch (d.kind) {
    case "incorporation": return { title: "Company incorporated", text: `${d.directors.length ? `First directors: ${list(d.directors)}.` : "Directors are not listed."}${d.capital ? ` Capital of ${inr(d.capital.paise)}.` : ""}` };
    case "accounts": return { title: `${d.revised ? "Revised accounts" : "Accounts"}${f.fy !== null ? ` for ${fyLabel(f.fy)}` : ""}`, text: accountsText(f) };
    case "annual_return": return { title: `Annual return${f.fy !== null ? ` for ${fyLabel(f.fy)}` : ""}`, text: d.shareholders === null ? "The number of shareholders is unavailable." : `${plural(d.shareholders, "shareholder")} reported.` };
    case "share_allotment": return { title: "New shares issued", text: `${d.shares === null ? "The number of shares is unavailable" : `${count(d.shares)} shares`}${d.raised ? `, raising ${inr(d.raised.paise)}` : ""}.` };
    case "loan_registered": return { title: "Loan registered", text: `${d.amount ? inr(d.amount.paise) : "Amount unavailable"}${d.lender ? ` from ${d.lender}` : ""}.` };
    case "loan_repaid": return { title: "Loan repayment filed", text: `${d.amount ? inr(d.amount.paise) : "Amount unavailable"}${d.lender ? ` to ${d.lender}` : ""}.` };
    case "director_joined": return { title: "Director joined", text: `${d.name ?? "Name unavailable"}.` };
    case "director_left": return { title: "Director left", text: `${d.name ?? "Name unavailable"}.` };
    case "unknown": return { title: f.form, text: "This type of filing is not recognised, so it was not interpreted. Open it to see the record." };
  }
}

export function buildTimeline(filings: Filing[], periods: Period[], issues: Issue[]): TimelineEvent[] {
  const review = new Set(issues.filter((i) => ["unit-worth-checking", "loan-filing-order", "loan-date-possible", "accounts-before-year-end", "future-date"].includes(i.ruleId)).map((i) => i.evidence[0]));
  const calculated = (f: Filing) => {
    const change = f.detail.kind === "accounts" ? periods.find((p) => p.chosen === f.key)?.revenueChange : null;
    return change ? `Revenue is ${describeChange(change)}.` : null;
  };
  const status = new Map(filings.map((f) => [f.key, f.status]));
  const events: TimelineEvent[] = filings.filter((f) => f.status !== "duplicate" && f.status !== "invalid").map((f) => ({
    key: f.key, date: f.filed, kind: f.detail.kind, fy: f.fy, ...describe(f), calculated: calculated(f),
    evidence: [f.key, ...f.related.filter((key) => status.get(key) === "duplicate")],
    tag: review.has(f.key) ? "Needs verification" : f.status === "conflict" ? "Records disagree" : f.status === "superseded" ? "Later revised" : f.status === "matching" ? "Same figures as another filing" : null,
  }));
  const order = (e: TimelineEvent) => e.date ?? "9999";
  return events.sort((a, b) => order(a).localeCompare(order(b)));
}
