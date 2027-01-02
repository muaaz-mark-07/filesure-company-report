import { buildPeriods } from "./analytics";
import { assess, buildCoverage } from "./coverage";
import { presentFindings } from "./findings";
import { ingest } from "./ingest";
import { findIssues } from "./quality";
import { reconcile } from "./reconcile";
import { resolve } from "./resolve";
import { buildStory, buildTimeline } from "./story";
import type { ReportResult } from "./types";

/**
 * The whole pipeline: text in, everything the page needs out. No React, no side effects.
 * `today` (YYYY-MM-DD) is passed in, so the same file and day always give the same report.
 */
export function buildReport(source: string, today?: string): ReportResult {
  const input = ingest(source);
  if (!input.ok) return input;
  const filings = resolve(input.filings);
  const periods = buildPeriods(filings);
  const issues = findIssues({ filings, periods, today }, input.issues);
  const coverage = buildCoverage(filings, periods);
  return {
    ok: true,
    report: {
      reconciliation: reconcile(input.supplied, filings, periods), otherFields: input.otherFields,
      company: input.company, note: input.note, filings, periods, issues, coverage,
      findings: presentFindings(issues),
      assessment: assess(filings, periods, issues, coverage),
      timeline: buildTimeline(filings, periods, issues),
      story: buildStory(filings, periods, issues),
    },
  };
}
