const PATHS = {
  Company: "M4 20h16M6 20V5h8v15M14 10h4v10M9 9h2M9 13h2",
  Accounts: "M5 20v-9M10 20V6M15 20v-7M20 20V4",
  "Annual returns": "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  Shares: "M12 3a9 9 0 1 0 9 9h-9zM16 3.5A9 9 0 0 1 20.5 8H16z",
  Loans: "M3 9l9-5 9 5zM5 9v8M10 9v8M14 9v8M19 9v8M3 20h18",
  Directors: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-7 8-7s8 3 8 7",
  Other: "M6 3h8l4 4v14H6zM14 3v4h4",
  review: "M12 4 2.5 20h19zM12 10v4M12 17v.01",
  done: "M5 12.5l4.5 4.5L19 7.5",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8v.01",
} as const;
export type IconName = keyof typeof PATHS;

export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
);
