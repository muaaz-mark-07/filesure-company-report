const PATHS = {
  verify: "M12 4l9 16H3zM12 10v4M12 17v.2",
  down: "M6 9l6 6 6-6",
  back: "M15 6l-6 6 6 6",
  forward: "M9 6l6 6-6 6",
  search: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l5 5",
  descending: "M12 5v14M6 13l6 6 6-6",
  ascending: "M12 19V5M6 11l6-6 6 6",
};
export type IconName = keyof typeof PATHS;

/** Always beside a word that says the same thing, so it is hidden from screen readers. */
export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
);
