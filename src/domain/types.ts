import type { RuleId } from "./ruleInfo";

/** Money is held as whole paise so that later arithmetic never uses rounded display values. */
export interface Money {
  paise: number;
  rawAmount: number;
  rawUnit: string;
  /** The digits as written in the file, which a number cannot always hold. */
  written: string;
  /** True when the amount was finer than one paisa. */
  rounded: boolean;
  /** The conversion applied: how many rupees one filed unit is. */
  rupeesPerUnit: number;
}

export type FilingDetail =
  | { kind: "incorporation"; directors: string[]; capital: Money | null }
  | { kind: "accounts"; revenue: Money | null; profit: Money | null; revised: boolean }
  | { kind: "annual_return"; shareholders: number | null }
  | { kind: "share_allotment"; shares: number | null; raised: Money | null }
  | { kind: "loan_registered" | "loan_repaid"; lender: string | null; amount: Money | null; reference: string | null }
  | { kind: "director_joined" | "director_left"; name: string | null }
  | { kind: "unknown" };

/**
 * What the pipeline decided to do with a source record. Nothing is ever deleted.
 * "duplicate": same ID and content. "matching": another record, but the same figures for the same year.
 * "excluded": read, but without what a yearly figure needs.
 */
export type FilingStatus = "used" | "duplicate" | "matching" | "superseded" | "conflict" | "excluded" | "invalid" | "unclassified";

export interface Filing {
  /** Unique per source record, because two records may share a filing ID. */
  key: string;
  /** Position in the source file, counted from 1. */
  position: number;
  /** As filed, or “Record 5” when the record gives none. */
  id: string;
  idGiven: boolean;
  form: string;
  /** Filing date as ISO, or null when it could not be read. Not an event date. */
  filed: string | null;
  filedRaw: string;
  /** Financial year, held as the calendar year in which it starts. */
  fy: number | null;
  detail: FilingDetail;
  status: FilingStatus;
  statusReason: string;
  /** For a duplicate: identical as written, or the same once harmless differences are set aside. */
  match?: "exact" | "equivalent";
  /** Keys of the other records that led to this status. */
  related: string[];
  /** The record exactly as parsed. Frozen, so nothing can change it. */
  raw: unknown;
  /** Fields the record gives more than once with different values. `raw` can hold only the last of them. */
  repeated: { name: string; values: string[] }[];
  /** Numbers in the record whose written digits JavaScript cannot hold. Null: digits unknown. */
  written: Record<string, string | null>;
}

export type IssueGroup = "structure" | "record" | "financial" | "chronology";
export type Severity = "info" | "warning" | "critical";
export type IssueStatus = "informational" | "resolved" | "review_required";

export interface Issue {
  id: string;
  ruleId: RuleId;
  group: IssueGroup;
  severity: Severity;
  status: IssueStatus;
  title: string;
  /** One sentence that makes sense on its own. */
  summary: string;
  /** The detail behind the summary. Same text as the summary when there is nothing to add. */
  what: string;
  impact: string;
  handling: string;
  limitation: string;
  /** What a figure would be under an assumption nobody has confirmed. Never used in a calculation. */
  hypothetical?: string;
  /** A step the reader can take, where there is one. */
  next?: string;
  /** The ID of an issue to look at first. */
  related?: string;
  /** Filing keys that support this issue. */
  evidence: string[];
  years: number[];
}

export type Category = "verify" | "missing" | "handled" | "context";
export type Effect = "unavailable" | "changes" | "may_affect" | "none" | "context";

/** An issue as the reader meets it. The issue keeps its own status and severity. */
export interface Finding {
  issue: Issue;
  /** Unique element ID, so a finding can be linked to. */
  anchor: string;
  category: Category;
  /** What sort of thing it is, in a word or two. */
  kind: string;
  effect: Effect;
  /** One sentence on the effect. */
  note: string;
}

export interface Change {
  /** "yoy" only for consecutive financial years. */
  kind: "yoy" | "previous_available";
  from: number;
  to: number;
  diffPaise: number;
  pct: number | null;
  /** Why pct is null. */
  pctUnavailable: string | null;
  formula: string;
  evidence: string[];
}

export interface Period {
  fy: number;
  /** "unusable": an accounts filing exists, but neither figure can be read. */
  status: "reported" | "missing" | "conflict" | "unusable";
  revenue: Money | null;
  profit: Money | null;
  marginPct: number | null;
  revenueChange: Change | null;
  profitChange: Change | null;
  /** The record the figures come from. */
  chosen: string | null;
  /** Every accounts record for the year, including ones not used. */
  evidence: string[];
  revisionApplied: boolean;
}

export interface Statement {
  title: string;
  text: string;
  evidence: string[];
  /** True when the statement asks the reader to check something. */
  caution?: boolean;
}

export interface TimelineEvent {
  key: string;
  /** Filing date from the source record. Never generated. */
  date: string | null;
  kind: FilingDetail["kind"];
  title: string;
  text: string;
  /** Worked out by this report, not stated in the filing. */
  calculated: string | null;
  fy: number | null;
  evidence: string[];
  tag: string | null;
}

export interface Story {
  headline: string;
  statements: Statement[];
}

export interface CoverageRow {
  id: "accounts" | "returns" | "directors" | "loans" | "unknown" | "unusable";
  label: string;
  /** Source records supplied, counting repeats and replaced versions. */
  records: number;
  /** "none": nothing supplied. "clear": checked, and there are none of these. */
  state: "complete" | "partial" | "none" | "recorded" | "clear" | "attention";
  summary: string;
  gaps: number[];
  evidence: string[];
}
export interface Coverage { rows: CoverageRow[] }

export interface Assessment {
  state: "no_records" | "unusable" | "no_accounts" | "partial" | "assessed" | "clear";
  title: string;
  text: string;
}

export type Outcome = "figures" | "events" | Exclude<FilingStatus, "used">;

/** Every source record under exactly one outcome. */
export interface Reconciliation {
  supplied: number;
  retained: number;
  /** True when the outcomes add up to the records supplied. */
  balanced: boolean;
  rows: { id: Outcome; label: string; meaning: string; keys: string[] }[];
}

export interface Report {
  reconciliation: Reconciliation;
  /** Names of fields at the top of the file that this report does not read. */
  otherFields: string[];
  coverage: Coverage;
  assessment: Assessment;
  company: string;
  note: string | null;
  filings: Filing[];
  periods: Period[];
  issues: Issue[];
  /** The same issues, sorted into what the reader should do with them. */
  findings: Finding[];
  timeline: TimelineEvent[];
  story: Story;
}

export type ReportResult = { ok: true; report: Report } | { ok: false; title: string; detail: string };
