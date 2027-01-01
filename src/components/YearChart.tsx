import { useId, useState, type CSSProperties } from "react";
import { fyLabel, fyShort, inr, percent } from "../domain/format";
import { describeBasis, describeChange, profitPhrase } from "../domain/story";
import type { Period } from "../domain/types";
import { Text } from "./Text";
import { useEvidence } from "./evidenceContext";

export type Metric = "revenue" | "profit" | "margin";

const TITLES: Record<Metric, string> = { revenue: "Revenue", profit: "Profit or loss", margin: "Profit margin" };
const valueOf = (p: Period, metric: Metric) => (metric === "margin" ? p.marginPct : p[metric]?.paise ?? null);
const upper = (text: string) => text.replace(/^./, (c) => c.toUpperCase());

/** Round tick values that cover the data and always include zero. */
function ticksFor(values: number[], target: number): number[] {
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const rough = (max - min || 100) / target;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * magnitude).find((s) => s >= rough)!;
  const ticks: number[] = [];
  for (let i = Math.floor(min / step); i <= Math.ceil(max / step); i++) ticks.push(i * step);
  return ticks;
}

interface Props { periods: Period[]; metric: Metric; flagged: number[]; height: number; selected?: number; onSelect: (fy: number) => void }

export function YearChart({ periods, metric, flagged, height, selected, onSelect }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const titleId = useId();
  const { byKey } = useEvidence();
  const format = (value: number) => (metric === "margin" ? percent(value) : inr(value));
  const ticks = ticksFor(periods.flatMap((p) => valueOf(p, metric) ?? []), metric === "revenue" ? 4 : 3);
  const low = ticks[0]!;
  const span = ticks.at(-1)! - low;
  const y = (value: number) => ((value - low) / span) * 100;
  const zero = y(0);
  const lastWithValue = periods.findLast((p) => valueOf(p, metric) !== null)?.fy;

  const describe = (p: Period) => {
    const value = valueOf(p, metric);
    if (value === null) return p.status === "missing" ? "No accounts available" : p.status === "conflict" ? "Records disagree, so no figure is shown" : "Unavailable";
    return metric === "profit" ? upper(profitPhrase(value).replace(/^a /, "")) : format(value);
  };

  return (
    <figure className={`chart ${metric}`} aria-labelledby={titleId} style={{ "--years": periods.length } as CSSProperties}>
      <figcaption id={titleId}>{TITLES[metric]} by financial year</figcaption>
      <div className="chart-scroll" tabIndex={periods.length > 12 ? 0 : undefined}>
        <div className="chart-plot" style={{ height }}>
          <div className="chart-grid" aria-hidden="true">
            {ticks.map((t) => <div key={t} className={t === 0 ? "tick zero" : "tick"} style={{ bottom: `${y(t)}%` }}><span>{metric === "margin" ? `${t}%`.replace("-", "−") : inr(t)}</span></div>)}
          </div>
          <div className="chart-columns" onMouseLeave={() => setActive(null)}>
            {periods.map((p, i) => {
              const value = valueOf(p, metric);
              const review = flagged.includes(p.fy);
              const change = metric === "revenue" ? p.revenueChange : metric === "profit" ? p.profitChange : null;
              const top = value === null ? 0 : Math.max(y(value), zero);
              return (
                <button
                  key={p.fy} type="button" aria-pressed={selected === undefined ? undefined : selected === p.fy}
                  aria-label={`${fyLabel(p.fy)}: ${describe(p)}${review ? ". Needs verification" : ""}${p.chosen ? `. Source ${byKey.get(p.chosen)?.id}` : ""}. Show this year`}
                  className={`column${value === null ? " gap" : ""}${review ? " review" : ""}`}
                  onMouseEnter={() => setActive(p.fy)} onFocus={() => setActive(p.fy)} onBlur={() => setActive(null)}
                  onKeyDown={(e) => { if (e.key === "Escape") setActive(null); }} onClick={() => onSelect(p.fy)}
                >
                  {value !== null && <span className={value < 0 ? "bar loss" : "bar"} style={{ bottom: `${Math.min(y(value), zero)}%`, height: `max(2px, ${Math.abs(y(value) - zero)}%)` }} />}
                  {value !== null && p.fy === lastWithValue && <span className="bar-label end" style={{ bottom: `${top}%` }}>{format(value)}</span>}
                  {value !== null && review && p.fy !== lastWithValue && metric === "revenue" && <span className="bar-label narrow" style={{ bottom: `${top}%` }}>{format(value)}</span>}
                  {value === null && <span className="gap-label" aria-hidden="true">No figure</span>}
                  {active === p.fy && (
                    <span className={`tip ${i < periods.length / 3 ? "from-left" : i >= (periods.length * 2) / 3 ? "from-right" : ""}`} aria-hidden="true">
                      <strong>{describe(p)}</strong>
                      <span>{fyLabel(p.fy)}</span>
                      {change && <span><Text>{upper(describeChange(change))}</Text></span>}
                      {change && <span>{describeBasis(change, periods, flagged).label}{describeBasis(change, periods, flagged).review.length > 0 && ", with a year that needs verification"}</span>}
                      {p.chosen && <span>Source: {byKey.get(p.chosen)?.id}</span>}
                      {review && <span>Needs verification</span>}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="chart-years" aria-hidden="true">
          {periods.map((p) => <span key={p.fy} className={selected === p.fy ? "selected" : undefined}><span className="century">{String(p.fy).slice(0, 2)}</span>{fyShort(p.fy).slice(2)}</span>)}
        </div>
      </div>
    </figure>
  );
}
