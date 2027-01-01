import { useState } from "react";
import { compare } from "../domain/analytics";
import { config } from "../domain/config";
import { findingsForYear } from "../domain/findings";
import { count, fyLabel, inLakh, inr, inrFull, percent, times } from "../domain/format";
import { asFiled, describeBasis, profitPhrase } from "../domain/story";
import type { Change, Period, Report } from "../domain/types";
import { Sources } from "./Evidence";
import { useEvidence } from "./evidenceContext";
import { Icon } from "./Icon";
import { ChartKey } from "./Overview";
import { Section } from "./Section";
import { Term, Text } from "./Text";
import { YearChart } from "./YearChart";

interface Props { report: Report; flagged: number[]; year: number; onYear: (fy: number) => void; onFinding: (id: string) => void }

export function Financials({ report, flagged, year, onYear, onFinding }: Props) {
  const { periods } = report;
  if (!periods.length) {
    return <Section id="financials" title="Financials" lead="Revenue, profit and margin for each financial year."><p className="empty">The file has no accounts filings with a readable financial year, so there are no figures to show.</p></Section>;
  }
  const chart = { periods, flagged, selected: year, onSelect: onYear };
  return (
    <Section id="financials" title="Financials" aside={[count(periods.filter((p) => p.status === "reported").length), `of ${count(periods.length)} years have accounts`]}
      lead={<>Revenue, profit and margin, each on its own scale. Select a <Term name="year">financial year</Term> in any chart to see what was filed.</>}>
      <div className="financial-grid sheet">
        <div className="first-chart"><YearChart {...chart} metric="revenue" height={220} /></div>
        <YearPanel report={report} flagged={flagged} period={periods.find((p) => p.fy === year)!} onYear={onYear} onFinding={onFinding} />
        <div><YearChart {...chart} metric="profit" height={150} /></div>
        <div><YearChart {...chart} metric="margin" height={130} /><ChartKey flagged={flagged} gaps={periods.some((p) => p.status !== "reported")} /></div>
      </div>
      <FiguresTable periods={periods} flagged={flagged} />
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

function YearPanel({ report, flagged, period: p, onYear, onFinding }: { report: Report; flagged: number[]; period: Period; onYear: (fy: number) => void; onFinding: (id: string) => void }) {
  const { periods, findings } = report;
  const { byKey } = useEvidence();
  const at = periods.indexOf(p);
  const replaced = p.evidence.map((key) => byKey.get(key)!).filter((f) => f.status === "superseded");
  const notes = findingsForYear(findings, p.fy);
  const status = p.status === "missing" ? "No accounts available" : p.status === "conflict" ? "Records disagree" : p.revisionApplied ? "Revised figures" : "Original figures";

  return (
    <div id="year" className="year-panel" role="group" aria-labelledby="year-title">
      <div className="year-head">
        <h3 id="year-title" aria-live="polite">{fyLabel(p.fy)}</h3>
        <span className={p.status === "reported" ? "badge" : "badge review"}>{status}</span>
        <Sources keys={p.chosen ? [p.chosen] : p.evidence} />
      </div>
      <div className="year-pick">
      <label className="field">Financial year
        <select value={p.fy} onChange={(e) => onYear(Number(e.target.value))}>{periods.map((q) => <option key={q.fy} value={q.fy}>{fyLabel(q.fy)}{q.status === "missing" ? " (no accounts)" : ""}</option>)}</select>
      </label>
        {([["back", "Previous year", -1], ["forward", "Next year", 1]] as const).map(([icon, label, step]) => (
          <button key={label} type="button" className="button square" aria-label={label} disabled={!periods[at + step]} onClick={() => onYear(periods[at + step]!.fy)}><Icon name={icon} /></button>
        ))}
      </div>

      {p.status !== "reported" ? (
        <p>{p.status === "missing" ? "No accounts filing is available for this year. It is left blank, not counted as zero, and nothing was estimated from the years around it." : "Several records cover this year and do not agree. None is used, so no figure is shown."}</p>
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

          <Compare key={p.fy} periods={periods} flagged={flagged} period={p} />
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
      <h4>Compare revenue</h4>
      {from && change ? (
        <>
          <label className="field">Compare with
            <select value={against} onChange={(e) => setAgainst(Number(e.target.value))}>{earlier.map((q) => <option key={q.fy} value={q.fy}>{fyLabel(q.fy)}</option>)}</select>
          </label>
          <p className="basis" aria-live="polite">
            <span className="badge">{basis!.label}</span>
            {basis!.review.length > 0 && <span className="badge review">Uses {basis!.review.map(fyLabel).join(" and ")}, which needs verification</span>}
          </p>
          <p aria-live="polite"><Text>{changeSentence(change, from, p)}</Text>{profitChange && <Text>{` The result went from ${profitPhrase(from.profit!.paise)} to ${profitPhrase(p.profit!.paise)}.`}</Text>} <Sources keys={change.evidence} /></p>
        </>
      ) : <p>{p.revenue ? "No earlier year has a revenue figure to compare with." : "Revenue is unavailable for this year."}</p>}
    </div>
  );
}

function FiguresTable({ periods, flagged }: { periods: Period[]; flagged: number[] }) {
  return (
    <>
      <h3 className="table-title">All years in one table</h3>
      <p className="note">Each change says whether it is <Term name="yoy">year on year</Term>. A change or margin is <Term name="calculated">calculated</Term>, so it is not in the filings.</p>
      <div className="sheet table-sheet"><table className="stack numbers">
        <thead>
          <tr className="groups"><td /><th scope="colgroup" colSpan={2}>Converted to ₹ lakh</th><th scope="colgroup" colSpan={2}>Calculated by this report</th><th scope="colgroup" colSpan={2}>Source</th></tr>
          <tr><th scope="col">Financial year</th><th scope="col">Revenue</th><th scope="col">Profit</th><th scope="col">Margin</th><th scope="col">Change in revenue</th><th scope="col">Revenue as filed</th><th scope="col">Filings</th></tr>
        </thead>
        <tbody>
          {periods.map((p) => p.status === "reported" ? (
            <tr key={p.fy} className={flagged.includes(p.fy) ? "review" : undefined}>
              <th scope="row">{fyLabel(p.fy)}{flagged.includes(p.fy) && <small>Needs verification</small>}</th>
              <td data-label="Revenue, ₹ lakh">{p.revenue ? inLakh(p.revenue.paise) : "Unavailable"}</td>
              <td data-label="Profit, ₹ lakh">{p.profit ? inLakh(p.profit.paise) : "Unavailable"}{p.profit && p.profit.paise < 0 && <small>loss</small>}</td>
              <td data-label="Margin">{p.marginPct === null ? "–" : percent(p.marginPct)}</td>
              <td data-label="Change in revenue">{!p.revenueChange ? "–" : p.revenueChange.pct === null ? "Not calculated" : p.revenueChange.pct >= config.reviewRisePct ? times(p.revenueChange.pct) : percent(p.revenueChange.pct, true)}
                {p.revenueChange && <small>{p.revenueChange.kind === "yoy" ? "year on year" : <>from <Text>{fyLabel(p.revenueChange.from)}</Text>, the previous available year</>}</small>}
                {p.revenueChange && describeBasis(p.revenueChange, periods, flagged).review.length > 0 && <small className="warn">uses a year that needs verification</small>}
                {p.revenueChange?.pct != null && p.revenueChange.pct >= config.reviewRisePct && <small>the earlier figure is very small</small>}</td>
              <td data-label="Revenue as filed" className="together">{p.revenue ? asFiled(p.revenue) : "–"}</td>
              <td data-label="Filings"><Sources keys={p.evidence} /></td>
            </tr>
          ) : (
            <tr key={p.fy} className="absent">
              <th scope="row">{fyLabel(p.fy)}</th>
              <td colSpan={5}>{p.status === "missing" ? "No accounts filing available" : `${count(p.evidence.length)} records disagree, so no figure is used`}</td>
              <td data-label="Filings">{p.evidence.length ? <Sources keys={p.evidence} /> : "None"}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </>
  );
}
