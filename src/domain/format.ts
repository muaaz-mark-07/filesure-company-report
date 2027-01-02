const PAISE_PER_RUPEE = 100;
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

export const fyLabel = (fy: number) => `FY ${fy}–${String((fy + 1) % 100).padStart(2, "0")}`;
export const fyShort = (fy: number) => `${fy}–${String((fy + 1) % 100).padStart(2, "0")}`;

// Building a formatter is slow, so each one is made once.
const formatters = [0, 1, 2].map((digits) => new Intl.NumberFormat("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits }));
const number = (value: number, digits: 0 | 1 | 2) => formatters[digits]!.format(value);

/** ₹11.25 crore, ₹8.91 lakh or ₹52,300, whichever reads most naturally. */
export function inr(paise: number): string {
  const sign = paise < 0 ? "−" : "";
  const rupees = Math.abs(paise) / PAISE_PER_RUPEE;
  const scaled = (divisor: number, word: string) => `${sign}₹${number(rupees / divisor, 2).replace(/\.00$/, "")} ${word}`;
  if (rupees >= 1e7) return scaled(1e7, "crore");
  if (rupees >= 1e5) return scaled(1e5, "lakh");
  return `${sign}₹${number(rupees, Number.isInteger(rupees) ? 0 : 2)}`;
}

/** Every digit, for checking: ₹4,12,90,000. */
export function inrFull(paise: number): string {
  const rupees = Math.abs(paise) / PAISE_PER_RUPEE;
  return `${paise < 0 ? "−" : ""}₹${number(rupees, Number.isInteger(rupees) ? 0 : 2)}`;
}

/** Plain number in lakh, for tables where every row shares a unit. */
export function inLakh(paise: number): string {
  const text = number(Math.abs(paise) / PAISE_PER_RUPEE / 1e5, 2);
  // A filed amount must never look like zero.
  return `${paise < 0 ? "−" : ""}${paise !== 0 && text === "0.00" ? "<0.01" : text}`;
}

export function percent(value: number, signed = false): string {
  const rounded = number(Math.abs(value), 1);
  // A small change must not read as no change.
  const text = `${value !== 0 && rounded === "0.0" ? "<0.1" : rounded}%`;
  if (value < 0) return `−${text}`;
  return signed && value > 0 ? `+${text}` : text;
}

/** Above a certain size a percentage misleads, so the change is given as “about 126 times”. */
export const times = (pct: number) => `about ${number(Math.round(pct / 100 + 1), 0)} times`;

export const count = (value: number) => number(value, 0);

export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`;
}

export function list(items: string[]): string {
  if (items.length < 2) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

/** A field name from the file in everyday words: “raised_inr” becomes “amount raised”. */
export const fieldName = (name: string) => ({ filed: "filing date", raised_inr: "amount raised", form: "filing type" })[name] ?? name.replace(/_inr$/, "").replaceAll("_", " ");

export const plural = (n: number, one: string, many = `${one}s`) => `${count(n)} ${n === 1 ? one : many}`;
