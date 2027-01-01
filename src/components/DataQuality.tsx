import { CATEGORIES, countByCategory, EFFECT_LABEL } from "../domain/findings";
import { count, fyLabel } from "../domain/format";
import type { Category, Finding, Report } from "../domain/types";
import { Sources } from "./Evidence";
import { Icon } from "./Icon";
import { COVERAGE_LABEL } from "./labels";
import { Section } from "./Section";
import { ShowMore } from "./ShowMore";
import { Term, Text } from "./Text";

const UNKNOWNS: [string, string][] = [
  ["What the business does", "No filing describes its products, customers or market."],
  ["Why figures changed", "The filings give numbers, not reasons."],
  ["When events took effect", "Only filing dates are given."],
  ["Who owns how much", "Shareholder counts are reported, not names or shares held."],
  ["Whether a loan is still owed", "There are no loan balances."],
  ["Which kind of profit is reported", "The file does not say whether it is before or after tax."],
];

const PAGE = 25;

interface Props {
  report: Report;
  opened: ReadonlySet<string>;
  onToggle: (id: string) => void;
  filter: Category | null;
  onFilter: (category: Category | null) => void;
  onYear: (fy: number) => void;
  onFinding: (id: string) => void;
}

export function DataQuality({ report, opened, onToggle, filter, onFilter, onYear, onFinding }: Props) {
  const { findings, assessment, coverage, periods } = report;
  const counts = countByCategory(findings);
  const shown = CATEGORIES.filter(({ id }) => (filter ? id === filter : counts[id] > 0));
  const row = { periods, onToggle, onYear, onFinding, findings };
  return (
    <Section id="quality" title="Data quality and coverage" aside={findings.length ? [count(findings.length), findings.length === 1 ? "observation" : "observations"] : undefined}
      lead={<>What was found in the filings, what needs checking and how the report handled it. <a href="#method">How the checks work</a></>}>
      <div className="assessment" data-state={assessment.state}>
        <h3>{assessment.title}</h3><p>{assessment.text}</p>
      </div>

      {findings.length > 0 && (
        <>
          <div className="filters" role="group" aria-label="Show observations">
            <button type="button" aria-pressed={filter === null} onClick={() => onFilter(null)}><strong>{count(findings.length)}</strong> All observations</button>
            {CATEGORIES.map(({ id, title }) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => onFilter(id)} className={`is-${id}`}><strong>{count(counts[id])}</strong> {title}<Icon name={id} /></button>)}
          </div>
          <div className="results">
            <p role="status">{filter ? `Showing ${count(counts[filter])} of ${count(findings.length)} observations` : `Showing all ${count(findings.length)} observations. In each group, those that touch the figures come first.`}</p>
            {filter && <button type="button" className="button" onClick={() => onFilter(null)}>Show all observations</button>}
          </div>
          {shown.map(({ id, title, intro }) => {
            const group = findings.filter((f) => f.category === id);
            return (
              <div key={id} className={`group is-${id}`} data-category={id}>
                <h3><Icon name={id} size={22} />{title} <span className="total">{count(group.length)}</span></h3>
                <p className="muted">{intro}</p>
                {!group.length ? <p className="empty">No check raised this kind of observation. That does not prove the filings are complete or correct.</p> : (
                  // A linked finding must be on the page, however far down the list it is.
                  <div className="sheet findings">
                  <ShowMore items={group} limit={Math.max(PAGE, group.findLastIndex((f) => opened.has(f.issue.id)) + 1)} noun="observations">
                    {(page) => page.map((f) => <FindingRow key={f.issue.id} finding={f} open={opened.has(f.issue.id)} {...row} />)}
                  </ShowMore>
                  </div>
                )}
              </div>
            );
          })}
        </>
      )}

      {assessment.state !== "no_records" && (
        <>
          <div id="coverage" className="coverage">
            <h3>What the file covers</h3>
            <div className="sheet table-sheet"><table className="stack">
              <thead><tr><th scope="col">Information</th><th scope="col">Records</th><th scope="col">Status</th><th scope="col">What that means</th></tr></thead>
              <tbody>
                {coverage.rows.map((c) => (
                  <tr key={c.id}>
                    <th scope="row">{c.label}</th>
                    <td data-label="Records">{count(c.records)}</td>
                    <td data-label="Status"><span className={`state-${c.state}`}>{COVERAGE_LABEL[c.state]}</span></td>
                    <td className="wide"><Text>{c.summary}</Text> <Sources keys={c.evidence} /></td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </div>
          <div id="unknowns" className="coverage">
            <h3>What these filings cannot tell you</h3>
            <dl className="unknowns">{UNKNOWNS.map(([what, why]) => <div key={what}><dt>{what}</dt><dd>{why}</dd></div>)}</dl>
          </div>
        </>
      )}
    </Section>
  );
}

interface RowProps extends Pick<Props, "onToggle" | "onYear" | "onFinding"> { finding: Finding; open: boolean; periods: Report["periods"]; findings: Finding[] }

/** Closed, a finding still says what happened, what it affects, and where it comes from. */
function FindingRow({ finding: { issue, anchor, effect, note, kind }, open, periods, findings, onToggle, onYear, onFinding }: RowProps) {
  const related = issue.related && findings.find((f) => f.issue.id === issue.related);
  const years = issue.years.filter((fy) => periods.some((p) => p.fy === fy));
  return (
    <article id={anchor} className="finding" aria-labelledby={`${anchor}-title`}>
      <div className="finding-head">
        <span className="finding-kind">{kind}</span>
        <h4 id={`${anchor}-title`}><Text>{issue.title}</Text></h4>
        <p><Text>{issue.summary}</Text></p>
        <div className="finding-meta">
          <span className={`effect effect-${effect}`}>{EFFECT_LABEL[effect]}</span>
          {years.length > 0 && (years.length <= 2
            ? years.map((fy) => <a key={fy} href="#year" aria-label={`${fyLabel(fy)}, see its figures`} onClick={() => onYear(fy)}>{fyLabel(fy)}</a>)
            : <span>{count(years.length)} financial years</span>)}
          <Sources keys={issue.evidence} limit={3} />
        </div>
        <button type="button" className="button quiet" aria-expanded={open} aria-controls={`${anchor}-body`} aria-describedby={`${anchor}-title`} onClick={() => onToggle(issue.id)}>{open ? "Hide explanation" : "View explanation"}<Icon name="down" size={18} /></button>
      </div>
      <dl id={`${anchor}-body`} className="finding-body" hidden={!open}>
        {(issue.what !== issue.summary || issue.hypothetical) && (
          <div><dt>What we found</dt><dd>
            {issue.what !== issue.summary && <p><Text>{issue.what}</Text></p>}
            {issue.hypothetical && <p className="hypothetical"><strong><Term name="hypothetical">Hypothetical only.</Term></strong> <Text>{issue.hypothetical}</Text></p>}
          </dd></div>
        )}
        <div><dt>Why it matters</dt><dd><Text>{`${issue.impact} ${issue.limitation}`}</Text></dd></div>
        <div><dt>What FileSure did</dt><dd><Text>{issue.handling}</Text></dd></div>
        <div><dt>Effect on this report</dt><dd>{note}</dd></div>
        {issue.next && <div><dt>What to check next</dt><dd><Text>{issue.next}</Text>{related && <> <a href={`#${related.anchor}`} onClick={() => onFinding(related.issue.id)}><Text>{related.issue.title}</Text></a></>}</dd></div>}
      </dl>
    </article>
  );
}
