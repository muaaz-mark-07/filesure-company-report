import { config } from "../domain/config";
import { Icon } from "./Icon";
import { Section } from "./Section";

/** In the order a record is handled. */
const TOPICS: [title: string, points: string[]][] = [
  ["Checking each record", [
    "Every record is read on its own and kept exactly as written. It needs an ID, a type, a date and the fields its type calls for.",
    "One that cannot be read is listed and left out. It does not stop the rest. Unknown filing types are kept, flagged and not interpreted.",
  ]],
  ["Converting units", ["Rupees, lakhs and crores are converted exactly to paise before anything is compared. Any other unit is left out, not guessed.", "An amount too long to hold exactly is shown as unavailable, and any rounding is reported."]],
  ["Finding duplicates", ["Two records are the same only if their ID and all their content match once dates and amounts are written one way. If the ID matches but the content does not, neither is used."]],
  ["Choosing the latest version", ["A later filing replaces an earlier one only if it is marked “Revised”. The earlier version stays visible."]],
  ["Missing years and values", ["A year without accounts is a gap, never zero. The next year is compared with the last one available, and labelled that way. A missing or unreadable value is shown as unavailable."]],
  ["Growth and margin", ["Growth is (this year − earlier year) ÷ earlier year. Margin is profit ÷ revenue, using “profit” as the filing names it.", "Neither is calculated when the figure it is divided by is zero, negative or missing."]],
  ["What gets pointed out", [
    `Revenue falling by ${-config.notableFallPct}% or rising by ${config.notableRisePct}%. A fall of ${-config.reviewFallPct}% or a rise of ${config.reviewRisePct}% is marked as affecting interpretation. A profit margin outside −${Math.abs(config.marginReview.min)}% to ${config.marginReview.max}% is also pointed out.`,
    `A year’s unit is questioned when its revenue is at least ${config.unitCheck.outlierFactor} times away from both neighbouring years, and the same number in another unit would be within ${config.unitCheck.fitFactor} times of both. The filed figure is kept either way.`,
    "These limits decide what is highlighted, never what a figure is. In each group, observations that touch the figures come first.",
  ]],
  ["Dates and loans", ["The timeline uses filing dates from the records and nothing else. A filing date is not the day something happened.", "A repayment is matched to a registration only if both state the same loan reference. Lender, amount and filing ID are never used to match them or to put them in order."]],
];

export const Method = () => (
  <Section id="method" title="Methodology" lead="How a filing becomes a figure here. The report knows only what is in the file. It is not accounting, legal or investment advice.">
    <div className="topics">
      {TOPICS.map(([title, points]) => (
        <details key={title}>
          <summary><h3>{title}</h3><Icon name="down" /></summary>
          {points.map((p) => <p key={p}>{p}</p>)}
        </details>
      ))}
    </div>
  </Section>
);
