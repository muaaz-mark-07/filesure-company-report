import { count, fyLabel, inr, inrFull, longDate } from "../domain/format";
import type { Filing, Money } from "../domain/types";
import { Sources } from "./Evidence";
import { STATUS_LABEL } from "./labels";
import { Text } from "./Text";

const money = (m: Money | null) => (m ? (inr(m.paise) === inrFull(m.paise) ? inr(m.paise) : `${inrFull(m.paise)} (${inr(m.paise)})`) + (m.rounded ? ", rounded to the paisa" : "") : "Unavailable");

const SHOWN = ["id", "form", "filed", "financial_year"];

/** The record as JSON, with long numbers exactly as written in the file. */
function original(f: Filing): string {
  const text = JSON.stringify(f.raw, (key, value: unknown) => (f.written[key] && typeof value === "number" ? `@@${f.written[key]}@@` : value), 2);
  return text.replace(/"@@([^"]+)@@"/g, "$1");
}

/** Each field as written in the file, next to how the report read it. */
function readings(f: Filing): [label: string, filed: string, read: string][] {
  const raw = (f.raw && typeof f.raw === "object" ? f.raw : {}) as Record<string, unknown>;
  const show = (name: string) => (f.written[name] ? f.written[name] : raw[name] == null ? "Not given" : Array.isArray(raw[name]) ? (raw[name] as unknown[]).join(", ") : String(raw[name]));
  const rows: [string, string, string][] = [["Filing date", f.filedRaw, f.filed ? longDate(f.filed) : "Unavailable"]];
  if (raw.financial_year != null) rows.push(["Financial year", show("financial_year"), f.fy === null ? "Unavailable" : fyLabel(f.fy)]);
  const d = f.detail;
  const unit = raw.unit == null ? "(no unit)" : String(raw.unit);
  switch (d.kind) {
    case "accounts": rows.push(["Revenue", `${show("revenue")} ${unit}`, money(d.revenue)], ["Profit", `${show("profit")} ${unit}`, money(d.profit)]); break;
    case "incorporation": rows.push(["Directors", show("directors"), d.directors.join(", ") || "Unavailable"], ["Capital", show("capital_inr"), money(d.capital)]); break;
    case "annual_return": rows.push(["Shareholders", show("shareholders"), d.shareholders === null ? "Unavailable" : count(d.shareholders)]); break;
    case "share_allotment": rows.push(["Shares", show("shares"), d.shares === null ? "Unavailable" : count(d.shares)], ["Amount raised", show("raised_inr"), money(d.raised)]); break;
    case "loan_registered":
    case "loan_repaid": rows.push(["Lender", show("lender"), d.lender ?? "Unavailable"], ["Amount", show("amount_inr"), money(d.amount)], ["Loan reference", d.reference ?? "Not given", d.reference ? "Used to match loan filings" : "Cannot be matched to another filing"]); break;
    case "director_joined":
    case "director_left": rows.push(["Name", show("name"), d.name ?? "Unavailable"]); break;
    case "unknown":
      if (f.status === "invalid") break;
      rows.push(["Filing type", f.form, "Not recognised"]);
      for (const name of Object.keys(raw).filter((key) => !SHOWN.includes(key))) rows.push([name, raw[name] && typeof raw[name] === "object" ? JSON.stringify(raw[name]) : show(name), "Not interpreted"]);
  }
  return rows;
}

/** One source record: how it was used, what it says, how it was read, and the untouched original. */
export function FilingRecord({ filing: f, hideRelated }: { filing: Filing; hideRelated?: boolean }) {
  return (
    <div className="record">
      <p><strong>{STATUS_LABEL[f.status]}.</strong> {f.statusReason}</p>
      <table className="readings fields">
        <thead><tr><th scope="col">Field</th><th scope="col">In the filing</th><th scope="col">Read as</th></tr></thead>
        <tbody>{readings(f).map(([label, filed, read]) => <tr key={label}><th scope="row">{label}</th><td data-label="In the filing">{filed}</td><td data-label="Read as"><Text>{read}</Text></td></tr>)}</tbody>
      </table>
      {!hideRelated && f.related.length > 0 && <p>Related filings: <Sources keys={f.related} /></p>}
      <details className="original"><summary>Original record, number {f.position} in the file</summary><pre tabIndex={0}>{original(f)}</pre></details>
    </div>
  );
}
