import { useState } from "react";
import { compare } from "../domain/analytics";
import { config } from "../domain/config";
import { findingsForYear } from "../domain/findings";
import { count, fyLabel, fyShort, inLakh, inr, inrFull, percent, times } from "../domain/format";
import { asFiled, describeBasis, profitPhrase } from "../domain/story";
import type { Change, Period, Report } from "../domain/types";
import { Sources } from "./Evidence";
import { useEvidence } from "./evidenceContext";
import { Icon } from "./Icon";
import { ChartKey } from "./ChartKey";
import { Section } from "./Section";
import { Term, Text } from "./Text";
import { YearChart, type Metric } from "./YearChart";

interface Props { report: Report; flagged: number[]; year: number; onYear: (fy: number) => void; onFinding: (id: string) => void }

const METRICS: [Metric, string][] = [["revenue", "Revenue"], ["profit", "Profit or loss"], ["margin", "Margin"]];

export function Financials({ report, flagged, year, onYear, onFinding }: Props) {
  const { periods } = report;
  const [metric, setMetric] = useState<Metric>("revenue");
  if (!periods.length) {
    return <Section id="financials" title="Financials" lead="Revenue, profit and margin for each financial year."><p className="empty">The file has no accounts filings with a readable financial year, so there are no figures to show.</p></Section>;
  }
  const period = periods.find((p) => p.fy === year)!;
  return (
    <Section id="financials" title="Financials" lead={<>Select a <Term name="year">financial year</Term> to see what was filed and how it was read.</>}>
      <div className="financial-grid">
        <div className="chart-side">
          <div className="segments" role="group" aria-label="Show in the chart">
            {METRICS.map(([id, label]) => <button key={id} type="button" aria-pressed={metric === id} onClick={() => setMetric(id)}>{label}</button>)}
          </div>
          <YearChart named periods={periods} flagged={flagged} selected={year} onSelect={onYear} metric={metric} height={220} />
          <ChartKey flagged={flagged} gaps={periods.some((p) => p.status !== "reported")} />
        </div>
        <YearPanel report={report} period={period} onYear={onYear} onFinding={onFinding} />
        {period.status === "reported" && <Compare key={year} periods={periods} flagged={flagged} period={period} />}
      </div>
      <FiguresTable periods={periods} flagged={flagged} year={year} onYear={onYear} />
    </Section>
  );
}

/** Explains a change in words, including what it is measured against and when a percentage would mislead. */
function changeSentence(change: Change, from: Period, to: Period): string {
  const size = `${change.diffPaise < 0 ? "fell" : change.diffPaise > 0 ? "rose" : "did not change"}${change.diffPaise ? ` by ${inr(Math.abs(change.diffPaise))}` : ""}`;
  const huge = change.pct !== null && change.pct >= config.reviewRisePct;
  const pct = huge ? `, to ${times(change.pct!)} the earlier figure,` : change.pct !== null && change.diffPaise ? ` (${percent(change.pct, true)})` : "";
  const basis = change.kind === "yoy" ? "" : ` These years are ${to.fy - from.fy} years apart, so this is not year-on-year growth.`;
  const small = huge ? ` A percentage would mislead here, because revenue for ${fyLabel(from.fy)} was only ${inr(from.revenue!.paise)}.` : "";
  return `Revenue ${size}${pct} from ${fyLabel(from.fy)}.${basis}${small}${change.pctUnavailable ? ` ${change.pctUnavailable}` : ""}`;
}

function YearPanel({ report, period: p, onYear, onFinding }: { report: Report; period: Period; onYear: (fy: number) => void; onFinding: (id: string) => void }) {
  const { periods, findings } = report;
  const { byKey } = useEvidence();
  const at = periods.indexOf(p);
  const replaced = p.evidence.map((key) => byKey.get(key)!).filter((f) => f.status === "superseded");
  const notes = findingsForYear(findings, p.fy);
  const status = p.status === "missing" ? "No accounts available" : p.status === "conflict" ? "Records disagree" : p.status === "unusable" ? "Figures unavailable" : p.revisionApplied ? "Revised figures" : "Original figures";

  return (
    <div id="year" className="year-panel" role="group" aria-labelledby="year-title">
      {/* The menu reads as the heading, so the year is not written twice. */}
      <h3 id="year-title" className="visually-hidden" aria-live="polite">{fyLabel(p.fy)}</h3>
      <div className="year-pick">
      <label><span className="visually-hidden">Financial year</span>
        <select value={p.fy} onChange={(e) => onYear(Number(e.target.value))}>{periods.map((q) => <option key={q.fy} value={q.fy}>{fyLabel(q.fy)}{q.status === "missing" ? " (no accounts)" : ""}</option>)}</select>
      </label>
        {([["back", "Previous year", -1], ["forward", "Next year", 1]] as const).map(([icon, label, step]) => (
          <button key={label} type="button" className="button square" aria-label={label} disabled={!periods[at + step]} onClick={() => onYear(periods[at + step]!.fy)}><Icon name={icon} /></button>
        ))}
      </div>
      <p className="year-status"><span className={p.status === "reported" ? "tag" : "tag review"}>{status}</span> <Sources keys={p.chosen ? [p.chosen] : p.evidence} /></p>

      {p.status !== "reported" ? (
        <p>{p.status === "missing" ? "No accounts filing is available for this year. It is left blank, not counted as zero, and nothing was estimated from the years around it." : p.status === "unusable" ? "An accounts filing covers this year, but its revenue and profit could not be read. Open the filing to see what it says." : "Several records cover this year and do not agree. None is used, so no figure is shown."}</p>
      ) : (
        <>
          <table className="readings">
            <thead><tr><th scope="col"><span className="visually-hidden">Measure</span></th><th scope="col">In the filing</th><th scope="col"><Term name="converted">Converted</Term></th></tr></thead>
            <tbody>
              {([["Revenue", p.revenue], [p.profit && p.profit.paise < 0 ? "Profit (a loss)" : "Profit", p.profit]] as const).map(([label, m]) => (
                <tr key={label}><th scope="row">{label}</th><td>{m ? asFiled(m) : "Unavailable"}</td><td>{m ? <>{inrFull(m.paise)}<small>{inr(m.paise)}</small></> : "Unavailable"}</td></tr>
              ))}
              <tr><th scope="row"><Term name="margin">Margin</Term></th><td>Not stated</td><td>{p.marginPct === null ? "Unavailable" : percent(p.marginPct)}<small><Term name="calculated">calculated</Term></small></td></tr>
            </tbody>
          </table>

          {replaced.map((f) => f.detail.kind === "accounts" && f.detail.revenue && f.detail.profit && p.revenue && p.profit && (
            <div key={f.key} className="revision">
              <h4>Original and revised figures</h4>
              <table className="readings">
                <thead><tr><th scope="col"><span className="visually-hidden">Measure</span></th><th scope="col">Original <Sources keys={[f.key]} /></th><th scope="col">Revised, used <Sources keys={[p.chosen!]} /></th></tr></thead>
                <tbody>
                  <tr><th scope="row">Revenue</th><td>{inr(f.detail.revenue.paise)}</td><td>{inr(p.revenue.paise)}</td></tr>
                  <tr><th scope="row">Profit</th><td>{inr(f.detail.profit.paise)}</td><td>{inr(p.profit.paise)}</td></tr>
                </tbody>
              </table>
              <p>The later filing is marked “Revised”, so its figures are used. It does not say why they changed.</p>
            </div>
          ))}

        </>
      )}
      {notes.length > 0 && <div className="year-notes"><h4>Observations about this year</h4><ul>{notes.map(({ issue, anchor }) => <li key={issue.id}><a href={`#${anchor}`} onClick={() => onFinding(issue.id)}><Text>{issue.title}</Text></a></li>)}</ul></div>}
    </div>
  );
}

function Compare({ periods, flagged, period: p }: { periods: Period[]; flagged: number[]; period: Period }) {
  const earlier = periods.filter((q) => q.fy < p.fy && q.revenue);
  const [against, setAgainst] = useState(earlier.at(-1)?.fy);
  const from = earlier.find((q) => q.fy === against);
  const change = from && compare(from, p, "revenue");
  const basis = change && describeBasis(change, periods, flagged);
  const profitChange = from && compare(from, p, "profit");
  return (
    <div className="compare">
      <h3>Compare revenue</h3>
      {from && change ? (
        <>
          <label className="inline-field">Compare with
            <select value={against} onChange={(e) => setAgainst(Number(e.target.value))}>{earlier.map((q) => <option key={q.fy} value={q.fy}>{fyLabel(q.fy)}</option>)}</select>
          </label>
          <p className="basis" aria-live="polite">
            <span className="tag">{basis!.label}</span>
            {basis!.review.length > 0 && <span className="tag review">Uses {basis!.review.map(fyLabel).join(" and ")}, which needs verification</span>}
          </p>
          <p aria-live="polite"><Text>{changeSentence(change, from, p)}</Text>{profitChange && <Text>{` The result went from ${profitPhrase(from.profit!.paise)} to ${profitPhrase(p.profit!.paise)}.`}</Text>} <Sources keys={change.evidence} /></p>
        </>
      ) : <p>{p.revenue ? "No earlier year has a revenue figure to compare with." : "Revenue is unavailable for this year."}</p>}
    </div>
  );
}

function FiguresTable({ periods, flagged, year, onYear }: { periods: Period[]; flagged: number[]; year: number; onYear: (fy: number) => void }) {
  const pick = (fy: number) => <a href="#year" aria-current={fy === year ? "true" : undefined} onClick={() => onYear(fy)}><span className="roomy">FY&nbsp;</span>{fyShort(fy)}</a>;
  return (
    <>
      <h3 className="table-title">All years in one table</h3>
      <p className="note">Revenue and profit are in ₹ lakh. Margin and change are <Term name="calculated">calculated</Term>, and each change is <Term name="yoy">year on year</Term> unless it says otherwise.</p>
      <div className="table-scroll"><table className="numbers">
        <thead>
          <tr className="groups"><td /><th scope="colgroup" colSpan={2}>Converted to ₹ lakh</th><th scope="colgroup" colSpan={2}>Calculated by this report</th><th scope="colgroup" colSpan={2}>Source</th></tr>
          <tr><th scope="col"><span className="roomy">Financial year</span><span className="tight">Year</span></th><th scope="col">Revenue</th><th scope="col">Profit</th><th scope="col">Margin</th><th scope="col">Change<span className="roomy"> in revenue</span></th><th scope="col" className="roomy">Revenue as filed</th><th scope="col" className="roomy">Filings</th></tr>
        </thead>
        <tbody>
          {periods.map((p) => p.status === "reported" ? (
            <tr key={p.fy} className={flagged.includes(p.fy) ? "review" : undefined}>
              <th scope="row">{pick(p.fy)}{flagged.includes(p.fy) && <small><span className="roomy">Needs verification</span><span className="tight">To verify</span></small>}</th>
              <td>{p.revenue ? inLakh(p.revenue.paise) : "Unavailable"}</td>
              <td>{p.profit ? inLakh(p.profit.paise) : "Unavailable"}{p.profit && p.profit.paise < 0 && <small>loss</small>}</td>
              <td>{p.marginPct === null ? "–" : percent(p.marginPct)}</td>
              <td>{!p.revenueChange ? "–" : p.revenueChange.pct === null ? "Not calculated" : p.revenueChange.pct >= config.reviewRisePct ? <><span className="roomy">{times(p.revenueChange.pct)}</span><span className="tight">{times(p.revenueChange.pct).replace(/^about (.+) times$/, "$1×")}</span></> : percent(p.revenueChange.pct, true)}
                {p.revenueChange && p.revenueChange.kind !== "yoy" && <small><span className="roomy">from <Text>{fyLabel(p.revenueChange.from)}</Text>, the previous available year</span><span className="tight">over {p.fy - p.revenueChange.from} years</span></small>}
                {p.revenueChange && describeBasis(p.revenueChange, periods, flagged).review.length > 0 && <small className="warn"><span className="roomy">uses a year that needs verification</span><span className="tight">to verify</span></small>}
                {p.revenueChange?.pct != null && p.revenueChange.pct >= config.reviewRisePct && <small className="roomy">the earlier figure is very small</small>}</td>
              <td className="together roomy">{p.revenue ? asFiled(p.revenue) : "–"}</td>
              <td className="roomy"><Sources keys={p.evidence} /></td>
            </tr>
          ) : (
            <tr key={p.fy} className="absent">
              <th scope="row">{pick(p.fy)}</th>
              <td colSpan={5}>{p.status === "missing" ? "No accounts filing available" : p.status === "unusable" ? "The accounts filing has no usable figures" : `${count(p.evidence.length)} records disagree, so no figure is used`}</td>
              <td className="roomy">{p.evidence.length ? <Sources keys={p.evidence} /> : "None"}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </>
  );
}
