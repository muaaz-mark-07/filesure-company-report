import * as z from "zod/mini";
import { config } from "./config";
import { parseJson, type WrittenNumbers } from "./decimal";
import { fieldName } from "./format";
import { loanReference } from "./loans";
import { parseDate, parseFinancialYear, parseUnit, SUPPORTED_UNITS, toMoney } from "./normalize";
import { findRepeatedFields, type RepeatedField } from "./repeats";
import { AS_FILED, sameValues } from "./resolve";
import type { RuleId } from "./ruleInfo";
import { groupBy } from "./groupBy";
import type { Filing, FilingDetail, Issue } from "./types";

const text = z.string().check(z.trim(), z.minLength(1));

const amount = z.number();
const wholeCount = z.int().check(z.nonnegative());

const KINDS: Record<string, FilingDetail["kind"]> = {
  "incorporation": "incorporation",
  "accounts": "accounts",
  "annual return": "annual_return",
  "share allotment": "share_allotment",
  "loan registered": "loan_registered",
  "loan repaid": "loan_repaid",
  "director joined": "director_joined",
  "director left": "director_left",
};

/** The fields read for each type. Anything else in a record is kept and shown, but not interpreted. */
const READ: Record<FilingDetail["kind"], string[]> = {
  incorporation: ["directors", "capital_inr"], accounts: ["unit", "revenue", "profit", "note"], annual_return: ["shareholders"], share_allotment: ["shares", "raised_inr"],
  loan_registered: ["lender", "amount_inr", ...config.loanReferenceFields], loan_repaid: ["lender", "amount_inr", ...config.loanReferenceFields],
  director_joined: ["name"], director_left: ["name"], unknown: [],
};
export const notInterpreted = (f: Filing): string[] =>
  f.raw && typeof f.raw === "object" ? Object.entries(f.raw).filter(([name, value]) => value != null && !["id", "form", "filed", "financial_year", ...READ[f.detail.kind]].includes(name)).map(([name]) => name) : [];

export interface Ingested {
  supplied: number;
  otherFields: string[];
  company: string;
  note: string | null;
  filings: Filing[];
  issues: Issue[];
}
export type IngestResult = ({ ok: true } & Ingested) | { ok: false; title: string; detail: string };

/** Parses the file, then each record on its own, so one bad record cannot take down the rest. */
export function ingest(source: string): IngestResult {
  if (!source.trim()) return { ok: false, title: "The filings file is empty", detail: "Add a JSON file with a company name and a list of filings, then reload." };
  let json: unknown;
  let written: WrittenNumbers;
  let repeated: RepeatedField[];
  try {
    ({ json, written } = parseJson(source));
    repeated = findRepeatedFields(source).filter((r) => !sameValues(r.values));
  } catch (error) {
    return { ok: false, title: "The filings file is not valid JSON", detail: `Fix the syntax and reload. The parser said: ${(error as Error).message}` };
  }
  const top = z.looseObject({ filings: z.array(z.unknown()) }).safeParse(json);
  if (!top.success) return { ok: false, title: "No list of filings was found", detail: "The file must be a JSON object with a “filings” list." };

  const atTop = repeated.filter((r) => r.path.length === 0).map((r) => r.name);
  if (atTop.includes("filings")) return { ok: false, title: "The file has more than one list of filings", detail: "Only one of them can be read, so the others would be lost. Join them into a single “filings” list, then reload." };

  const issues: Issue[] = [];
  const company = text.safeParse(atTop.includes("company") ? undefined : top.data.company);
  if (!company.success) {
    issues.push({
      id: "company-name", ruleId: "company-name-missing", group: "structure", severity: "warning", status: "review_required",
      title: "The file does not name the company", summary: atTop.includes("company") ? "The file gives more than one company name." : "The company name is missing or blank.", what: atTop.includes("company") ? `The “company” field appears more than once: ${repeated.find((r) => r.name === "company" && !r.path.length)!.values.join(" and ")}.` : "The “company” field is missing or blank.",
      impact: "The report cannot say who the filings belong to.", handling: "The name is shown as unavailable.",
      limitation: "The filings themselves can still be read.", evidence: [], years: [],
    });
  }
  const note = text.safeParse(top.data.note);
  const inRecord = groupBy(repeated.filter((r) => r.path[0] === "filings" && r.path.length > 1), (r) => r.path[1] as number);
  return {
    ok: true,
    supplied: top.data.filings.length,
    otherFields: Object.keys(top.data).filter((name) => !["company", "filings"].includes(name) && (name !== "note" || !note.success)),
    company: company.success ? company.data : "Company name unavailable",
    note: note.success ? note.data : null,
    filings: top.data.filings.map((raw, index) => readRecord(raw, index + 1, issues, raw && typeof raw === "object" ? written.get(raw) ?? {} : {}, inRecord.get(index) ?? [])),
    issues,
  };
}

function readRecord(raw: unknown, position: number, issues: Issue[], written: Filing["written"], repeats: RepeatedField[]): Filing {
  const isRecord = Boolean(raw) && typeof raw === "object" && !Array.isArray(raw);
  // A field given twice with different values has no single reading, so it is set aside. A repeat deeper inside sets aside the whole field.
  const repeated = repeats.map((r) => (r.path.length === 2 ? { name: r.name, values: r.values } : { name: String(r.path[2]), values: r.values }));
  const unclear = new Set(repeated.map((r) => r.name));
  const loose = (isRecord ? Object.fromEntries(Object.entries(raw as object).filter(([name]) => !unclear.has(name))) : {}) as Record<string, unknown>;
  const str = (value: unknown, fallback: string) => (typeof value === "string" && value.trim() ? value.trim() : fallback);
  // An ID written as a number is still an ID.
  const given = Number.isSafeInteger(loose.id) ? String(loose.id) : str(loose.id, "");
  const id = given || `Record ${position}`;
  const key = `${id}#${position}`;
  const problem = (ruleId: RuleId, field: string, title: string, what: string, impact: string, handling: string) =>
    issues.push({
      id: `${ruleId}:${key}:${field}`, ruleId, group: "record", severity: "warning", status: "review_required",
      title, summary: what, what, impact, handling, limitation: "The file does not show what the value should be.", next: `Compare ${id} with the source document.`, evidence: [key], years: [],
    });

  const filing: Filing = {
    key, position, id, idGiven: given !== "", form: str(loose.form, "Unknown form"), filed: null, filedRaw: unclear.has("filed") ? "Given more than once" : str(loose.filed, loose.filed == null || loose.filed === "" ? "Not given" : JSON.stringify(loose.filed)), fy: null,
    detail: { kind: "unknown" }, status: "used", statusReason: AS_FILED, related: [], raw, repeated, written,
  };

  for (const { name, values } of repeated) {
    problem("field-repeated", name, `${id} gives its ${fieldName(name)} more than once`, `The “${name}” field holds different values: ${values.slice(0, 4).join(" and ")}.`, "The file gives more than one answer for the same thing.", "None of them was picked. The value is shown as unavailable, and all of them are listed with the original record.");
  }

  // Without a type nothing in a record can be read safely. Without an ID and a date there is nothing to identify it by.
  const form = text.safeParse(loose.form).success;
  const dated = str(loose.filed, "") !== "";
  if (!form || (!given && !dated)) {
    filing.status = "invalid";
    filing.statusReason = !isRecord ? "This entry is not a filing record." : !form ? "It has no readable filing type, so nothing in it can be interpreted." : "It has neither an ID nor a filing date, so it cannot be identified.";
    problem("record-invalid", "record", `Record ${position} could not be read`, filing.statusReason, "It is left out of every calculation and the timeline.", "The original entry stays in the filing list.");
    return filing;
  }

  if (!given) problem("id-missing", "id", `Record ${position} has no filing ID`, "The “id” field is missing or is not an ID.", "It cannot be looked up by ID, or checked against other records with the same ID.", `Its contents are used. This report calls it “${id}”, after its position in the file.`);
  filing.filed = dated ? parseDate(filing.filedRaw) : null;
  if (!filing.filed && !unclear.has("filed")) problem("date-invalid", "filed", dated ? `${id} has an unreadable filing date` : `${id} has no filing date`, dated ? `The date reads “${filing.filedRaw}”.` : "The “filed” field is missing or is not a date.", "The filing cannot be placed in order.", "It is listed under “Date unavailable”. No date was guessed.");

  if (loose.financial_year != null) {
    filing.fy = typeof loose.financial_year === "string" ? parseFinancialYear(loose.financial_year) : null;
    if (filing.fy === null) problem("year-invalid", "financial_year", `${id} has an unreadable financial year`, `The year reads “${String(loose.financial_year)}”.`, "Its figures cannot be compared with other years.", "The filing is kept but left out of the yearly figures.");
  }

  /** Reads one field. A missing or wrong-typed value becomes null and is reported, never zero. */
  const field = <T,>(name: string, schema: z.ZodMiniType<T>): T | null => {
    if (unclear.has(name)) return null;
    const result = schema.safeParse(loose[name]);
    if (result.success && !(name in written)) return result.data;
    const missing = loose[name] == null || loose[name] === "";
    problem("field-unusable", name, `${id} has no usable ${fieldName(name)}`,
      missing ? `The “${name}” field is missing or blank.` : `The “${name}” field holds ${written[name] ?? JSON.stringify(loose[name])}, which is not the expected kind of value.`,
      "The value is shown as unavailable, not as zero.", "The original entry is unchanged.");
    return null;
  };
  const money = (name: string, unit: string) => {
    const label = fieldName(name);
    if (unclear.has(name)) return null;
    const digits = name in written ? written[name]! : field(name, amount);
    if (digits === null && !(name in written)) return null;
    const result = digits === null ? null : toMoney(digits, unit);
    if (!result) {
      problem("amount-precision", name, `${id} has a ${label} too long to convert exactly`, `The “${name}” field reads ${digits ?? String(loose[name])} ${unit}. Amounts are held exactly to the paisa, up to about ₹9 lakh crore.`,
        "A rounded figure could be mistaken for the filed one.", "The value is shown as unavailable. It was not rounded to fit.");
      return null;
    }
    if (result.rounded) {
      issues.push({
        id: `amount-rounded:${key}:${name}`, ruleId: "amount-rounded", group: "record", severity: "info", status: "informational",
        title: `The ${label} in ${id} was rounded to the nearest paisa`, summary: "The filed amount is finer than one paisa.", what: `The “${name}” field reads ${digits} ${unit}, which is finer than one paisa.`,
        impact: "The converted amount differs from the filed one by half a paisa at most.", handling: "It was rounded to the nearest paisa, with halves rounded away from zero. The filed digits are kept.",
        limitation: "Such fine detail may come from how the file was made.", evidence: [key], years: filing.fy === null ? [] : [filing.fy],
      });
    }
    return result;
  };

  const kind = KINDS[filing.form.toLowerCase()] ?? "unknown";
  switch (kind) {
    case "incorporation":
      filing.detail = { kind, directors: field("directors", z.array(text)) ?? [], capital: money("capital_inr", "rupees") };
      break;
    case "accounts": {
      if (loose.financial_year == null && !unclear.has("financial_year")) problem("year-invalid", "financial_year", `${id} has no financial year`, "An accounts filing must say which year it covers.", "Its figures cannot be compared with other years.", "The filing is kept but left out of the yearly figures.");
      const unit = typeof loose.unit === "string" ? loose.unit : "";
      const supported = parseUnit(unit) !== null;
      if (!supported && !unclear.has("unit")) problem("unit-unsupported", "unit", `${id} does not state a unit we can convert`, unit ? `The unit reads “${unit}”. Supported units are ${SUPPORTED_UNITS.join(", ")}.` : "No unit is given.", "Its amounts cannot be compared with other years.", "The figures are left out of the yearly totals. No unit was guessed.");
      filing.detail = {
        kind, revised: typeof loose.note === "string" && /^revised\b/i.test(loose.note.trim()),
        revenue: supported ? money("revenue", unit) : null, profit: supported ? money("profit", unit) : null,
      };
      break;
    }
    case "annual_return":
      if (loose.financial_year == null && !unclear.has("financial_year")) problem("year-invalid", "financial_year", `${id} has no financial year`, "An annual return must say which year it covers.", "Its shareholder count cannot be placed in a year.", "The filing is kept, but its count is not given to any year.");
      filing.detail = { kind, shareholders: field("shareholders", wholeCount) };
      break;
    case "share_allotment":
      filing.detail = { kind, shares: field("shares", wholeCount), raised: money("raised_inr", "rupees") };
      break;
    case "loan_registered":
    case "loan_repaid":
      filing.detail = { kind, lender: field("lender", text), amount: money("amount_inr", "rupees"), reference: loanReference(loose) };
      break;
    case "director_joined":
    case "director_left":
      filing.detail = { kind, name: field("name", text) };
      break;
    case "unknown":
      filing.status = "unclassified";
      filing.statusReason = `“${filing.form}” is not a filing type this application recognises. It is kept as filed and not interpreted.`;
  }
  return filing;
}
