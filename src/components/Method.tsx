import { config } from "../domain/config";

const RULES: [string, string][] = [
  ["Units", "Rupees, lakhs and crores are converted exactly to paise before anything is compared. An amount too long to hold exactly is shown as unavailable, and any rounding is reported. Any other unit is left out, not guessed."],
  ["Duplicates", "Two records are the same only if their ID and all their content match once dates and amounts are written one way. If the ID matches but the content does not, neither is used."],
  ["Revisions", "A later filing replaces an earlier one only if it is marked “Revised”. The earlier version stays visible."],
  ["Missing years", "A year without accounts is a gap, never zero. The next year is compared with the last one available, and labelled that way."],
  ["Loans", "A repayment is matched to a registration only if both state the same loan reference. Lender, amount and filing ID are never used to match them or to put them in order."],
  ["Dates", "The timeline uses filing dates from the records and nothing else. A filing date is not the day something happened."],
  ["Unknown filing types", "They are kept as filed, flagged, and not interpreted."],
  ["Growth", "(This year − earlier year) ÷ earlier year. It is not calculated when the earlier figure is zero, negative or missing."],
  ["Margin", "Profit ÷ revenue, using “profit” as the filing names it. It is not calculated when revenue is zero, negative or missing."],
  ["Unusual movements", `Revenue falling by ${-config.notableFallPct}% or rising by ${config.notableRisePct}% is pointed out. A fall of ${-config.reviewFallPct}% or a rise of ${config.reviewRisePct}% is marked for review.`],
  ["Limits", "The report knows only what is in the file. It is not accounting, legal or investment advice."],
];

export const Method = () => (
  <section id="method" className="section" aria-labelledby="method-title">
    <h2 id="method-title">How the figures were prepared</h2>
    <dl className="method">{RULES.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>
  </section>
);
