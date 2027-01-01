import * as z from "zod/mini";
import { parseJson, type WrittenNumbers } from "./decimal";
import { loanReference } from "./loans";
import { parseDate, parseFinancialYear, parseUnit, SUPPORTED_UNITS, toMoney } from "./normalize";
import type { RuleId } from "./ruleInfo";
import type { Filing, FilingDetail, Issue } from "./types";

const text = z.string().check(z.trim(), z.minLength(1));
const baseSchema = z.looseObject({ id: text, form: text, filed: text });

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

export interface Ingested {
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
  try {
    ({ json, written } = parseJson(source));
  } catch (error) {
    return { ok: false, title: "The filings file is not valid JSON", detail: `Fix the syntax and reload. The parser said: ${(error as Error).message}` };
  }
  const top = z.looseObject({ filings: z.array(z.unknown()) }).safeParse(json);
  if (!top.success) return { ok: false, title: "No list of filings was found", detail: "The file must be a JSON object with a “filings” list." };

  const issues: Issue[] = [];
  const company = text.safeParse(top.data.company);
  if (!company.success) {
    issues.push({
      id: "company-name", ruleId: "company-name-missing", group: "structure", severity: "warning", status: "review_required",
      title: "The file does not name the company", summary: "The company name is missing or blank.", what: "The “company” field is missing or blank.",
      impact: "The report cannot say who the filings belong to.", handling: "The name is shown as unavailable.",
      limitation: "The filings themselves can still be read.", evidence: [], years: [],
    });
  }
  const note = text.safeParse(top.data.note);
  return {
    ok: true,
    company: company.success ? company.data : "Company name unavailable",
    note: note.success ? note.data : null,
    filings: top.data.filings.map((raw, index) => readRecord(raw, index + 1, issues, raw && typeof raw === "object" ? written.get(raw) ?? {} : {})),
    issues,
  };
}

function readRecord(raw: unknown, position: number, issues: Issue[], written: Filing["written"]): Filing {
  const base = baseSchema.safeParse(raw);
  const loose = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const str = (value: unknown, fallback: string) => (typeof value === "string" && value.trim() ? value.trim() : fallback);
  const id = str(loose.id, `Record ${position}`);
  const key = `${id}#${position}`;
  const problem = (ruleId: RuleId, title: string, what: string, impact: string, handling: string) =>
    issues.push({
      id: `${ruleId}:${key}:${issues.length}`, ruleId, group: "record", severity: "warning", status: "review_required",
      title, summary: what, what, impact, handling, limitation: "The file does not show what the value should be.", next: `Compare ${id} with the source document.`, evidence: [key], years: [],
    });

  const filing: Filing = {
    key, position, id, form: str(loose.form, "Unknown form"), filed: null, filedRaw: str(loose.filed, "Not given"), fy: null,
    detail: { kind: "unknown" }, status: "used", statusReason: "Read and used as filed.", related: [], raw, written,
  };

  if (!base.success) {
    const fields = [...new Set(base.error.issues.map((i) => i.path[0]).filter(Boolean))].join(", ");
    filing.status = "invalid";
    filing.statusReason = fields ? `Required fields are missing or unreadable: ${fields}.` : "This entry is not a filing record.";
    problem("record-invalid", `Record ${position} could not be read`, filing.statusReason, "It is left out of every calculation and the timeline.", "The original entry stays in the filing list.");
    return filing;
  }

  filing.filed = parseDate(base.data.filed);
  if (!filing.filed) problem("date-invalid", `${id} has an unreadable filing date`, `The date reads “${base.data.filed}”.`, "The filing cannot be placed in order.", "It is listed under “Date unavailable”. No date was guessed.");

  if (loose.financial_year != null) {
    filing.fy = typeof loose.financial_year === "string" ? parseFinancialYear(loose.financial_year) : null;
    if (filing.fy === null) problem("year-invalid", `${id} has an unreadable financial year`, `The year reads “${String(loose.financial_year)}”.`, "Its figures cannot be compared with other years.", "The filing is kept but left out of the yearly figures.");
  }

  /** Reads one field. A missing or wrong-typed value becomes null and is reported, never zero. */
  const field = <T,>(name: string, schema: z.ZodMiniType<T>): T | null => {
    const result = schema.safeParse(loose[name]);
    if (result.success && !(name in written)) return result.data;
    const missing = loose[name] == null || loose[name] === "";
    problem("field-unusable", `${id} has no usable ${name.replace("_inr", "").replaceAll("_", " ")}`,
      missing ? `The “${name}” field is missing or blank.` : `The “${name}” field holds ${written[name] ?? JSON.stringify(loose[name])}, which is not the expected kind of value.`,
      "The value is shown as unavailable, not as zero.", "The original entry is unchanged.");
    return null;
  };
  const money = (name: string, unit: string) => {
    const label = name.replace("_inr", "").replaceAll("_", " ");
    const digits = name in written ? written[name]! : field(name, amount);
    if (digits === null && !(name in written)) return null;
    const result = digits === null ? null : toMoney(digits, unit);
    if (!result) {
      problem("amount-precision", `${id} has a ${label} too long to convert exactly`, `The “${name}” field reads ${digits ?? String(loose[name])} ${unit}. Amounts are held exactly to the paisa, up to about ₹9 lakh crore.`,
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
      if (loose.financial_year == null) problem("year-invalid", `${id} has no financial year`, "An accounts filing must say which year it covers.", "Its figures cannot be compared with other years.", "The filing is kept but left out of the yearly figures.");
      const unit = typeof loose.unit === "string" ? loose.unit : "";
      const supported = parseUnit(unit) !== null;
      if (!supported) problem("unit-unsupported", `${id} does not state a unit we can convert`, unit ? `The unit reads “${unit}”. Supported units are ${SUPPORTED_UNITS.join(", ")}.` : "No unit is given.", "Its amounts cannot be compared with other years.", "The figures are left out of the yearly totals. No unit was guessed.");
      filing.detail = {
        kind, revised: typeof loose.note === "string" && /^revised\b/i.test(loose.note.trim()),
        revenue: supported ? money("revenue", unit) : null, profit: supported ? money("profit", unit) : null,
      };
      break;
    }
    case "annual_return":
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
