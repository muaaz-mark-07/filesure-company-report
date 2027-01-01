import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { count, fyLabel, inr, longDate } from "../domain/format";
import type { Filing, FilingStatus, Money } from "../domain/types";

interface EvidenceContext { filings: Filing[]; open: (id: string) => void }
const Context = createContext<EvidenceContext>({ filings: [], open: () => {} });

export const useEvidence = () => useContext(Context);

export const STATUS_LABEL: Record<FilingStatus, string> = {
  used: "Used", duplicate: "Repeat, not counted", superseded: "Replaced by revision",
  conflict: "Records disagree", invalid: "Could not be read", unclassified: "Not interpreted",
};

export function EvidenceProvider({ filings, children }: { filings: Filing[]; children: ReactNode }) {
  const [id, setId] = useState<string | null>(null);
  return (
    <Context.Provider value={{ filings, open: setId }}>
      {children}
      {id !== null && <FilingDialog id={id} onClose={() => setId(null)} />}
    </Context.Provider>
  );
}

/** Flags that open the source record behind a statement. Records sharing an ID share a flag. */
export function Flags({ keys }: { keys: string[] }) {
  const { filings, open } = useEvidence();
  const ids = [...new Set(keys.map((key) => filings.find((f) => f.key === key)?.id).filter((id) => id !== undefined))];
  if (!ids.length) return null;
  return (
    <span className="flags">
      {ids.map((id) => <button key={id} type="button" className="flag" aria-label={`Open filing ${id}`} onClick={() => open(id)}>{id}</button>)}
    </span>
  );
}

const money = (m: Money | null) => (m ? inr(m.paise) : "Unavailable");

/** Each field as written in the file, next to how the report read it. */
function readings(f: Filing): [label: string, filed: string, read: string][] {
  const raw = (f.raw && typeof f.raw === "object" ? f.raw : {}) as Record<string, unknown>;
  const show = (name: string) => (raw[name] == null ? "Not given" : Array.isArray(raw[name]) ? (raw[name] as unknown[]).join(", ") : String(raw[name]));
  const rows: [string, string, string][] = [["Filing date", f.filedRaw, f.filed ? longDate(f.filed) : "Unavailable"]];
  if (raw.financial_year != null) rows.push(["Financial year", show("financial_year"), f.fy === null ? "Unavailable" : fyLabel(f.fy)]);
  const d = f.detail;
  switch (d.kind) {
    case "accounts":
      rows.push(["Revenue", `${show("revenue")} ${raw.unit ?? ""}`, money(d.revenue)], ["Profit", `${show("profit")} ${raw.unit ?? ""}`, money(d.profit)]);
      break;
    case "incorporation": rows.push(["Directors", show("directors"), d.directors.join(", ") || "Unavailable"], ["Capital", show("capital_inr"), money(d.capital)]); break;
    case "annual_return": rows.push(["Shareholders", show("shareholders"), d.shareholders === null ? "Unavailable" : count(d.shareholders)]); break;
    case "share_allotment": rows.push(["Shares", show("shares"), d.shares === null ? "Unavailable" : count(d.shares)], ["Amount raised", show("raised_inr"), money(d.raised)]); break;
    case "loan_registered":
    case "loan_repaid": rows.push(["Lender", show("lender"), d.lender ?? "Unavailable"], ["Amount", show("amount_inr"), money(d.amount)]); break;
    case "director_joined":
    case "director_left": rows.push(["Name", show("name"), d.name ?? "Unavailable"]); break;
  }
  return rows;
}

function FilingDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { filings } = useEvidence();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    dialog?.scrollTo?.(0, 0);
    return () => dialog?.close();
  }, [id]);
  const records = filings.filter((f) => f.id === id);
  const related = [...new Set(records.flatMap((f) => f.related))].filter((key) => !records.some((f) => f.key === key));
  return (
    // A click on the dialog element itself, not its content, is a click on the backdrop.
    <dialog ref={ref} className="dialog" aria-labelledby="dialog-title" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dialog-body">
        <header>
          <h2 id="dialog-title">{records[0]?.form} <span className="dialog-id">{id}</span></h2>
          <button type="button" className="button" onClick={onClose}>Close</button>
        </header>
        {records.length > 1 && <p>{records.length} records in the file share this ID.</p>}
        {records.map((f) => (
          <section key={f.key}>
            {records.length > 1 && <h3>Record {f.position} in the file</h3>}
            <p><strong>{STATUS_LABEL[f.status]}.</strong> {f.statusReason}</p>
            <table className="readings">
              <thead><tr><th scope="col">Field</th><th scope="col">In the filing</th><th scope="col">Read as</th></tr></thead>
              <tbody>{readings(f).map(([label, filed, read]) => <tr key={label}><th scope="row">{label}</th><td>{filed}</td><td>{read}</td></tr>)}</tbody>
            </table>
            <details><summary>Original record</summary><pre tabIndex={0}>{JSON.stringify(f.raw, null, 2)}</pre></details>
          </section>
        ))}
        {related.length > 0 && <p>Related filings: <Flags keys={related} /></p>}
      </div>
    </dialog>
  );
}
