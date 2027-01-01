import { compare } from "./analytics";
import { config } from "./config";
import { count, fyLabel, inr, list, longDate, percent, plural } from "./format";
import type { Change, Filing, Issue, Period, Statement, Story, TimelineEvent } from "./types";

const upDown = (pct: number) => (pct === 0 ? "unchanged" : `${pct > 0 ? "up" : "down"} ${percent(Math.abs(pct))}`);

export function describeChange(change: Change): string {
  const against = change.kind === "yoy" ? `on ${fyLabel(change.from)}` : `on ${fyLabel(change.from)}, the previous year with accounts`;
  if (change.pct !== null && change.pct >= config.reviewRisePct) return `about ${count(Math.round(change.pct / 100 + 1))} times the ${fyLabel(change.from)} figure`;
  if (change.pct !== null) return change.pct === 0 ? `unchanged from ${fyLabel(change.from)}` : `${upDown(change.pct)} ${against}`;
  return change.diffPaise === 0 ? `unchanged from ${fyLabel(change.from)}` : `${change.diffPaise > 0 ? "up" : "down"} ${inr(Math.abs(change.diffPaise))} ${against}`;
}

export const profitPhrase = (paise: number) => (paise < 0 ? `a loss of ${inr(-paise)}` : paise === 0 ? "no profit or loss" : `a profit of ${inr(paise)}`);

const isUsed = (f: Filing) => f.status === "used";

/** Every sentence is a template over resolved figures, and carries the filings that support it. */
export function buildStory(filings: Filing[], periods: Period[], issues: Issue[]): Story {
  const statements: Statement[] = [];
  const used = filings.filter(isUsed);
  const withRevenue = periods.filter((p) => p.revenue);
  const first = withRevenue[0];
  const latest = withRevenue.at(-1);
  const unitIssue = issues.find((i) => i.ruleId === "unit-worth-checking");
  const doubtful = unitIssue && periods.find((p) => p.fy === unitIssue.years[0]);

  const start = used.find((f) => f.detail.kind === "incorporation");
  if (start?.detail.kind === "incorporation") {
    const { directors, capital } = start.detail;
    const extras = [directors.length && `${plural(directors.length, "director")} (${list(directors)})`, capital && `${inr(capital.paise)} of capital`].filter(Boolean) as string[];
    statements.push({ text: `The company’s incorporation was filed${start.filed ? ` on ${longDate(start.filed)}` : ""}${extras.length ? `, with ${list(extras)}` : ""}.`, evidence: [start.key] });
  }

  if (first && latest && first !== latest) {
    const losses = periods.filter((p) => p.profit && p.profit.paise < 0);
    const known = periods.filter((p) => p.profit);
    statements.push({
      text: `Reported revenue was ${inr(first.revenue!.paise)} in ${fyLabel(first.fy)} and ${inr(latest.revenue!.paise)} in ${fyLabel(latest.fy)}. ${losses.length ? `It made a loss in ${losses.length} of the ${known.length} years with accounts: ${list(losses.map((p) => fyLabel(p.fy)))}.` : known.length ? "No year with accounts shows a loss." : ""}`.trim(),
      evidence: [...new Set([first.chosen!, latest.chosen!, ...losses.map((p) => p.chosen!)])],
    });
  }

  if (doubtful?.revenue) {
    const around = doubtful.revenueChange;
    statements.push({
      caution: true,
      text: `${fyLabel(doubtful.fy)} needs checking. Its accounts say revenue was ${inr(doubtful.revenue.paise)}${around?.pct != null ? `, ${describeChange(around)}` : ""}, and the next year says ${inr(periods.find((p) => p.fy === doubtful.fy + 1)!.revenue!.paise)}. The filing may use the wrong unit, so check it before relying on that year.`,
      evidence: [doubtful.chosen!],
    });
  }

  const allotments = used.filter((f) => f.detail.kind === "share_allotment");
  const loans = used.filter((f) => f.detail.kind === "loan_registered");
  const money = [
    ...allotments.map((f) => (f.detail.kind === "share_allotment" && f.detail.raised ? `raised ${inr(f.detail.raised.paise)} by issuing shares` : "")),
    ...loans.map((f) => (f.detail.kind === "loan_registered" && f.detail.amount ? `registered a loan of ${inr(f.detail.amount.paise)}${f.detail.lender ? ` from ${f.detail.lender}` : ""}` : "")),
  ].filter(Boolean);
  if (money.length && money.length <= 3) statements.push({ text: `Along the way it ${list(money)}.`, evidence: [...allotments, ...loans].map((f) => f.key) });

  const missing = periods.filter((p) => p.status === "missing");
  if (missing.length) statements.push({ text: `There are no accounts in the file for ${missing.length > 3 ? `${missing.length} of the years in between` : list(missing.map((p) => fyLabel(p.fy)))}.`, evidence: [], caution: true });
  if (!withRevenue.length) statements.push({ text: "The file has no usable accounts, so revenue and profit are not shown.", evidence: [], caution: true });

  let headline = "No yearly figures are available in these filings.";
  if (first && latest) {
    headline = first === latest
      ? `Revenue of ${inr(latest.revenue!.paise)} in ${fyLabel(latest.fy)}, the only year with accounts.`
      : `Yearly revenue went from ${inr(first.revenue!.paise)} to ${inr(latest.revenue!.paise)} in ${latest.fy - first.fy} years${doubtful ? ", but one year in between needs checking" : ""}.`;
  }
  return { headline, statements };
}

/** For a latest year whose comparison year is in doubt, a second comparison with the year before that. */
export function steadierComparison(periods: Period[], issues: Issue[]): Change | null {
  const latest = periods.findLast((p) => p.revenue);
  const doubtful = issues.find((i) => i.ruleId === "unit-worth-checking" && i.years[0] === latest?.revenueChange?.from);
  if (!latest || !doubtful) return null;
  const earlier = periods.findLast((p) => p.revenue && p.fy < doubtful.years[0]!);
  return earlier ? compare(earlier, latest, "revenue") : null;
}

function accountsText(f: Filing, period: Period | undefined): string {
  if (f.detail.kind !== "accounts") return "";
  const { revenue, profit } = f.detail;
  const change = period?.chosen === f.key ? period.revenueChange : null;
  const first = revenue ? `Revenue was ${inr(revenue.paise)}${change ? `, ${describeChange(change)}` : ""}.` : "Revenue is unavailable.";
  const second = !profit ? "Profit is unavailable." : profit.paise < 0 ? `It reported a loss of ${inr(-profit.paise)}.` : profit.paise === 0 ? "It reported no profit or loss." : `It reported a profit of ${inr(profit.paise)}.`;
  return `${first} ${second}`;
}

function describe(f: Filing, period: Period | undefined): { title: string; text: string } {
  const d = f.detail;
  switch (d.kind) {
    case "incorporation": return { title: "Company incorporated", text: `${d.directors.length ? `First directors: ${list(d.directors)}.` : "Directors are not listed."}${d.capital ? ` Capital of ${inr(d.capital.paise)}.` : ""}` };
    case "accounts": return { title: `${d.revised ? "Revised accounts" : "Accounts"}${f.fy !== null ? ` for ${fyLabel(f.fy)}` : ""}`, text: accountsText(f, period) };
    case "annual_return": return { title: `Annual return${f.fy !== null ? ` for ${fyLabel(f.fy)}` : ""}`, text: d.shareholders === null ? "The number of shareholders is unavailable." : `${plural(d.shareholders, "shareholder")} reported.` };
    case "share_allotment": return { title: "New shares issued", text: `${d.shares === null ? "The number of shares is unavailable" : `${count(d.shares)} shares`}${d.raised ? `, raising ${inr(d.raised.paise)}` : ""}.` };
    case "loan_registered": return { title: "Loan registered", text: `${d.amount ? inr(d.amount.paise) : "Amount unavailable"}${d.lender ? ` from ${d.lender}` : ""}.` };
    case "loan_repaid": return { title: "Loan repayment filed", text: `${d.amount ? inr(d.amount.paise) : "Amount unavailable"}${d.lender ? ` to ${d.lender}` : ""}.` };
    case "director_joined": return { title: "Director joined", text: `${d.name ?? "Name unavailable"}.` };
    case "director_left": return { title: "Director left", text: `${d.name ?? "Name unavailable"}.` };
    case "unknown": return { title: f.form, text: "The report does not interpret this type of filing. Open it to see the record." };
  }
}

export function buildTimeline(filings: Filing[], periods: Period[], issues: Issue[]): TimelineEvent[] {
  const review = new Set(issues.filter((i) => ["unit-worth-checking", "loan-filing-order", "accounts-before-year-end"].includes(i.ruleId)).map((i) => i.evidence[0]));
  const events: TimelineEvent[] = filings.filter((f) => f.status !== "duplicate" && f.status !== "invalid").map((f) => ({
    key: f.key, date: f.filed, kind: f.detail.kind, fy: f.fy, ...describe(f, periods.find((p) => p.fy === f.fy)),
    evidence: [f.key, ...f.related.filter((key) => filings.some((g) => g.key === key && g.status === "duplicate"))],
    tag: review.has(f.key) ? "Needs checking" : f.status === "conflict" ? "Records disagree" : f.status === "superseded" ? "Later revised" : null,
  }));
  for (const p of periods.filter((q) => q.status === "missing")) {
    // Placed at the end of the calendar year in which accounts would normally arrive.
    events.push({ key: `missing:${p.fy}`, date: `${p.fy + 1}-12-31`, kind: "missing_accounts", fy: p.fy, title: `No accounts for ${fyLabel(p.fy)}`, text: "None are in this file, so the year is left blank.", evidence: [], tag: null });
  }
  const order = (e: TimelineEvent) => e.date ?? "9999";
  return events.sort((a, b) => order(a).localeCompare(order(b)));
}
