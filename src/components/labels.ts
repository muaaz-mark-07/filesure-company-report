import type { IconName } from "./Icon";
import type { CoverageRow, FilingStatus, TimelineEvent } from "../domain/types";

export const STATUS_LABEL: Record<FilingStatus, string> = {
  used: "Used", duplicate: "Duplicate, not counted", superseded: "Replaced by a revision",
  conflict: "Records disagree, not used", invalid: "Could not be read", unclassified: "Not interpreted",
};

export const COVERAGE_LABEL: Record<CoverageRow["state"], string> = {
  complete: "Complete", partial: "Partial", none: "None supplied", recorded: "Recorded", clear: "None found", attention: "Needs verification",
};

export const CATEGORY: Record<TimelineEvent["kind"], string> = {
  incorporation: "Company", accounts: "Accounts", annual_return: "Annual returns", share_allotment: "Shares",
  loan_registered: "Loans", loan_repaid: "Loans", director_joined: "Directors", director_left: "Directors", unknown: "Other",
};

export const CATEGORY_ICON: Record<string, IconName> = { Company: "company", Accounts: "accounts", "Annual returns": "returns", Shares: "shares", Loans: "loans", Directors: "directors", Other: "other" };
