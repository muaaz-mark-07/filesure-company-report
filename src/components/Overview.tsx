import { count, fyLabel, inr, longDate, percent, plural } from "../domain/format";
import { asFiled, describeChange, steadierComparison } from "../domain/story";
import type { Report } from "../domain/types";
import { ChartKey } from "./ChartKey";
import { Sources } from "./Evidence";
import { Term, Text } from "./Text";
import { YearChart } from "./YearChart";

interface Props { report: Report; flagged: number[]; onYear: (fy: number) => void; onFinding: (id: string) => void }

const ATTENTION_LIMIT = 2;

export function Overview({ report, flagged, onYear, onFinding }: Props) {
  const { periods, story, filings, issues, findings, assessment } = report;
  const latest = periods.findLast((p) => p.revenue || p.profit);
  const steadier = steadierComparison(periods, issues);
  const verify = findings.filter((f) => f.category === "verify");
  const attention = (verify.length ? verify : findings.filter((f) => f.category === "missing")).slice(0, ATTENTION_LIMIT);
  const start = filings.find((f) => f.detail.kind === "incorporation" && f.status === "used");
  const reported = periods.filter((p) => p.status === "reported").length;
  const gaps = periods.filter((p) => p.status !== "reported");
  const repeats = filings.filter((f) => f.status === "duplicate").length;
  const findingFor = (fy: number) => findings.find((f) => f.category !== "context" && f.issue.years.length === 1 && f.issue.years[0] === fy);

  return (
    <section id="overview" className="section overview" aria-labelledby="company">
      <div className="wrap">
        <h1 id="company">{report.company}</h1>
        <p className="identity">
          {report.note && <span>Sample data. {report.note}</span>}
          {start?.filed && <span className="muted">Incorporation filed {longDate(start.filed)}</span>}
        </p>
        <p className="headline"><Text>{story.headline}</Text></p>

        <div className="key-grid">
          {latest ? (
            <div className="latest">
              <h2><Text>{`Latest accounts, ${fyLabel(latest.fy)}`}</Text> <Sources keys={latest.chosen ? [latest.chosen] : []} /></h2>
              <dl className="metrics">
                <div><dt>Revenue</dt><dd>{latest.revenue ? inr(latest.revenue.paise) : "Unavailable"}{latest.revenue && <small>filed as <span className="together">{asFiled(latest.revenue)}</span></small>}</dd></div>
                <div><dt>{latest.profit && latest.profit.paise < 0 ? "Loss" : "Profit"}</dt><dd>{latest.profit ? inr(Math.abs(latest.profit.paise)) : "Unavailable"}{latest.profit && <small>filed as <span className="together">{asFiled(latest.profit)}</span></small>}</dd></div>
                <div><dt><Term name="margin">Margin</Term></dt><dd>{latest.marginPct === null ? "Unavailable" : percent(latest.marginPct)}{latest.marginPct !== null && <small>calculated</small>}</dd></div>
              </dl>
              <p className="context"><Text>{steadier ? `Revenue is ${describeChange(steadier).replace(/, the previous year with accounts$/, "")}. ${fyLabel(latest.revenueChange!.from)} is skipped because it needs verification, so this is not year on year.`
                : latest.revenueChange ? `Revenue is ${describeChange(latest.revenueChange)}.` : "There is no earlier year to compare with."}</Text> <Sources keys={(steadier ?? latest.revenueChange)?.evidence.slice(0, 1) ?? []} /></p>
            </div>
          ) : (
            <div className="latest"><h2>{filings.length ? "No yearly figures" : assessment.title}</h2><p>{filings.length ? "" : `${assessment.text} `}Charts appear once the file includes an accounts filing with a financial year, a unit, revenue and profit.</p></div>
          )}

          <dl className="facts">
            <div><dt>Accounts</dt><dd>{periods.length ? `${reported} of ${plural(periods.length, "year")}` : "None"}
              {gaps.length > 0 && gaps.length <= 2 && <small>{gaps.map((p) => { const f = findingFor(p.fy); return <span key={p.fy}>{f ? <a href={`#${f.anchor}`} onClick={() => onFinding(f.issue.id)}>{fyLabel(p.fy)}</a> : fyLabel(p.fy)} {p.status === "missing" ? "missing" : "not usable"}</span>; })}</small>}
              {gaps.length > 2 && <small>{count(gaps.length)} years without figures</small>}</dd></div>
            <div><dt>Observations</dt><dd>{assessment.state === "no_records" ? "Not assessed" : count(findings.length)}{verify.length > 0 && <small>{plural(verify.length, "needs", "need")} verification</small>}</dd></div>
            <div><dt>Filings read</dt><dd>{count(filings.length)}{repeats > 0 && <small>{plural(repeats, "duplicate")} counted once</small>}</dd></div>
          </dl>
        </div>

        {attention.length > 0 && (
          <div className="attention">
            <h2>Before you rely on the figures</h2>
            <ul>
              {attention.map(({ issue, anchor, category, kind }) => (
                <li key={issue.id} className={`is-${category}`}><span className="finding-kind">{kind}</span><a href={`#${anchor}`} onClick={() => onFinding(issue.id)}><Text>{issue.title}</Text></a><p><Text>{issue.summary}</Text></p></li>
              ))}
            </ul>
            <a className="see-all" href="#quality">{`See all ${plural(findings.length, "observation")}`}</a>
          </div>
        )}

        {(story.statements.length > 0 || latest) && (
          <div className="story-grid">
            <div>
              <h2>The company’s story</h2>
              <dl className="story">
                {story.statements.map((s) => <div key={s.title}><dt>{s.title}</dt><dd><Text>{s.text}</Text> <Sources keys={s.evidence} /></dd></div>)}
              </dl>
              {filings.length > 0 && <p className="not-said">The filings do not say what the business makes or sells, or why its figures changed. <a href="#unknowns">What else they cannot tell you</a></p>}
            </div>
            {/* Financials opens with the same chart, so a phone shows it once, there. */}
            {latest && <div className="story-chart"><YearChart periods={periods} metric="revenue" flagged={flagged} height={250} onSelect={onYear} /><ChartKey flagged={flagged} gaps={gaps.length > 0} /></div>}
          </div>
        )}
      </div>
    </section>
  );
}
