import { useId, useState, type CSSProperties } from "react";
import { describeChange, profitPhrase } from "../domain/story";
import { fyLabel, fyShort, inr } from "../domain/format";
import type { Period } from "../domain/types";
import { useEvidence } from "./Evidence";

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

interface Props { periods: Period[]; metric: "revenue" | "profit"; flagged: number[]; height: number }

export function YearChart({ periods, metric, flagged, height }: Props) {
  const { filings, open } = useEvidence();
  const [active, setActive] = useState<number | null>(null);
  const titleId = useId();
  const values = periods.flatMap((p) => p[metric]?.paise ?? []);
  const ticks = ticksFor(values, metric === "revenue" ? 4 : 3);
  const low = ticks[0]!;
  const span = ticks.at(-1)! - low;
  const y = (value: number) => ((value - low) / span) * 100;
  const zero = y(0);
  const lastWithValue = periods.findLast((p) => p[metric])?.fy;

  const describe = (p: Period) => {
    const m = p[metric];
    if (!m) return p.status === "missing" ? "No accounts in the file" : p.status === "conflict" ? "Records disagree, so no figure is shown" : "Unavailable";
    return metric === "revenue" ? inr(m.paise) : profitPhrase(m.paise).replace(/^a /, "").replace(/^./, (c) => c.toUpperCase());
  };

  return (
    <figure className="chart" aria-labelledby={titleId} style={{ "--years": periods.length } as CSSProperties}>
      <figcaption id={titleId}>{metric === "revenue" ? "Revenue by financial year" : "Profit or loss by financial year"}</figcaption>
      <div className="chart-scroll">
        <div className="chart-plot" style={{ height }}>
          <div className="chart-grid" aria-hidden="true">
            {ticks.map((t) => <div key={t} className={t === 0 ? "tick zero" : "tick"} style={{ bottom: `${y(t)}%` }}><span>{inr(t)}</span></div>)}
          </div>
          <div className="chart-columns" onMouseLeave={() => setActive(null)}>
            {periods.map((p, i) => {
              const m = p[metric];
              const check = flagged.includes(p.fy);
              const change = metric === "revenue" ? p.revenueChange : p.profitChange;
              const source = filings.find((f) => f.key === (p.chosen ?? p.evidence[0]));
              const top = m ? Math.max(y(m.paise), zero) : 0;
              const bar: CSSProperties = m ? { bottom: `${Math.min(y(m.paise), zero)}%`, height: `max(2px, ${Math.abs(y(m.paise) - zero)}%)` } : {};
              const label = `${fyLabel(p.fy)}: ${describe(p)}${check && m ? ". Needs checking" : ""}`;
              return (
                <button
                  key={p.fy} type="button" aria-label={`${label}${source ? `. Open filing ${source.id}` : ""}`} aria-disabled={!source}
                  className={`column${m ? "" : " gap"}${check ? " check" : ""}`}
                  onMouseEnter={() => setActive(p.fy)} onFocus={() => setActive(p.fy)} onBlur={() => setActive(null)}
                  onClick={() => source && open(source.id)}
                >
                  {m && <span className={`bar ${metric === "revenue" ? "revenue" : m.paise < 0 ? "loss" : "profit"}`} style={bar} />}
                  {m && p.fy === lastWithValue && <span className="bar-label end" style={{ bottom: `${top}%` }}>{inr(m.paise)}</span>}
                  {m && check && p.fy !== lastWithValue && metric === "revenue" && <span className="bar-label narrow" style={{ bottom: `${top}%` }}>{inr(m.paise)}</span>}
                  {active === p.fy && (
                    <span className={`tip ${i < periods.length / 3 ? "from-left" : i >= (periods.length * 2) / 3 ? "from-right" : ""}`}>
                      <strong>{describe(p)}</strong>
                      <span>{fyLabel(p.fy)}</span>
                      {m && change && <span>{describeChange(change).replace(/^./, (c) => c.toUpperCase())}</span>}
                      {m && check && <span>Needs checking</span>}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="chart-years" aria-hidden="true">{periods.map((p) => <span key={p.fy}><span className="century">{String(p.fy).slice(0, 2)}</span>{fyShort(p.fy).slice(2)}</span>)}</div>
      </div>
    </figure>
  );
}
