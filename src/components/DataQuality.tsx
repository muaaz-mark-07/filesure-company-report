import { CATEGORIES, countByCategory, EFFECT_LABEL } from "../domain/findings";
import { count, fyLabel, list, plural } from "../domain/format";
import type { Category, Finding, Report } from "../domain/types";
import { Sources } from "./Evidence";
import { Icon } from "./Icon";
import { COVERAGE_LABEL } from "./labels";
import { Section } from "./Section";
import { ShowMore } from "./ShowMore";
import { Strip } from "./Strip";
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
  const { findings, assessment, coverage, periods, reconciliation, otherFields } = report;
  const counts = countByCategory(findings);
  const shown = CATEGORIES.filter(({ id }) => (filter ? id === filter : counts[id] > 0));
  const row = { periods, onToggle, onYear, onFinding, findings };
  return (
    <Section id="quality" title="Data quality" lead={<>What was found in the filings and how the report handled it. <a href="#method">How the checks work</a></>}>
      <div className="assessment" data-state={assessment.state}>
        <h3>{assessment.title}</h3>
        <p>{assessment.text}{findings.length > 0 && ` ${summarise(counts)}`}</p>
      </div>

      {findings.length > 0 && (
        <>
          <Strip className="chips filters" active={filter ?? "all"} role="group" aria-label="Show observations">
            <button type="button" aria-pressed={filter === null} onClick={() => onFilter(null)}>All observations <span className="chip-count">{count(findings.length)}</span></button>
            {CATEGORIES.map(({ id, title }) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => onFilter(id)}>{title} <span className="chip-count">{count(counts[id])}</span></button>)}
          </Strip>
          <p role="status" className={filter ? "muted" : "visually-hidden"}>{filter ? `Showing ${count(counts[filter])} of ${count(findings.length)} observations` : `Showing all ${count(findings.length)} observations`}</p>
          {shown.map(({ id, title, intro }) => {
            const group = findings.filter((f) => f.category === id);
            return (
              <div key={id} className={`group is-${id}`} data-category={id}>
                <h3>{title} <span className="total">{count(group.length)}</span></h3>
                <p className="muted">{intro}</p>
                {!group.length ? <p className="empty">No check raised this kind of observation. That does not prove the filings are complete or correct.</p> : (
                  // A linked finding must be on the page, however far down the list it is.
                  <div className="findings">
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
          <div id="unknowns" className="unknowns">
            <h3>What these filings cannot tell you</h3>
            <dl>{UNKNOWNS.map(([what, why]) => <div key={what}><dt>{what}</dt><dd>{why}</dd></div>)}</dl>
          </div>
          <div className="topics">
            <details id="coverage" className="coverage">
              <summary><h3>What the file covers</h3><Icon name="down" /></summary>
              <dl>
                {coverage.rows.map((c) => (
                  <div key={c.id}>
                    <dt>{c.label}</dt>
                    <dd className={`state state-${c.state}`}>{COVERAGE_LABEL[c.state]}{c.state !== "none" && c.state !== "clear" && <>, {plural(c.records, "record")}</>}</dd>
                    <dd><Text>{c.summary}</Text> <Sources keys={c.evidence} limit={4} /></dd>
                  </div>
                ))}
              </dl>
            </details>
            <details id="records" className="coverage">
              <summary><h3>What happened to each record</h3><Icon name="down" /></summary>
              <p>{plural(reconciliation.supplied, "record")} supplied and {count(reconciliation.retained)} kept. {reconciliation.balanced ? "Each has exactly one outcome, so these add up to the total." : "These do not add up to the total, so treat this report with care."}</p>
              <dl>
                {reconciliation.rows.filter((r) => r.keys.length).map((r) => (
                  <div key={r.id}><dt>{r.label}</dt><dd className="state">{plural(r.keys.length, "record")}</dd><dd>{r.meaning} <Sources keys={r.keys} limit={4} /></dd></div>
                ))}
              </dl>
              {otherFields.length > 0 && <p>The file also holds {otherFields.length === 1 ? "a field" : "fields"} this report does not read: {list(otherFields)}.</p>}
            </details>
          </div>
        </>
      )}
    </Section>
  );
}

/** Says in words what the filters count: what to check, what is missing and what was decided. */
function summarise(counts: Record<Category, number>): string {
  const parts = [
    counts.verify > 0 && `${plural(counts.verify, "observation needs", "observations need").replace(" ", "\u00a0")} verification`,
    counts.missing > 0 && `${count(counts.missing)} ${counts.missing === 1 ? "is" : "are"} about missing information`,
    counts.handled > 0 && `${count(counts.handled)} ${counts.handled === 1 ? "was" : "were"} handled in this report`,
  ].filter((p) => p !== false);
  return parts.length ? `${new Intl.ListFormat("en-IN").format(parts)}.`.replace(/^./, (c) => c.toUpperCase()) : "";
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
        {/* The button covers the whole summary. Links inside it stay on top. */}
        <h4 id={`${anchor}-title`}><button type="button" aria-expanded={open} aria-controls={`${anchor}-body`} onClick={() => onToggle(issue.id)}><span><Text>{issue.title}</Text></span><Icon name="down" /></button></h4>
        <p><Text>{issue.summary}</Text></p>
        <div className="finding-meta">
          <span className="effect">{EFFECT_LABEL[effect]}</span>
          {years.length > 0 && (years.length <= 2
            ? years.map((fy) => <a key={fy} href="#year" aria-label={`${fyLabel(fy)}, see its figures`} onClick={() => onYear(fy)}>{fyLabel(fy)}</a>)
            : <span>{count(years.length)} financial years</span>)}
          <Sources keys={issue.evidence} limit={3} />
        </div>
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
