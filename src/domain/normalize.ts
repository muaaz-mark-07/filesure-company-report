import type { Money } from "./types";

/** Accepts only YYYY-MM-DD and DD/MM/YYYY (the two formats seen in filings). Anything else is null. */
export function parseDate(text: string): string | null {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
  const indian = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  const parts = iso ? [iso[1], iso[2], iso[3]] : indian ? [indian[3], indian[2], indian[1]] : null;
  if (!parts) return null;
  const [y, m, d] = parts.map(Number) as [number, number, number];
  const date = new Date(Date.UTC(y, m - 1, d));
  const real = date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  return real ? parts.join("-") : null;
}

/** "2018-19" becomes 2018. The second half must be the following year. */
export function parseFinancialYear(text: string): number | null {
  const match = /^(\d{4})-(\d{2})$/.exec(text.trim());
  if (!match) return null;
  const start = Number(match[1]);
  const valid = start >= 1900 && start <= 2100 && (start + 1) % 100 === Number(match[2]);
  return valid ? start : null;
}

const RUPEES_PER_UNIT: Record<string, number> = { rupees: 1, lakhs: 1e5, crores: 1e7 };
const ALIASES: Record<string, string> = { rupee: "rupees", inr: "rupees", lakh: "lakhs", crore: "crores" };
export const SUPPORTED_UNITS = Object.keys(RUPEES_PER_UNIT);

export function parseUnit(unit: unknown): string | null {
  if (typeof unit !== "string") return null;
  const name = unit.trim().toLowerCase();
  const canonical = ALIASES[name] ?? name;
  return Object.hasOwn(RUPEES_PER_UNIT, canonical) ? canonical : null;
}

/** Returns null for an unsupported unit rather than guessing one. */
export function toMoney(amount: number, unit: string): Money | null {
  const canonical = parseUnit(unit);
  if (!canonical || !Number.isFinite(amount)) return null;
  // `+ 0` turns -0 into 0.
  return { paise: Math.round(amount * RUPEES_PER_UNIT[canonical]! * 100) + 0, rawAmount: amount, rawUnit: unit };
}
