import { count, fyLabel, fyShort, inr, longDate, percent, plural } from "../domain/format";
import { asFiled, describeChange, steadierComparison } from "../domain/story";
import type { Report } from "../domain/types";
import { Sources } from "./Evidence";
import { Icon } from "./Icon";
import { Term, Text } from "./Text";
import { YearChart } from "./YearChart";

interface Props { report: Report; flagged: number[]; onYear: (fy: number) => void; onFinding: (id: string) => void }

const ATTENTION_LIMIT = 4;

export function Overview({ report, flagged, onYear, onFinding }: Props) {
  const { periods, story, filings, issues, findings, assessment } = report;
  const latest = periods.findLast((p) => p.revenue || p.profit);
  const steadier = steadierComparison(periods, issues);
  const attention = findings.filter((f) => f.category === "verify" || f.category === "missing");
  const verify = attention.filter((f) => f.category === "verify").length;
  const start = filings.find((f) => f.detail.kind === "incorporation" && f.status === "used");
  const reported = periods.filter((p) => p.status === "reported").length;
  const gaps = periods.filter((p) => p.status !== "reported");
  const repeats = filings.filter((f) => f.status === "duplicate").length;

  return (
    <section id="overview" className="section overview" aria-labelledby="company">
      <div className="cover"><div className="wrap">
      <h1 id="company">{report.company}</h1>
      <p className="identity">
        {start?.filed && <span>Incorporation filed {longDate(start.filed)}</span>}
        {report.note && <span className="sample">Sample data. {report.note}</span>}
      </p>
      <p className="headline"><Text>{story.headline}</Text></p>
      </div></div>

      <div className="wrap">
      <div className="key-grid sheet">
        {latest ? (
          <div className="latest">
            <h2><Text>{`Latest accounts, ${fyLabel(latest.fy)}`}</Text> <Sources keys={latest.chosen ? [latest.chosen] : []} /></h2>
            <dl className="metrics">
              <div><dt>Revenue</dt><dd>{latest.revenue ? inr(latest.revenue.paise) : "Unavailable"}{latest.revenue && <small>filed as {asFiled(latest.revenue)}</small>}</dd></div>
              <div><dt>{latest.profit && latest.profit.paise < 0 ? "Loss" : "Profit"}</dt><dd>{latest.profit ? inr(Math.abs(latest.profit.paise)) : "Unavailable"}{latest.profit && <small>filed as {asFiled(latest.profit)}</small>}</dd></div>
              <div><dt><Term name="margin">Profit margin</Term></dt><dd>{latest.marginPct === null ? "Unavailable" : percent(latest.marginPct)}{latest.marginPct !== null && <small>calculated</small>}</dd></div>
            </dl>
            <p className="context"><Text>{steadier ? `Revenue is ${describeChange(steadier).replace(/, the previous year with accounts$/, "")}. ${fyLabel(latest.revenueChange!.from)} is skipped because it needs verification, so this is not year on year.`
              : latest.revenueChange ? `Revenue is ${describeChange(latest.revenueChange)}.` : "There is no earlier year to compare with."}</Text> <Sources keys={(steadier ?? latest.revenueChange)?.evidence.slice(0, 1) ?? []} /></p>
          </div>
        ) : (
          <div className="latest"><h2>{filings.length ? "No yearly figures" : assessment.title}</h2><p>{filings.length ? "" : `${assessment.text} `}Charts appear once the file includes an accounts filing with a financial year, a unit, revenue and profit.</p></div>
        )}
        <dl className="facts">
          <div><dt>Years with accounts</dt><dd>{periods.length ? `${reported} of ${periods.length}` : "None"}{periods.length > 0 && <small>FY {fyShort(periods[0]!.fy)} to {fyShort(periods.at(-1)!.fy)}</small>}</dd></div>
          <div><dt>Missing years</dt><dd>{!periods.length ? "Unknown" : gaps.length ? count(gaps.length) : "None"}{gaps.length > 0 && gaps.length <= 2 && <small><a href="#coverage">{gaps.map((p) => fyLabel(p.fy)).join(", ")}</a></small>}</dd></div>
          <div><dt>Observations</dt><dd>{assessment.state === "no_records" ? "Not assessed" : count(findings.length)}{verify > 0 && <small><a href="#quality">{plural(verify, "needs", "need")} verification</a></small>}</dd></div>
          <div><dt>Filings read</dt><dd>{count(filings.length)}{repeats > 0 && <small>{plural(repeats, "duplicate")} counted once</small>}</dd></div>
        </dl>
        {latest && <p className="paths"><a href="#financials">See all years and comparisons <Icon name="arrow" size={18} /></a><a href="#filings">Open the source filings <Icon name="arrow" size={18} /></a></p>}
      </div>

      {attention.length > 0 && (
        <div className="attention">
          <h2>Before you rely on the figures</h2>
          <a className="see-all" href="#quality">{`See all ${plural(findings.length, "observation")}`}</a>
          <ul>
            {attention.slice(0, ATTENTION_LIMIT).map(({ issue, anchor, category }) => (
              <li key={issue.id} className={`is-${category}`}><Icon name={category} /><div><a href={`#${anchor}`} onClick={() => onFinding(issue.id)}><Text>{issue.title}</Text></a><p><Text>{issue.summary}</Text></p></div></li>
            ))}
          </ul>
        </div>
      )}

      {(story.statements.length > 0 || latest) && (
        <div className="story-grid">
          <div>
            <h2>The company’s story</h2>
            <dl className="story">
              {story.statements.map((s) => <div key={s.title}><dt>{s.title}</dt><dd><Text>{s.text}</Text> <Sources keys={s.evidence} /></dd></div>)}
            </dl>
          </div>
          <div>
            {latest && <div className="sheet pad"><YearChart periods={periods} metric="revenue" flagged={flagged} height={200} onSelect={onYear} /><ChartKey flagged={flagged} gaps={gaps.length > 0} /></div>}
            {filings.length > 0 && <p className="not-said">The filings do not say what the business makes or sells, or why its figures changed. <a href="#unknowns">What else they cannot tell you</a></p>}
          </div>
        </div>
      )}
      </div>
    </section>
  );
}

export const ChartKey = ({ flagged, gaps }: { flagged: number[]; gaps: boolean }) => (
  <ul className="chart-key">
    {flagged.length > 0 && <li><span className="key review" />Needs verification</li>}
    {gaps && <li><span className="key gap" />No figure available</li>}
    <li>Select a year to see its details</li>
  </ul>
);
