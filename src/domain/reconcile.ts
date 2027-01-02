import type { Filing, Outcome, Period, Reconciliation } from "./types";

const LABEL: Record<Outcome, [label: string, meaning: string]> = {
  figures: ["Used for yearly figures", "One accounts filing for each year."],
  events: ["Used for events and shareholders", "Shown in the timeline and story. They add nothing to revenue or profit."],
  duplicate: ["Repeats of another record", "Counted once. The repeat is kept."],
  matching: ["Same figures as another filing", "A different record for a year that is already counted. It is not counted again."],
  superseded: ["Replaced by a revised filing", "Kept, so that both versions can be compared."],
  conflict: ["Contradicted by another record", "None of the versions is used."],
  excluded: ["Left out of yearly figures", "Read, but without a usable year, unit or value."],
  unclassified: ["Type not recognised", "Kept as filed and not interpreted."],
  invalid: ["Could not be read", "Kept as supplied."],
};

/** Gives every source record exactly one outcome, so the counts must add up to what was supplied. */
export function reconcile(supplied: number, filings: Filing[], periods: Period[]): Reconciliation {
  const chosen = new Set(periods.map((p) => p.chosen));
  const outcomeOf = (f: Filing): Outcome => (f.status !== "used" ? f.status : chosen.has(f.key) ? "figures" : "events");
  const rows = (Object.keys(LABEL) as Outcome[]).map((id) => ({ id, label: LABEL[id][0], meaning: LABEL[id][1], keys: filings.filter((f) => outcomeOf(f) === id).map((f) => f.key) }));
  return { supplied, retained: filings.length, balanced: rows.reduce((sum, r) => sum + r.keys.length, 0) === supplied && new Set(filings.map((f) => f.key)).size === supplied, rows };
}
