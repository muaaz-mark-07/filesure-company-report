import { groupBy } from "./groupBy";
import { fyLabel } from "./format";
import type { Change, Filing, Period } from "./types";

type Metric = "revenue" | "profit";

export function marginPct(revenuePaise: number | undefined, profitPaise: number | undefined): number | null {
  if (revenuePaise === undefined || profitPaise === undefined || revenuePaise <= 0) return null;
  return (profitPaise / revenuePaise) * 100;
}

/** Compares two periods. Returns null unless both have the metric. */
export function compare(from: Period, to: Period, metric: Metric): Change | null {
  const before = from[metric];
  const after = to[metric];
  if (!before || !after) return null;
  const diffPaise = after.paise - before.paise;
  let pctUnavailable: string | null = null;
  if (metric === "profit") pctUnavailable = "Profit can be negative, so only the rupee change is shown.";
  else if (before.paise === 0) pctUnavailable = `Revenue for ${fyLabel(from.fy)} was zero, so a percentage cannot be worked out.`;
  else if (before.paise < 0) pctUnavailable = `Revenue for ${fyLabel(from.fy)} was negative, so a percentage would mislead.`;
  return {
    kind: to.fy - from.fy === 1 ? "yoy" : "previous_available",
    from: from.fy, to: to.fy, diffPaise, pctUnavailable,
    pct: pctUnavailable ? null : (diffPaise / before.paise) * 100,
    formula: metric === "revenue" ? "(current revenue − earlier revenue) ÷ earlier revenue × 100" : "current profit − earlier profit",
    evidence: [from.chosen, to.chosen].filter((k): k is string => k !== null),
  };
}

/** One period per financial year from first to last, including years with no accounts. */
export function buildPeriods(filings: Filing[]): Period[] {
  const accounts = filings.filter((f) => f.detail.kind === "accounts" && f.fy !== null);
  if (!accounts.length) return [];
  const byYear = groupBy(accounts, (f) => f.fy!);
  const years = [...byYear.keys()];
  const periods: Period[] = [];
  for (let fy = Math.min(...years); fy <= Math.max(...years); fy++) {
    const group = byYear.get(fy) ?? [];
    const chosen = group.find((f) => f.status === "used");
    const unusable = !chosen && group.some((f) => f.status === "excluded");
    const detail = chosen?.detail.kind === "accounts" ? chosen.detail : null;
    const period: Period = {
      fy, status: chosen ? "reported" : unusable ? "unusable" : group.length ? "conflict" : "missing",
      revenue: detail?.revenue ?? null, profit: detail?.profit ?? null,
      marginPct: marginPct(detail?.revenue?.paise, detail?.profit?.paise),
      revenueChange: null, profitChange: null,
      chosen: chosen?.key ?? null, evidence: group.map((f) => f.key),
      revisionApplied: group.some((f) => f.status === "superseded"),
    };
    const previous = (metric: Metric) => periods.findLast((p) => p[metric]);
    const beforeRevenue = previous("revenue");
    const beforeProfit = previous("profit");
    if (beforeRevenue) period.revenueChange = compare(beforeRevenue, period, "revenue");
    if (beforeProfit) period.profitChange = compare(beforeProfit, period, "profit");
    periods.push(period);
  }
  return periods;
}
