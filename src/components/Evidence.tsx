import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Filing } from "../domain/types";
import { EvidenceContext, useEvidence } from "./evidenceContext";
import { FilingRecord } from "./FilingRecord";

export function EvidenceProvider({ filings, children }: { filings: Filing[]; children: ReactNode }) {
  const [id, setId] = useState<string | null>(null);
  const value = useMemo(() => ({ byKey: new Map(filings.map((f) => [f.key, f])), filings, open: setId }), [filings]);
  return (
    <EvidenceContext.Provider value={value}>
      {children}
      {id !== null && <FilingDialog id={id} onClose={() => setId(null)} />}
    </EvidenceContext.Provider>
  );
}

/** Filing IDs that open the source record behind a statement. Records sharing an ID share a button. */
export function Sources({ keys, limit = 12 }: { keys: string[]; limit?: number }) {
  const { byKey, open } = useEvidence();
  const [all, setAll] = useState(false);
  const ids = [...new Set(keys.map((key) => byKey.get(key)?.id).filter((id) => id !== undefined))];
  if (!ids.length) return null;
  return (
    <span className="sources">
      {(all ? ids : ids.slice(0, limit)).map((id) => <button key={id} type="button" className="source" aria-label={`Open filing ${id}`} onClick={() => open(id)}>{id}</button>)}
      {!all && ids.length > limit && <button type="button" className="link" onClick={() => setAll(true)}>Show all {ids.length.toLocaleString("en-IN")} filings</button>}
    </span>
  );
}

function FilingDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { filings } = useEvidence();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    dialog?.scrollTo(0, 0);
    return () => dialog?.close();
  }, [id]);
  const records = filings.filter((f) => f.id === id);
  const related = [...new Set(records.flatMap((f) => f.related))].filter((key) => !records.some((f) => f.key === key));
  return (
    // "close" arrives late: when one filing leads to another, the dialog is already open again.
    // A click on the dialog element itself, not its content, is a click on the backdrop.
    <dialog ref={ref} className="dialog" aria-labelledby="dialog-title" onClose={(e) => { if (!e.currentTarget.open) onClose(); }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dialog-body">
        <header>
          <h2 id="dialog-title">{records[0]?.form} <span className="dialog-id">{id}</span></h2>
          <button type="button" className="button" onClick={onClose}>Close</button>
        </header>
        {records.length > 1 && <p>{records.length} records in the file share this ID.</p>}
        {records.map((f) => <FilingRecord key={f.key} filing={f} hideRelated />)}
        {related.length > 0 && <p>Related filings: <Sources keys={related} /></p>}
      </div>
    </dialog>
  );
}
