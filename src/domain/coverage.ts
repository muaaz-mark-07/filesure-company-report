import { fyLabel, list, plural } from "./format";
import { linkLoans } from "./loans";
import { RULE_INFO } from "./ruleInfo";
import type { Assessment, Coverage, CoverageRow, Filing, Issue, Period } from "./types";

const isNumber = (fy: number | null): fy is number => fy !== null;
const has = (n: number) => (n === 1 ? "has" : "have");
const years = (fys: number[]) => (fys.length <= 8 ? list(fys.map(fyLabel)) : `${fys.length} years between ${fyLabel(fys[0]!)} and ${fyLabel(fys.at(-1)!)}`);

/** Which years have a usable shareholder count, out of the years this file covers. */
export function returnCoverage(filings: Filing[], periods: Period[]) {
  const returns = filings.filter((f) => f.detail.kind === "annual_return" && f.status !== "invalid");
  const usable = returns.filter((f) => f.status === "used" && f.fy !== null && f.detail.kind === "annual_return" && f.detail.shareholders !== null);
  const covered = [...new Set(usable.map((f) => f.fy).filter(isNumber))].sort((a, b) => a - b);
  const span = periods.length ? periods.map((p) => p.fy) : covered.length ? Array.from({ length: covered.at(-1)! - covered[0]! + 1 }, (_, i) => covered[0]! + i) : [];
  const expected = [...new Set([...span, ...covered])].sort((a, b) => a - b);
  const known = new Set(covered);
  return { returns, usable, covered, years: expected, gaps: expected.filter((fy) => !known.has(fy)) };
}

/** A record that was supplied but adds nothing to the report. */
const isUnusable = (f: Filing) =>
  f.status === "invalid" || f.status === "conflict" || (f.status === "used" && f.detail.kind === "accounts" && (f.fy === null || (!f.detail.revenue && !f.detail.profit)));

/** What the file does and does not hold. “None” here means none supplied, never a value of zero. */
export function buildCoverage(filings: Filing[], periods: Period[]): Coverage {
  const ofKind = (...kinds: string[]) => filings.filter((f) => f.status !== "invalid" && kinds.includes(f.detail.kind));
  const keys = (fs: Filing[]) => fs.map((f) => f.key);

  const accounts = ofKind("accounts");
  const fyWhere = (test: (p: Period) => boolean) => periods.filter(test).map((p) => p.fy);
  const missing = fyWhere((p) => p.status === "missing");
  const disagree = fyWhere((p) => p.status === "conflict");
  const incomplete = fyWhere((p) => p.status === "reported" && (!p.revenue || !p.profit));
  const full = fyWhere((p) => Boolean(p.revenue && p.profit));
  const zero = fyWhere((p) => p.revenue?.paise === 0 || p.profit?.paise === 0);
  const accountsRow: CoverageRow = {
    id: "accounts", label: "Accounts", records: accounts.length, evidence: keys(accounts), gaps: [...missing, ...disagree, ...incomplete].sort((a, b) => a - b),
    state: !accounts.length ? "none" : periods.length && full.length === periods.length ? "complete" : "partial",
    summary: !accounts.length ? "No accounts were supplied, so revenue and profit are unknown, not zero."
      : !periods.length ? "No accounts filing has a readable financial year, so none can be used."
        : [`${full.length} of ${plural(periods.length, "year")} ${has(full.length)} revenue and profit.`,
          missing.length && `No accounts for ${years(missing)}.`, disagree.length && `Records disagree for ${years(disagree)}.`,
          incomplete.length && `Revenue or profit is unavailable for ${years(incomplete)}.`, zero.length && `${years(zero)} ${zero.length === 1 ? "reports" : "report"} a figure of zero, which is a filed value and not a gap.`].filter(Boolean).join(" "),
  };

  const r = returnCoverage(filings, periods);
  const returnsRow: CoverageRow = {
    id: "returns", label: "Annual returns", records: r.returns.length, evidence: keys(r.returns), gaps: r.gaps,
    state: !r.returns.length ? "none" : r.covered.length && !r.gaps.length ? "complete" : "partial",
    summary: !r.returns.length ? "No annual returns were supplied, so shareholder numbers are unknown."
      : !r.covered.length ? "No annual return gives both a year and a shareholder count that can be read."
        : `${r.covered.length} of ${plural(r.years.length, "year")} ${has(r.covered.length)} a shareholder count.${r.gaps.length ? ` None for ${years(r.gaps)}.` : ""}`,
  };

  const joined = ofKind("director_joined");
  const left = ofKind("director_left");
  const first = filings.filter((f) => f.status === "used" && f.detail.kind === "incorporation" && f.detail.directors.length);
  const directors = [...joined, ...left];
  const named = first.length ? " The incorporation filing names the first directors." : "";
  const directorsRow: CoverageRow = {
    id: "directors", label: "Director changes", records: directors.length, evidence: keys([...first, ...directors]), gaps: [], state: directors.length ? "recorded" : "none",
    summary: `${directors.length ? `${joined.length} joined and ${left.length} left, by filing count.` : "No director changes were supplied. That does not show there were none."}${named}`,
  };

  const loans = ofKind("loan_registered", "loan_repaid");
  const registered = loans.filter((f) => f.detail.kind === "loan_registered").length;
  const { linked } = linkLoans(filings);
  const loansRow: CoverageRow = {
    id: "loans", label: "Loans", records: loans.length, evidence: keys(loans), gaps: [], state: loans.length ? "recorded" : "none",
    summary: !loans.length ? "No loan filings were supplied. That does not show there were no loans."
      : `${plural(registered, "registration")} and ${plural(loans.length - registered, "repayment")}. ${linked.length ? `${plural(linked.length, "repayment")} ${linked.length === 1 ? "is" : "are"} linked to a registration by a stated loan reference.` : "No stated loan reference links a repayment to a registration."}`,
  };

  const unknown = ofKind("unknown");
  const types = [...new Set(unknown.map((f) => f.form))];
  const unknownRow: CoverageRow = {
    id: "unknown", label: "Unknown filing types", records: unknown.length, evidence: keys(unknown), gaps: [], state: unknown.length ? "attention" : "clear",
    summary: unknown.length ? `Not interpreted: ${types.length <= 4 ? list(types) : `${types.length} types`}.` : "Every filing type was recognised.",
  };
  const unusable = filings.filter(isUnusable);
  const unusableRow: CoverageRow = {
    id: "unusable", label: "Unusable records", records: unusable.length, evidence: keys(unusable), gaps: [], state: unusable.length ? "attention" : "clear",
    summary: unusable.length ? "Supplied, but unreadable, contradictory or without a usable figure and year. Kept in the filing list." : "Every record could be read.",
  };
  const rows = [accountsRow, returnsRow, directorsRow, loansRow, unknownRow, unusableRow];
  // With no records there is nothing to call clear.
  return { rows: filings.length ? rows : rows.map((row) => ({ ...row, state: "none" as const, summary: "No records supplied." })) };
}

/** One honest sentence on how far the checks could go. Silence is only called clean when everything was there to check. */
export function assess(filings: Filing[], periods: Period[], issues: Issue[], coverage: Coverage): Assessment {
  const total = plural(filings.length, "record");
  if (!filings.length) return { state: "no_records", title: "No records supplied", text: "The file is valid, but its list of filings is empty. Nothing was checked, so this is not a clean result." };
  if (!filings.some((f) => f.status === "used" && !isUnusable(f))) {
    return { state: "unusable", title: "Records supplied, but none could be used", text: `The file holds ${total}. None could be read or interpreted, so there is no company history to check. ${filings.length === 1 ? "It is" : "They are"} listed under Filings.` };
  }
  if (!periods.some((p) => p.revenue || p.profit)) {
    const supplied = coverage.rows.find((row) => row.id === "accounts")!.records;
    return { state: "no_accounts", title: "No accounts available", text: `${supplied ? `The file has ${plural(supplied, "accounts filing")}, but no usable figures` : "The file has no accounts filings"}. The other filings were checked. Revenue, profit and growth could not be.` };
  }
  const gaps = coverage.rows.some((row) => row.state === "partial" || row.state === "attention" || (row.id === "returns" && row.state === "none"))
    || issues.some((i) => RULE_INFO[i.ruleId].label === "Data unavailable");
  if (gaps) return { state: "partial", title: "Partly assessed", text: `${total} checked, but some information is missing or could not be used. Nothing missing was counted as zero.` };
  if (issues.length) return { state: "assessed", title: "Assessed", text: `${total} checked. An unusual figure is not treated as an error.` };
  return { state: "clear", title: "Assessed, with no observations", text: `${total} checked, and no check raised anything. This does not prove the filings are correct.` };
}
