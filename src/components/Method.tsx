import { config } from "../domain/config";
import { Icon } from "./Icon";
import { Section } from "./Section";

type Entry = [title: string, text: string];

/** A real sequence: this is the order in which a record is handled. */
const STEPS: Entry[] = [
  ["Read the records", "Every record in the file is read on its own and kept exactly as written. One that cannot be read is listed and left out. It does not stop the rest."],
  ["Check each one", "A record needs an ID, a type, a date and the fields its type calls for. A value that is missing or unreadable is shown as unavailable."],
  ["Convert the units", "Rupees, lakhs and crores are converted exactly to paise before anything is compared. An amount too long to hold exactly is shown as unavailable, and any rounding is reported. Any other unit is left out, not guessed."],
  ["Set duplicates aside", "Two records are the same only if their ID and all their content match once dates and amounts are written one way. If the ID matches but the content does not, neither is used."],
  ["Choose the latest version", "A later filing replaces an earlier one only if it is marked “Revised”. The earlier version stays visible."],
  ["Calculate", "Growth is (this year − earlier year) ÷ earlier year. Margin is profit ÷ revenue, using “profit” as the filing names it. Neither is calculated when the figure it is divided by is zero, negative or missing."],
];

const DETAILS: { title: string; entries: Entry[] }[] = [
  { title: "What gets pointed out, and when", entries: [
    ["Unusual movements", `Revenue falling by ${-config.notableFallPct}% or rising by ${config.notableRisePct}% is pointed out. A fall of ${-config.reviewFallPct}% or a rise of ${config.reviewRisePct}% is marked as affecting interpretation. A profit margin outside −${Math.abs(config.marginReview.min)}% to ${config.marginReview.max}% is also pointed out. These limits decide what is highlighted, never what a figure is.`],
    ["Unit check", `A year is questioned when its revenue is at least ${config.unitCheck.outlierFactor} times away from both neighbouring years, and the same number in another unit would be within ${config.unitCheck.fitFactor} times of both. The filed figure is kept either way.`],
    ["Order of observations", "They are grouped by what you may want to do. In each group, those that touch the figures come first."],
  ] },
  { title: "Missing and unknown information", entries: [
    ["Missing years", "A year without accounts is a gap, never zero. The next year is compared with the last one available, and labelled that way."],
    ["Unknown filing types", "They are kept as filed, flagged, and not interpreted."],
  ] },
  { title: "Dates and loans", entries: [
    ["Dates", "The timeline uses filing dates from the records and nothing else. A filing date is not the day something happened."],
    ["Loans", "A repayment is matched to a registration only if both state the same loan reference. Lender, amount and filing ID are never used to match them or to put them in order."],
  ] },
];

export const Method = () => (
  <Section id="method" title="Methodology" lead="How a filing becomes a figure in this report, and the rules behind each observation.">
    <div className="method sheet">
      <ol className="steps">{STEPS.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
      <div className="method-more">
        {DETAILS.map(({ title, entries }, i) => (
          <details key={title} open={i === 0}>
            <summary><h3>{title}</h3><Icon name="down" /></summary>
            <dl>{entries.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>
          </details>
        ))}
        <div className="limits"><h3>Limits</h3><p>The report knows only what is in the file. It is not accounting, legal or investment advice.</p></div>
      </div>
    </div>
  </Section>
);
