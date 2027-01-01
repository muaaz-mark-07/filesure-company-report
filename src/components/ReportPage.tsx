import { config } from "../domain/config";
import { fyLabel, inLakh, inr, longDate, percent } from "../domain/format";
import { groupBy } from "../domain/groupBy";
import { describeChange, steadierComparison } from "../domain/story";
import type { Change, Issue, IssueStatus, Report, TimelineEvent } from "../domain/types";
import { EvidenceProvider, Flags, STATUS_LABEL, useEvidence } from "./Evidence";
import { Icon } from "./Icon";
import { ShowMore } from "./ShowMore";
import { YearChart } from "./YearChart";

const sentence = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
/** Keeps “FY 2024–25” and “₹11.25 crore” from breaking across lines. */
const Text = ({ children }: { children: string }) =>
  children.split(/(FY \d{4}–\d{2}|₹[\d,.]+ (?:lakh|crore))/).map((part, i) => (i % 2 ? <span key={i} className="together">{part}</span> : part));
const flaggedYears = (report: Report) => report.issues.filter((i) => i.ruleId === "unit-worth-checking").flatMap((i) => i.years);

export function ReportPage({ report }: { report: Report }) {
  return (
    <EvidenceProvider filings={report.filings}>
      <a className="skip" href="#story">Skip to the story</a>
      <header className="top">
        <div className="wrap">
          <span className="brand">Company story</span>
          <nav aria-label="Sections">
            <a href="#figures">Figures</a><a href="#timeline">Timeline</a><a href="#checks">Checks</a><a href="#filings">Filings</a><a href="#method">Method</a>
          </nav>
        </div>
      </header>
      <main>
        <Opening report={report} />
        <Figures report={report} />
        <Timeline report={report} />
        <Checks issues={report.issues} />
        <Filings report={report} />
        <Method />
      </main>
    </EvidenceProvider>
  );
}

function Opening({ report }: { report: Report }) {
  const { periods, story, filings, issues } = report;
  const latest = periods.findLast((p) => p.revenue || p.profit);
  const steadier = steadierComparison(periods, issues);
  const toCheck = issues.filter((i) => i.status === "review_required").length;
  const years = filings.flatMap((f) => (f.filed ? Number(f.filed.slice(0, 4)) : []));
  const flagged = flaggedYears(report);
  return (
    <section id="story" className="sheet">
      <div className="wrap opening">
        <div className="telling">
          <h1>{report.company}</h1>
          <p className="coverage">
            {filings.length ? `${filings.length} filing records` : "No filings"}{years.length > 0 && `, ${Math.min(...years)} to ${Math.max(...years)}`}.
            {report.note && <> <span className="sample">Sample data: {report.note.charAt(0).toLowerCase() + report.note.slice(1)}</span></>}
          </p>
          <p className="headline"><Text>{story.headline}</Text></p>
          {story.statements.map((s) => <p key={s.text}>{s.caution ? <mark><Text>{s.text}</Text></mark> : <Text>{s.text}</Text>} <Flags keys={s.evidence} /></p>)}
          {toCheck > 0 && <p><a href="#checks">See {toCheck === 1 ? "the 1 thing" : `all ${toCheck} things`} to check</a></p>}
        </div>
        {latest ? (
          <div className="panel">
            <h2>Latest accounts, {fyLabel(latest.fy)} <Flags keys={latest.chosen ? [latest.chosen] : []} /></h2>
            <dl className="latest">
              <div><dt>Revenue</dt><dd>{latest.revenue ? inr(latest.revenue.paise) : "Unavailable"}</dd></div>
              <div><dt>{latest.profit && latest.profit.paise < 0 ? "Loss" : "Profit"}</dt><dd>{latest.profit ? inr(Math.abs(latest.profit.paise)) : "Unavailable"}</dd></div>
              <div><dt>Profit margin</dt><dd>{latest.marginPct === null ? "Unavailable" : percent(latest.marginPct)}</dd></div>
            </dl>
            <p className="context">
              <Text>{steadier ? `Revenue is ${describeChange({ ...steadier, kind: "yoy" })}. ${fyLabel(latest.revenueChange!.from)} is skipped here because it needs checking.`
                : latest.revenueChange ? `Revenue is ${describeChange(latest.revenueChange)}.` : "There is no earlier year to compare with."}</Text>
            </p>
            <YearChart periods={periods} metric="revenue" flagged={flagged} height={210} />
            <YearChart periods={periods} metric="profit" flagged={flagged} height={130} />
            <ul className="legend">
              {flagged.length > 0 && <li><span className="key check" />Needs checking</li>}
              {periods.some((p) => p.status !== "reported") && <li><span className="key gap" />No figure for the year</li>}
              <li>Select a bar to open its filing</li>
            </ul>
          </div>
        ) : (
          <div className="panel empty"><h2>No yearly figures</h2><p>Charts appear here once the file includes an accounts filing with a financial year, a unit, revenue and profit.</p></div>
        )}
      </div>
    </section>
  );
}

const ChangeCell = ({ change }: { change: Change | null }) => {
  if (!change) return <>–</>;
  const value = change.pct !== null ? percent(change.pct, true) : change.pctUnavailable!;
  return <>{value}{change.kind === "previous_available" && <small>vs {fyLabel(change.from)}, not the year before</small>}</>;
};

function Figures({ report }: { report: Report }) {
  const { filings, periods } = report;
  const flagged = flaggedYears(report);
  if (!periods.length) return null;
  return (
    <section id="figures" className="wrap">
      <h2>Figures for every year</h2>
      <p className="intro">All amounts are converted to ₹ lakh so the years can be compared. “As filed” shows what each filing actually says.</p>
      <table className="stack numbers">
        <thead><tr><th scope="col">Financial year</th><th scope="col">Revenue, ₹{"\u00a0"}lakh</th><th scope="col">Change in revenue</th><th scope="col">Profit, ₹{"\u00a0"}lakh</th><th scope="col">Margin</th><th scope="col">Revenue as filed</th><th scope="col">Source</th></tr></thead>
        <tbody>
          {periods.map((p) => p.status === "reported" ? (
            <tr key={p.fy}>
              <th scope="row">{flagged.includes(p.fy) ? <mark>{fyLabel(p.fy)}, check</mark> : fyLabel(p.fy)}</th>
              <td data-label="Revenue, ₹ lakh">{p.revenue ? inLakh(p.revenue.paise) : "Unavailable"}</td>
              <td data-label="Change in revenue"><ChangeCell change={p.revenueChange} /></td>
              <td data-label="Profit, ₹ lakh">{p.profit ? inLakh(p.profit.paise) : "Unavailable"}{p.profit && p.profit.paise < 0 && <small>loss</small>}</td>
              <td data-label="Margin">{p.marginPct === null ? "–" : percent(p.marginPct)}</td>
              <td data-label="Revenue as filed" className="together">{p.revenue ? `${p.revenue.rawAmount.toLocaleString("en-IN", { maximumFractionDigits: 20 })} ${p.revenue.rawUnit}` : "–"}</td>
              <td data-label="Source"><Flags keys={filings.filter((f) => p.evidence.includes(f.key)).map((f) => f.key)} /></td>
            </tr>
          ) : (
            <tr key={p.fy} className="absent">
              <th scope="row">{fyLabel(p.fy)}</th>
              <td colSpan={5}>{p.status === "missing" ? "No accounts in the file" : "Records disagree, so no figure is used"}</td>
              <td data-label="Source">{p.evidence.length ? <Flags keys={p.evidence} /> : "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Event({ event }: { event: TimelineEvent }) {
  return (
    <li className={`event ${event.kind}`}>
      <span className="event-icon"><Icon kind={event.kind} /></span>
      <div>
        <h4>{event.title} {event.tag && <mark>{event.tag}</mark>}</h4>
        <p><Text>{event.text}</Text></p>
        <p className="event-meta">{event.kind !== "missing_accounts" && event.date && <span>Filed {longDate(event.date)}</span>} <Flags keys={event.evidence} /></p>
      </div>
    </li>
  );
}

function Timeline({ report }: { report: Report }) {
  const dated = report.timeline.filter((e) => e.date);
  const undated = report.timeline.filter((e) => !e.date);
  return (
    <section id="timeline" className="wrap">
      <h2>What was filed, year by year</h2>
      <p className="intro">Events are placed by the date they were filed. That can be later than the day they happened.</p>
      {!report.timeline.length && <p>There are no filings to place on a timeline.</p>}
      <ShowMore items={dated} limit={60} noun="events">
        {(shown) => [...groupBy(shown, (e) => e.date!.slice(0, 4))].map(([year, events]) => (
          <div key={year} className="year"><h3>{year}</h3><ul>{events.map((e) => <Event key={e.key} event={e} />)}</ul></div>
        ))}
      </ShowMore>
      {undated.length > 0 && <div className="year"><h3>Date unavailable</h3><ul>{undated.map((e) => <Event key={e.key} event={e} />)}</ul></div>}
    </section>
  );
}

const MOVEMENTS = new Set(["large-revenue-change", "profit-to-loss", "short-first-year", "unusual-margin"]);
const GROUPS: { status: IssueStatus; title: string; intro: string }[] = [
  { status: "review_required", title: "Needs checking", intro: "Look at the original documents before relying on these." },
  { status: "resolved", title: "Already handled", intro: "Problems in the file that this report dealt with, and how." },
  { status: "informational", title: "Good to know", intro: "Nothing to fix. These help you read the figures fairly." },
];

function Checks({ issues }: { issues: Issue[] }) {
  return (
    <section id="checks" className="wrap">
      <h2>What to check, and what was handled</h2>
      {!issues.length && <p>No problems or unusual movements were found.</p>}
      {GROUPS.map(({ status, title, intro }) => {
        const group = issues.filter((i) => i.status === status);
        return group.length > 0 && (
          <div key={status} className="check-group">
            <div><h3>{title}</h3><p>{intro}</p></div>
            <div>
              <ShowMore items={group} limit={20} noun="items">
                {(shown) => shown.map((issue, n) => (
                  <details key={issue.id} className="issue" open={status === "review_required" && n === 0}>
                    <summary><span className="issue-title">{issue.title}</span><span className="issue-kind">{MOVEMENTS.has(issue.ruleId) ? "Change in figures" : "Data quality"}</span></summary>
                    <dl>
                      <dt>What we found</dt><dd><Text>{issue.what}</Text></dd>
                      <dt>Why it matters</dt><dd><Text>{issue.impact}</Text></dd>
                      <dt>What this report did</dt><dd><Text>{issue.handling}</Text></dd>
                      <dt>What not to assume</dt><dd><Text>{issue.limitation}</Text></dd>
                      {issue.evidence.length > 0 && <><dt>Filings</dt><dd><Flags keys={issue.evidence} /></dd></>}
                    </dl>
                  </details>
                ))}
              </ShowMore>
            </div>
          </div>
        );
      })}
    </section>
  );
}

function Filings({ report }: { report: Report }) {
  const { open } = useEvidence();
  return (
    <section id="filings" className="wrap">
      <h2>Every filing in the file</h2>
      <p className="intro">Nothing is removed, including repeats and replaced versions. Open any filing to see the original record.</p>
      {!report.filings.length ? <p>The file lists no filings.</p> : (
        <ShowMore items={report.filings} limit={50} noun="filings">
          {(shown) => (
            <table className="stack">
              <thead><tr><th scope="col">Filing</th><th scope="col">Form</th><th scope="col">Filed</th><th scope="col">Financial year</th><th scope="col">How it was used</th></tr></thead>
              <tbody>
                {shown.map((f) => (
                  <tr key={f.key}>
                    <th scope="row"><button type="button" className="flag" aria-label={`Open filing ${f.id}, record ${f.position}`} onClick={() => open(f.id)}>{f.id}</button></th>
                    <td data-label="Form">{f.form}</td>
                    <td data-label="Filed">{f.filed ? longDate(f.filed) : f.filedRaw}</td>
                    <td data-label="Financial year">{f.fy === null ? "–" : fyLabel(f.fy)}</td>
                    <td data-label="How it was used">{STATUS_LABEL[f.status]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </ShowMore>
      )}
    </section>
  );
}

function Method() {
  const rules: [string, string][] = [
    ["Units", "Rupees, lakhs and crores are converted to one unit before anything is compared. A filing with any other unit is left out of comparisons."],
    ["Repeats", "Two records are the same only if their ID and all their content match once dates and amounts are written the same way. If the ID matches but the content does not, neither is used."],
    ["Revisions", "A later filing replaces an earlier one only if it is marked “Revised”. The earlier version stays visible."],
    ["Missing years", "A year with no accounts is shown as a gap. The next year is then compared with the last year available, and labelled that way."],
    ["Change", sentence("change in revenue is (this year − earlier year) ÷ earlier year. It is not worked out when the earlier figure is zero or negative")],
    ["Margin", "Profit ÷ revenue, using “profit” exactly as the filing names it. The file does not say whether it is before or after tax."],
    ["Large changes", `A revenue fall of ${-config.notableFallPct}% or a rise of ${config.notableRisePct}% is pointed out. A fall of ${-config.reviewFallPct}% or a rise of ${config.reviewRisePct}% is marked for checking.`],
    ["Limits", "This report only knows what is in the file. It does not give reasons for changes, and it is not accounting, legal or investment advice."],
  ];
  return (
    <section id="method" className="wrap">
      <h2>How this report works</h2>
      <dl className="method">{rules.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>
    </section>
  );
}
