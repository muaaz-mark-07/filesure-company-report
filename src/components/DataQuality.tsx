import { count, fyLabel } from "../domain/format";
import { RULE_INFO } from "../domain/ruleInfo";
import type { IssueStatus, Report } from "../domain/types";
import { Flags } from "./Evidence";
import { Icon, type IconName } from "./Icon";
import { ShowMore } from "./ShowMore";
import { COVERAGE_LABEL } from "./labels";
import { Term, Text } from "./Text";

const GROUPS: { status: IssueStatus; title: string; intro: string; icon: IconName }[] = [
  { status: "review_required", title: "Review recommended", intro: "Check the original documents before relying on these.", icon: "review" },
  { status: "resolved", title: "Already handled", intro: "Found in the file and dealt with in this report.", icon: "done" },
  { status: "informational", title: "For information", intro: "Nothing to fix. These help you read the figures fairly.", icon: "info" },
];

const UNKNOWNS: [string, string][] = [
  ["What the business does", "No filing describes its products, customers or market."],
  ["Why figures changed", "The filings give numbers, not reasons."],
  ["When events took effect", "Only filing dates are given."],
  ["Who owns how much", "Shareholder counts are reported, not names or shares held."],
  ["Whether a loan is still owed", "There are no loan balances."],
  ["Which kind of profit is reported", "The file does not say whether it is before or after tax."],
];

export function DataQuality({ report, opened, onToggle }: { report: Report; opened: ReadonlySet<number>; onToggle: (index: number, open: boolean) => void }) {
  const { issues, assessment, coverage } = report;
  const numbered = issues.map((issue, index) => ({ issue, index }));
  return (
    <section id="quality" className="section" aria-labelledby="quality-title">
      <h2 id="quality-title">Data quality</h2>
      <p className="lead">What the file covers, what was found in it, and what not to assume. See also <a href="#method">how the figures were prepared</a>.</p>
      <div className={`panel assessment ${assessment.state}`} data-state={assessment.state}>
        <Icon name={assessment.state === "clear" || assessment.state === "assessed" ? "done" : "review"} />
        <div><h3>{assessment.title}</h3><p>{assessment.text}</p></div>
      </div>
      {assessment.state !== "no_records" && (
        <div id="coverage" className="coverage">
          <h3>What the file covers</h3>
          <table className="stack">
            <thead><tr><th scope="col">Information</th><th scope="col">Records</th><th scope="col">Status</th><th scope="col">What that means</th></tr></thead>
            <tbody>
              {coverage.rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.label}</th>
                  <td data-label="Records">{count(row.records)}</td>
                  <td data-label="Status"><span className={["partial", "attention"].includes(row.state) ? "badge review" : "badge"}>{COVERAGE_LABEL[row.state]}</span></td>
                  <td className="wide"><Text>{row.summary}</Text> <Flags keys={row.evidence} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {GROUPS.map(({ status, title, intro, icon }) => {
        const group = numbered.filter(({ issue }) => issue.status === status);
        return group.length > 0 && (
          <div key={status} className="split">
            <div className={`split-head ${status}`}><h3><Icon name={icon} />{title} <span className="total">{count(group.length)}</span></h3><p>{intro}</p></div>
            <div>
              <ShowMore items={group} limit={25} noun="observations">
                {(shown) => shown.map(({ issue, index }) => (
                  <details key={issue.id} id={`finding-${index}`} className="finding" open={opened.has(index)} onToggle={(e) => onToggle(index, e.currentTarget.open)}>
                    <summary><span className="finding-title"><Text>{issue.title}</Text></span><span className={status === "review_required" ? "badge review" : "badge"}>{RULE_INFO[issue.ruleId].label}</span></summary>
                    <dl>
                      <dt>What was found</dt><dd><Text>{issue.what}</Text></dd>
                      {issue.hypothetical && <><dt><Term name="hypothetical">Hypothetical only</Term></dt><dd className="hypothetical"><Text>{issue.hypothetical}</Text></dd></>}
                      {(issue.evidence.length > 0 || issue.years.length > 0) && <><dt>Years and filings</dt><dd>{issue.years.length > 0 && <Text>{`${issue.years.map(fyLabel).join(", ")} `}</Text>}<Flags keys={issue.evidence} /></dd></>}
                      <dt>Why it matters</dt><dd><Text>{issue.impact}</Text></dd>
                      <dt>How it was handled</dt><dd><Text>{issue.handling}</Text></dd>
                      <dt>Does it change the figures?</dt><dd>{RULE_INFO[issue.ruleId].analysis}</dd>
                      <dt>What not to assume</dt><dd><Text>{issue.limitation}</Text></dd>
                    </dl>
                  </details>
                ))}
              </ShowMore>
            </div>
          </div>
        );
      })}
      {assessment.state !== "no_records" && <div className="split">
        <div className="split-head"><h3>What these filings cannot tell you</h3></div>
        <dl className="unknowns">{UNKNOWNS.map(([what, why]) => <div key={what}><dt>{what}</dt><dd>{why}</dd></div>)}</dl>
      </div>}
    </section>
  );
}
