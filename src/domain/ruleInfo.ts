import type { Category, Effect } from "./types";

interface Info {
  /** Tells a possible error from a gap, a duplicate, a revision or an unusual but valid movement. */
  kind: string;
  category: Category;
  /** What it does to the revenue, profit and shareholder figures in this report. */
  effect: Effect;
  note: string;
  /** True when the finding means some information could not be assessed. */
  gap?: true;
}

/** How each rule is presented. Statuses and severities stay on the issue itself. */
export const RULE_INFO = {
  "unit-worth-checking": { kind: "Possible error", category: "verify", effect: "may_affect", note: "If the unit is wrong, so are this year’s figures." },
  "conflicting-records": { kind: "Records disagree", category: "verify", effect: "unavailable", note: "Nothing from these records is used in the figures." },
  "loan-date-possible": { kind: "Dates to check", category: "verify", effect: "none", note: "Loans are not part of the revenue and profit figures." },
  "loan-filing-order": { kind: "Dates to check", category: "verify", effect: "none", note: "Loans are not part of the revenue and profit figures." },
  "unknown-form": { kind: "Not interpreted", category: "verify", effect: "may_affect", note: "The figures leave out anything this filing says about revenue or profit." },
  "negative-revenue": { kind: "Possible error", category: "verify", effect: "may_affect", note: "No margin is worked out for the year, and no growth is worked out from it." },
  "accounts-before-year-end": { kind: "Dates to check", category: "verify", effect: "may_affect", note: "The figures are used for the financial year written on the filing." },
  "record-invalid": { kind: "Unreadable record", category: "verify", effect: "may_affect", note: "The record is not used, so anything it reports is left out." },
  "field-repeated": { kind: "Given twice", category: "verify", effect: "unavailable", note: "The value is left out wherever it would be used.", gap: true },
  "returns-disagree": { kind: "Records disagree", category: "verify", effect: "may_affect", note: "This is about shareholder numbers only. Revenue and profit are not affected." },
  "possible-duplicate": { kind: "Possible duplicate", category: "verify", effect: "none", note: "These filings are not part of the revenue and profit figures." },
  "future-date": { kind: "Dates to check", category: "verify", effect: "may_affect", note: "The date matters only if it decides which revision is latest." },
  "before-incorporation": { kind: "Dates to check", category: "verify", effect: "may_affect", note: "The figures are used for the financial year written on the filing." },
  "date-invalid": { kind: "Unreadable value", category: "verify", effect: "may_affect", note: "The date matters only if it decides which revision is latest.", gap: true },
  "year-invalid": { kind: "Unreadable value", category: "verify", effect: "unavailable", note: "Any figures in the filing are left out of the yearly view.", gap: true },
  "unit-unsupported": { kind: "Unknown unit", category: "verify", effect: "unavailable", note: "The filing’s amounts are left out.", gap: true },
  "amount-precision": { kind: "Not converted", category: "verify", effect: "unavailable", note: "The amount is left out, not rounded.", gap: true },
  "missing-year": { kind: "Missing", category: "missing", effect: "unavailable", note: "The year has no figures, and the next one cannot be compared year on year.", gap: true },
  "missing-annual-returns": { kind: "Missing", category: "missing", effect: "unavailable", note: "This is about shareholder numbers only. Revenue and profit are not affected.", gap: true },
  "field-unusable": { kind: "Missing", category: "missing", effect: "unavailable", note: "The value is shown as unavailable, never as zero.", gap: true },
  "id-missing": { kind: "Missing", category: "missing", effect: "none", note: "What the record says is still used.", gap: true },
  "company-name-missing": { kind: "Missing", category: "missing", effect: "none", note: "The filings can still be read.", gap: true },
  "loans-unlinked": { kind: "Missing", category: "missing", effect: "none", note: "Loans are not part of the revenue and profit figures." },
  "revision-applied": { kind: "Revised filing", category: "handled", effect: "changes", note: "Revenue, profit and margin for the year come from the revised filing." },
  "amount-rounded": { kind: "Rounded", category: "handled", effect: "changes", note: "The difference is at most half a paisa." },
  "same-figures": { kind: "Possible duplicate", category: "handled", effect: "none", note: "No amount is counted twice." },
  "date-day-first": { kind: "Dates read day first", category: "handled", effect: "none", note: "Revenue and profit are grouped by financial year, not by filing date." },
  "duplicate-record": { kind: "Duplicate", category: "handled", effect: "none", note: "No amount is counted twice." },
  "mixed-units": { kind: "Units converted", category: "handled", effect: "none", note: "The amounts are the same, written in one unit." },
  "large-revenue-change": { kind: "Unusual movement", category: "context", effect: "context", note: "No figure is changed." },
  "unusual-margin": { kind: "Unusual margin", category: "context", effect: "context", note: "No figure is changed." },
  "profit-to-loss": { kind: "Notable change", category: "context", effect: "context", note: "No figure is changed." },
  "short-first-year": { kind: "Likely short year", category: "context", effect: "may_affect", note: "Read the growth into the second year with care." },
} as const satisfies Record<string, Info>;

export type RuleId = keyof typeof RULE_INFO;
export const ruleInfo = (id: RuleId): Info => RULE_INFO[id];
