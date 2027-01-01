import { groupBy } from "./groupBy";
import { fyLabel } from "./format";
import type { Filing } from "./types";

const readable = (f: Filing) => f.status !== "invalid";

/** Same content once dates and money are normalized. Field order and date format do not matter. */
function signature(f: Filing): string {
  const rest = Object.entries(f.raw as Record<string, unknown>)
    .filter(([name]) => !["filed", "unit", "revenue", "profit"].includes(name))
    .sort(([a], [b]) => a.localeCompare(b));
  const figures = f.detail.kind === "accounts"
    ? [f.detail.revenue?.paise ?? "unusable", f.detail.profit?.paise ?? "unusable"]
    : [];
  const raw = f.raw as Record<string, unknown>;
  // Figures that could not be read are compared as written.
  const unread = figures.includes("unusable") ? [raw.unit, raw.revenue, raw.profit] : [];
  // Digits too long for a number are compared as written, unless the figures already match exactly.
  const written = f.detail.kind === "accounts" && !unread.length ? null : f.written;
  return JSON.stringify([f.filed ?? f.filedRaw, figures, unread, rest, written]);
}

/** Marks repeats and contradictions among records that share a filing ID. Returns new objects. */
export function resolveDuplicates(filings: Filing[]): Filing[] {
  const byId = groupBy(filings.filter(readable), (f) => f.id);
  return filings.map((f) => {
    const group = readable(f) ? byId.get(f.id)! : [f];
    if (group.length < 2) return f;
    const first = group[0]!;
    const related = group.filter((g) => g !== f).map((g) => g.key);
    if (group.some((g) => signature(g) !== signature(first))) {
      return { ...f, status: "conflict", related, statusReason: `${group.length} records share the ID ${f.id} but say different things, so none of them is used.` };
    }
    if (f === first) return { ...f, related, statusReason: `${f.status === "unclassified" ? `${f.statusReason} ` : ""}Counted once. The file repeats this record ${group.length === 2 ? "once" : `${group.length - 1} times`}.` };
    return { ...f, status: "duplicate", related, statusReason: `Repeats record ${first.position} (${first.id}) once dates are written the same way. Not counted again.` };
  });
}

/**
 * When a year has several accounts filings, uses the latest one that is explicitly marked revised.
 * Without that marker the year is left unresolved: a later date alone is not proof of a correction.
 */
export function resolveRevisions(filings: Filing[]): Filing[] {
  const updates = new Map<string, Partial<Filing>>();
  const accounts = filings.filter((f) => f.detail.kind === "accounts" && f.status === "used" && f.fy !== null);
  for (const [fy, group] of groupBy(accounts, (f) => f.fy!)) {
    if (group.length < 2) continue;
    const latest = group
      .filter((f) => f.detail.kind === "accounts" && f.detail.revised && f.detail.revenue && f.detail.profit && f.filed)
      .sort((a, b) => b.filed!.localeCompare(a.filed!))[0];
    const clear = latest && group.every((f) => f === latest || (f.filed !== null && f.filed < latest.filed!));
    for (const f of group) {
      const related = [...f.related, ...group.filter((g) => g !== f).map((g) => g.key)];
      if (!clear) updates.set(f.key, { related, status: "conflict", statusReason: `${group.length} different accounts exist for ${fyLabel(fy)} and no single one is clearly the revision, so none is used.` });
      else if (f === latest) updates.set(f.key, { related, statusReason: `Used for ${fyLabel(fy)} because it is marked “Revised” and was filed last.` });
      else updates.set(f.key, { related, status: "superseded", statusReason: `Replaced by ${latest.id}, which is marked “Revised”. Kept here for reference.` });
    }
  }
  return filings.map((f) => ({ ...f, ...updates.get(f.key) }));
}

export const resolve = (filings: Filing[]) => resolveRevisions(resolveDuplicates(filings));
