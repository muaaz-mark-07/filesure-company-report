import { scaleToInteger } from "./decimal";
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

/** Each unit as a power of ten, in rupees. */
const UNIT_POWER: Record<string, number> = { rupees: 0, lakhs: 5, crores: 7 };
const PAISE_POWER = 2;
const ALIASES: Record<string, string> = { rupee: "rupees", inr: "rupees", lakh: "lakhs", crore: "crores" };
export const SUPPORTED_UNITS = Object.keys(UNIT_POWER);

export function parseUnit(unit: unknown): string | null {
  if (typeof unit !== "string") return null;
  const name = unit.trim().toLowerCase();
  const canonical = ALIASES[name] ?? name;
  return Object.hasOwn(UNIT_POWER, canonical) ? canonical : null;
}

/**
 * Converts exactly, using decimal digits and not floating point. Returns null for an unsupported unit,
 * and for an amount too large to hold to the paisa, rather than guessing or rounding it away.
 */
export function toMoney(amount: number | string, unit: string): Money | null {
  const canonical = parseUnit(unit);
  if (!canonical) return null;
  const written = String(amount);
  const scaled = scaleToInteger(written, UNIT_POWER[canonical]! + PAISE_POWER);
  return scaled.ok ? { paise: scaled.value, rawAmount: Number(amount), rawUnit: unit, written, rounded: scaled.rounded } : null;
}
