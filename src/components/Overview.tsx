import { count, fyLabel, fyShort, inr, longDate, percent, plural } from "../domain/format";
import { asFiled, describeChange, steadierComparison } from "../domain/story";
import type { Report } from "../domain/types";
import { Flags } from "./Evidence";
import { Icon } from "./Icon";
import { Term, Text } from "./Text";
import { YearChart } from "./YearChart";

interface Props { report: Report; flagged: number[]; onYear: (fy: number) => void; onIssue: (index: number) => void }

export function Overview({ report, flagged, onYear, onIssue }: Props) {
  const { periods, story, filings, issues, assessment } = report;
  const latest = periods.findLast((p) => p.revenue || p.profit);
  const steadier = steadierComparison(periods, issues);
  const review = issues.flatMap((issue, index) => (issue.status === "review_required" ? [{ issue, index }] : []));
  const start = filings.find((f) => f.detail.kind === "incorporation" && f.status === "used");
  const reported = periods.filter((p) => p.status === "reported").length;
  const gaps = periods.filter((p) => p.status !== "reported");
  const repeats = filings.filter((f) => f.status === "duplicate").length;

  return (
    <section id="overview" className="section overview" aria-labelledby="company">
      <div className="intro-grid">
        <div>
          <h1 id="company">{report.company}</h1>
          <p className="identity">
            {start?.filed && <span>Incorporation filed {longDate(start.filed)}</span>}
            {report.note && <span className="sample"><Icon name="info" size={16} />Sample data. {report.note}</span>}
          </p>
          <p className="headline"><Text>{story.headline}</Text></p>
          <dl className="facts">
            <div><dt>Filings read</dt><dd>{count(filings.length)}{repeats > 0 && <small>{plural(repeats, "duplicate")} counted once</small>}</dd></div>
            <div><dt>Years with accounts</dt><dd>{periods.length ? `${reported} of ${periods.length}` : "None"}{periods.length > 0 && <small>FY {fyShort(periods[0]!.fy)} to {fyShort(periods.at(-1)!.fy)}</small>}</dd></div>
            <div><dt>Missing years</dt><dd>{!periods.length ? "Unknown" : gaps.length ? count(gaps.length) : "None"}{gaps.length > 0 && gaps.length <= 2 && <small><a href="#coverage">{gaps.map((p) => fyLabel(p.fy)).join(", ")}</a></small>}</dd></div>
            <div><dt>Observations</dt><dd>{assessment.state === "no_records" ? "Not assessed" : count(issues.length)}{review.length > 0 && <small><a href="#quality">{count(review.length)} to review</a></small>}</dd></div>
          </dl>
        </div>

        {latest ? (
          <div className="panel latest">
            <h2><Text>{`Latest accounts, ${fyLabel(latest.fy)}`}</Text> <Flags keys={latest.chosen ? [latest.chosen] : []} /></h2>
            <dl className="metrics">
              <div><dt>Revenue</dt><dd>{latest.revenue ? inr(latest.revenue.paise) : "Unavailable"}{latest.revenue && <small>filed as {asFiled(latest.revenue)}</small>}</dd></div>
              <div><dt>{latest.profit && latest.profit.paise < 0 ? "Loss" : "Profit"}</dt><dd>{latest.profit ? inr(Math.abs(latest.profit.paise)) : "Unavailable"}{latest.profit && <small>filed as {asFiled(latest.profit)}</small>}</dd></div>
              <div><dt><Term name="margin">Profit margin</Term></dt><dd>{latest.marginPct === null ? "Unavailable" : percent(latest.marginPct)}{latest.marginPct !== null && <small>calculated</small>}</dd></div>
            </dl>
            <p className="context"><Text>{steadier ? `Revenue is ${describeChange(steadier).replace(/, the previous year with accounts$/, "")}. ${fyLabel(latest.revenueChange!.from)} is skipped because it needs review, so this is not year on year.`
              : latest.revenueChange ? `Revenue is ${describeChange(latest.revenueChange)}.` : "There is no earlier year to compare with."}</Text> <Flags keys={(steadier ?? latest.revenueChange)?.evidence.slice(0, 1) ?? []} /></p>
            <YearChart periods={periods} metric="revenue" flagged={flagged} height={200} onSelect={onYear} />
            <ChartKey flagged={flagged} gaps={gaps.length > 0} />
          </div>
        ) : (
          <div className="panel"><h2>{filings.length ? "No yearly figures" : assessment.title}</h2><p>{filings.length ? "" : `${assessment.text} `}Charts appear once the file includes an accounts filing with a financial year, a unit, revenue and profit.</p></div>
        )}
      </div>

      <div className="story-grid">
        <div>
          <h2>The company’s story</h2>
          <dl className="story">
            {story.statements.map((s) => (
              <div key={s.title} className={s.caution ? "caution" : undefined}>
                <dt>{s.caution && <Icon name="review" size={18} />}{s.title}</dt>
                <dd><Text>{s.text}</Text> <Flags keys={s.evidence} /></dd>
              </div>
            ))}
          </dl>
        </div>
        {review.length > 0 && (
          <aside aria-labelledby="review-title">
            <h2 id="review-title">Review before relying on the figures</h2>
            <ol className="review-list">
              {review.slice(0, 5).map(({ issue, index }) => (
                <li key={issue.id}><a href={`#finding-${index}`} onClick={() => onIssue(index)}><Text>{issue.title}</Text></a></li>
              ))}
            </ol>
            {review.length > 5 && <p><a href="#quality">See all {count(review.length)}</a></p>}
          </aside>
        )}
      </div>
    </section>
  );
}

export const ChartKey = ({ flagged, gaps }: { flagged: number[]; gaps: boolean }) => (
  <ul className="chart-key">
    {flagged.length > 0 && <li><span className="key review" />Needs review</li>}
    {gaps && <li><span className="key gap" />No figure available</li>}
    <li>Select a year to see its details</li>
  </ul>
);
