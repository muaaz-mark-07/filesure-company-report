import type { CoverageRow, FilingStatus, TimelineEvent } from "../domain/types";

export const STATUS_LABEL: Record<FilingStatus, string> = {
  used: "Used", duplicate: "Duplicate, not counted", superseded: "Replaced by a revision",
  matching: "Same figures, not counted again",
  conflict: "Records disagree, not used", excluded: "Left out of yearly figures", invalid: "Could not be read", unclassified: "Not interpreted",
};

export const COVERAGE_LABEL: Record<CoverageRow["state"], string> = {
  complete: "Complete", partial: "Partial", none: "None supplied", recorded: "Recorded", clear: "None found", attention: "Needs verification",
};

export const CATEGORY: Record<TimelineEvent["kind"], string> = {
  incorporation: "Company", accounts: "Accounts", annual_return: "Annual returns", share_allotment: "Shares",
  loan_registered: "Loans", loan_repaid: "Loans", director_joined: "Directors", director_left: "Directors", unknown: "Other",
};
