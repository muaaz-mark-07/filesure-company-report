import type { TimelineEvent } from "../domain/types";

const PATHS: Record<TimelineEvent["kind"], string> = {
  incorporation: "M4 20h16M6 20V5h8v15M14 10h4v10M9 9h2M9 13h2",
  accounts: "M5 20V11M10 20V6M15 20v-7M20 20V4",
  missing_accounts: "M5 20v-2M10 20v-2M15 20v-2M20 20v-2M5 13v-2M10 13v-2M15 13v-2M20 13v-2",
  annual_return: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  share_allotment: "M12 3a9 9 0 1 0 9 9h-9zM16 3.5A9 9 0 0 1 20.5 8H16z",
  loan_registered: "M3 9l9-5 9 5zM5 9v8M10 9v8M14 9v8M19 9v8M3 20h18",
  loan_repaid: "M3 9l9-5 9 5zM5 9v8M10 9v8M14 9v8M19 9v8M3 20h18",
  director_joined: "M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 21c0-4 3-7 7-7s7 3 7 7M19 7v6M16 10h6",
  director_left: "M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 21c0-4 3-7 7-7s7 3 7 7M16 10h6",
  unknown: "M6 3h8l4 4v14H6zM14 3v4h4",
};

export const Icon = ({ kind }: { kind: TimelineEvent["kind"] }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[kind]} /></svg>
);
