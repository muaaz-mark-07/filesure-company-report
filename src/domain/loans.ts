import { config } from "./config";
import { groupBy } from "./groupBy";
import type { Filing } from "./types";

export interface PossibleDiscrepancy { repaid: Filing; registrations: Filing[] }
export interface LoanLinks {
  /** Repayments that share a stated loan reference with a registration. */
  linked: { repaid: Filing; registrations: Filing[] }[];
  /** No reference connects these. They only look alike, and the repayment was filed first. */
  possible: PossibleDiscrepancy[];
  /** Loan filings that nothing in the file connects to another one. */
  unlinked: Filing[];
}

/** The loan reference stated in a record, such as a charge ID. Filing IDs are not loan references. */
export function loanReference(raw: Record<string, unknown>): string | null {
  for (const field of config.loanReferenceFields) {
    const value = raw[field];
    if ((typeof value === "string" && value.trim()) || Number.isSafeInteger(value)) return `${field} ${String(value).trim()}`;
  }
  return null;
}

/**
 * Only a shared stated reference links two loan filings. The same lender and amount never does:
 * a company can take the same loan twice.
 */
export function linkLoans(filings: Filing[]): LoanLinks {
  const reference = (f: Filing) => ("reference" in f.detail ? f.detail.reference : null);
  const look = (f: Filing) => ("reference" in f.detail && f.detail.lender && f.detail.amount ? `${f.detail.amount.paise}|${f.detail.lender.toLowerCase()}` : null);
  const loans = filings.filter((f) => f.status === "used" && "reference" in f.detail);
  const registered = loans.filter((f) => f.detail.kind === "loan_registered");
  const repaid = loans.filter((f) => f.detail.kind === "loan_repaid");

  const byReference = groupBy(registered.filter(reference), reference);
  const linked = repaid.flatMap((r) => {
    const registrations = reference(r) === null ? undefined : byReference.get(reference(r));
    return registrations ? [{ repaid: r, registrations }] : [];
  });
  const isLinked = new Set(linked.flatMap((l) => [l.repaid, ...l.registrations]));

  const alike = groupBy(registered.filter((f) => !isLinked.has(f) && f.filed && look(f)), look);
  const possible = repaid.flatMap((r) => {
    if (isLinked.has(r) || !r.filed || !look(r)) return [];
    // Two different stated references mean two different loans.
    const registrations = (alike.get(look(r)) ?? []).filter((f) => reference(r) === null || reference(f) === null);
    return registrations.length && registrations.every((f) => f.filed! > r.filed!) ? [{ repaid: r, registrations }] : [];
  });
  const mentioned = new Set(possible.flatMap((p) => [p.repaid, ...p.registrations]));
  return { linked, possible, unlinked: loans.filter((f) => !isLinked.has(f) && !mentioned.has(f)) };
}
