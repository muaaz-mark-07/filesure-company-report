const PATHS = {
  // Sections
  overview: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  financials: "M4 20h16M7 20v-7M12 20V5M17 20v-10",
  timeline: "M12 7v5l3 2M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z",
  quality: "M9 4h6v3H9zM9 5H6v16h12V5h-3M9 14l2 2 4-4",
  filings: "M3 6h6l2 2h10v11H3zM3 11h18",
  method: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  // Kinds of event
  company: "M5 21V4h9v17M14 10h5v11M3 21h18M8 8h3M8 12h3M8 16h3",
  accounts: "M4 20h16M7 20v-7M12 20V5M17 20v-10",
  returns: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3",
  shares: "M12 3v9h9A9 9 0 1 1 12 3zM16 3.8A9 9 0 0 1 20.2 8H16z",
  loans: "M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM6 10v4M18 10v4",
  directors: "M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM5 21c0-4 3-6 7-6s7 2 7 6",
  other: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.5v.2",
  // Groups of observations
  verify: "M12 4l9 16H3zM12 10v4M12 17v.2",
  missing: "M8.5 3.7a9 9 0 0 1 7 0M20.3 8.5a9 9 0 0 1 0 7M15.5 20.3a9 9 0 0 1-7 0M3.7 15.5a9 9 0 0 1 0-7M9 12h6",
  handled: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM8 12l3 3 5-6",
  context: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 11v5M12 8v.2",
  // Controls
  down: "M6 9l6 6 6-6",
  back: "M15 6l-6 6 6 6",
  forward: "M9 6l6 6-6 6",
  arrow: "M5 12h14M13 6l6 6-6 6",
  search: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l5 5",
  descending: "M12 5v14M6 13l6 6 6-6",
  ascending: "M12 19V5M6 11l6-6 6 6",
};
export type IconName = keyof typeof PATHS;

/** Always beside a word that says the same thing, so it is hidden from screen readers. */
export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
);
