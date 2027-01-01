/** What each rule means to a reader: its status label, and whether it changes the yearly figures. */
export const RULE_INFO = {
  "unit-worth-checking": { label: "Review recommended", analysis: "Possibly. If the unit is wrong, so are this year’s figures and the changes into and out of it." },
  "conflicting-records": { label: "Review recommended", analysis: "Yes. Nothing from these records is used in the figures." },
  "loan-filing-order": { label: "Review recommended", analysis: "No. Loans are not part of the revenue and profit figures." },
  "missing-year": { label: "Data unavailable", analysis: "Yes. The year has no figures, and the next one cannot be compared year on year." },
  "large-revenue-change": { label: "Unusual movement", analysis: "No. Both figures are used as filed." },
  "negative-revenue": { label: "Review recommended", analysis: "Yes. No margin is worked out for the year, and no growth is worked out from it." },
  "unusual-margin": { label: "Unusual movement", analysis: "No. The margin is calculated in the usual way." },
  "accounts-before-year-end": { label: "Review recommended", analysis: "No. The figures are used for the financial year written on the filing." },
  "profit-to-loss": { label: "Unusual movement", analysis: "No. Both figures are used as filed." },
  "short-first-year": { label: "Information", analysis: "No, but read the growth into the second year with care." },
  "duplicate-record": { label: "Duplicate detected", analysis: "No. The record is counted once." },
  "revision-applied": { label: "Revised filing", analysis: "Yes. The revised figures are used in place of the first ones." },
  "mixed-units": { label: "Information", analysis: "No. Amounts are converted before they are compared." },
  "missing-annual-returns": { label: "Data unavailable", analysis: "No. Shareholder numbers are not part of the yearly figures." },
  "company-name-missing": { label: "Data unavailable", analysis: "No. The filings can still be read." },
  "record-invalid": { label: "Review recommended", analysis: "Yes. The record is not used." },
  "date-invalid": { label: "Data unavailable", analysis: "No, unless the date is needed to tell which revision is latest." },
  "year-invalid": { label: "Data unavailable", analysis: "Yes. Any figures in the filing are left out of the yearly view." },
  "field-unusable": { label: "Data unavailable", analysis: "Yes, if the field is revenue or profit. It is then shown as unavailable." },
  "unit-unsupported": { label: "Data unavailable", analysis: "Yes. The filing’s amounts are left out." },
} as const satisfies Record<string, { label: string; analysis: string }>;

export type RuleId = keyof typeof RULE_INFO;
