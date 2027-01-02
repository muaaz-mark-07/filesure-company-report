import { sameDecimal } from "./decimal";
import { fieldName, fyLabel, list } from "./format";
import { groupBy } from "./groupBy";
import type { Filing } from "./types";

const readable = (f: Filing) => f.status !== "invalid";
const fields = (f: Filing) => f.raw as Record<string, unknown>;

/** One way of writing a value: no blank fields, no stray spaces, fields in alphabetical order. */
function plain(value: unknown): unknown {
  if (typeof value === "string") return value.trim().replace(/\s+/g, " ");
  if (Array.isArray(value)) return value.map(plain);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([name, v]) => [name, plain(v)] as const).filter(([, v]) => v != null && v !== "").sort(([a], [b]) => (a < b ? -1 : 1)));
}

/** What a record says once harmless differences in writing are set aside. The ID is not part of it. */
function content(f: Filing): Record<string, unknown> {
  const said = { ...(plain(fields(f)) as Record<string, unknown>) };
  delete said.id;
  said.form = f.form.toLowerCase();
  said.filed = f.filed ?? f.filedRaw;
  if (f.fy !== null) said.financial_year = f.fy;
  for (const [name, digits] of Object.entries(f.written)) said[name] = { written: digits ?? "unknown", value: fields(f)[name] };
  for (const { name, values } of f.repeated) said[name] = { values };
  if (f.detail.kind === "accounts") {
    const { revenue, profit } = f.detail;
    if (revenue) said.revenue = { paise: revenue.paise };
    if (profit) said.profit = { paise: profit.paise };
    // A unit matters by what it does to the amounts. It is compared as written only if an amount could not be read.
    if (revenue && profit) delete said.unit;
  }
  return said;
}

const fingerprint = (f: Filing) => JSON.stringify(plain(content(f)));

/** The fields in which two records say different things, by their everyday names. */
function differences(a: Filing, b: Filing): string[] {
  const [x, y] = [content(a), content(b)];
  const same = (name: string) => JSON.stringify(plain(x[name]) ?? null) === JSON.stringify(plain(y[name]) ?? null);
  return [...new Set([...Object.keys(x), ...Object.keys(y)])].filter((name) => !same(name)).map(fieldName);
}

const writtenAlike = (a: Filing, b: Filing) =>
  JSON.stringify(a.written) === JSON.stringify(b.written)
  && Object.keys({ ...fields(a), ...fields(b) }).every((name) => JSON.stringify(fields(a)[name]) === JSON.stringify(fields(b)[name]));

const differText = (records: Filing[]) => {
  const names = [...new Set(records.slice(1).flatMap((f) => differences(records[0]!, f)))];
  return names.length ? ` They differ in ${list(names)}.` : "";
};

/** Marks repeats and contradictions among records that share a filing ID. Returns new objects. */
export function resolveDuplicates(filings: Filing[]): Filing[] {
  const updates = new Map<string, Partial<Filing>>();
  for (const group of groupBy(filings.filter((f) => readable(f) && f.idGiven), (f) => f.id).values()) {
    if (group.length < 2) continue;
    const versions = [...groupBy(group, fingerprint).values()];
    const firsts = versions.map((v) => v[0]!);
    for (const [first, ...copies] of versions as [Filing, ...Filing[]][]) {
      const others = firsts.filter((f) => f !== first).map((f) => f.key);
      for (const copy of copies) {
        const match = writtenAlike(first, copy) ? "exact" : "equivalent";
        updates.set(copy.key, { status: "duplicate", match, related: [first.key, ...copies.filter((c) => c !== copy).map((c) => c.key)], statusReason: `Repeats record ${first.position} (${first.id})${match === "exact" ? "" : " once dates, spacing and amounts are written the same way"}. Not counted again.` });
      }
      const related = [...others, ...copies.map((c) => c.key)];
      if (others.length) updates.set(first.key, { status: "conflict", related, statusReason: `${firsts.length} records share the ID ${first.id} but say different things, so none of them is used.${differText(firsts)}` });
      else updates.set(first.key, { related, statusReason: `${first.status === "unclassified" ? `${first.statusReason} ` : ""}Counted once. The file repeats this record ${copies.length === 1 ? "once" : `${copies.length} times`}.` });
    }
  }
  return filings.map((f) => ({ ...f, ...updates.get(f.key) }));
}

const figures = (f: Filing) => (f.detail.kind === "accounts" && f.detail.revenue && f.detail.profit ? `${f.detail.revenue.paise}|${f.detail.profit.paise}` : null);
const sameFigures = (a: Filing, b: Filing) => figures(a) !== null && figures(a) === figures(b);
const isMarked = (f: Filing) => f.detail.kind === "accounts" && f.detail.revised;

/**
 * Settles which accounts speak for a year. In order:
 * 1. The latest filing explicitly marked revised, if every other one was filed earlier.
 * 2. If all of them give the same figures, the earliest. There is nothing to choose between.
 * 3. Otherwise none. A later date alone is not proof of a correction.
 * Records that contradict another with the same ID take part, so they cannot be bypassed by a third filing.
 */
export function resolveRevisions(filings: Filing[]): Filing[] {
  const updates = new Map<string, Partial<Filing>>();
  const byKey = new Map(filings.map((f) => [f.key, f]));
  const accounts = filings.filter((f) => f.detail.kind === "accounts" && (f.status === "used" || f.status === "conflict") && f.fy !== null);
  for (const [fy, group] of groupBy(accounts, (f) => f.fy!)) {
    if (group.length < 2) continue;
    // A record that contradicts something outside this year cannot be settled here.
    const settled = group.every((f) => f.status !== "conflict" || f.related.every((key) => byKey.get(key)!.status === "duplicate" || group.some((g) => g.key === key)));
    const byDate = [...group].sort((a, b) => (a.filed ?? "9999").localeCompare(b.filed ?? "9999") || a.position - b.position);
    const revised = byDate.findLast((f) => isMarked(f) && figures(f) && f.filed);
    const earlier = (f: Filing) => f.filed !== null && f.filed < revised!.filed!;
    const chosen = !settled ? undefined
      : revised && group.every((f) => f === revised || earlier(f) || sameFigures(f, revised)) ? revised
        : group.every((f) => sameFigures(f, byDate[0]!)) ? byDate[0] : undefined;
    for (const f of group) {
      const related = [...new Set([...f.related, ...group.filter((g) => g !== f).map((g) => g.key)])];
      if (!chosen) {
        const why = !group.some(isMarked) ? "none is marked “Revised”"
          : !revised ? "the one marked “Revised” has no readable date or figures"
            : "the one marked “Revised” is not clearly the last";
        updates.set(f.key, { related, status: "conflict", statusReason: `${group.length} different accounts exist for ${fyLabel(fy)} and ${settled ? why : "one shares its ID with a contradicting record"}, so none is used.${differText(group)}` });
      } else if (f === chosen) {
        const agree = group.filter((g) => g !== f && sameFigures(g, f) && !(f === revised && earlier(g)));
        updates.set(f.key, { related, status: "used", statusReason: f === revised && agree.length < group.length - 1 ? `Used for ${fyLabel(fy)} because it is marked “Revised” and was filed last.` : `Used for ${fyLabel(fy)}. ${list(agree.map((g) => g.id))} ${agree.length === 1 ? "gives" : "give"} the same figures, so nothing is added.` });
      } else if (chosen === revised && earlier(f)) {
        updates.set(f.key, { related, status: "superseded", statusReason: `Replaced by ${chosen.id}, which is marked “Revised”. Kept here for reference.` });
      } else {
        updates.set(f.key, { related, status: "matching", statusReason: `Gives the same revenue and profit for ${fyLabel(fy)} as ${chosen.id}, so it is not counted again.${differText([chosen, f])}` });
      }
    }
  }
  return filings.map((f) => ({ ...f, ...updates.get(f.key) }));
}

/** Says so when a record was read but cannot support a yearly figure. It must never be described as used. */
function resolveExcluded(filings: Filing[]): Filing[] {
  return filings.map((f): Filing => {
    const d = f.detail;
    if (f.status !== "used" || (d.kind !== "accounts" && d.kind !== "annual_return")) return f;
    const absent = d.kind === "accounts" ? [!d.revenue && "revenue", !d.profit && "profit"].filter((x) => x !== false) : d.shareholders === null ? ["shareholder count"] : [];
    const nothing = d.kind === "accounts" ? absent.length === 2 : absent.length > 0;
    if (f.fy === null || nothing) {
      const lacks = [f.fy === null && "financial year", nothing && (d.kind === "accounts" ? "revenue or profit" : "shareholder count")].filter((x) => x !== false);
      return { ...f, status: "excluded", statusReason: `It has no usable ${list(lacks)}. The record is kept.` };
    }
    if (absent.length) return { ...f, statusReason: `${f.statusReason === AS_FILED ? "Used" : f.statusReason.replace(/\.$/, "")}, but its ${absent[0]} is unavailable.` };
    if (isMarked(f) && f.statusReason === AS_FILED) return { ...f, statusReason: "Used as filed. It is marked “Revised”, but the version it replaces is not in the file." };
    return f;
  });
}

export const AS_FILED = "Read and used as filed.";
export const resolve = (filings: Filing[]) => resolveExcluded(resolveRevisions(resolveDuplicates(filings)));

/** Records with different IDs, or none, that are otherwise identical. Grouped so a reader can check them, never merged. */
export const identicalUnderOtherIds = (filings: Filing[]) =>
  [...groupBy(filings.filter((f) => f.status === "used" && f.detail.kind !== "accounts"), fingerprint).values()].filter((group) => group.length > 1);

/** True when every way a field was written means the same. */
export const sameValues = (values: string[]) => values.every((v) => v === values[0] || sameDecimal(v, values[0]!));
