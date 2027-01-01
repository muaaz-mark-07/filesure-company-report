import { Fragment, useMemo, useState } from "react";
import { count, fyLabel, longDate } from "../domain/format";
import type { Filing } from "../domain/types";
import { FilingRecord } from "./FilingRecord";
import { Icon } from "./Icon";
import { STATUS_LABEL } from "./labels";
import { Section } from "./Section";
import { ShowMore } from "./ShowMore";

type Sort = "newest" | "oldest" | "file";
const START = { query: "", form: "", year: "", sort: "newest" as Sort };

const searchable = (f: Filing) => [f.id, f.form, ...(f.raw && typeof f.raw === "object" ? Object.values(f.raw).flat() : [])].join(" ").toLowerCase();

/** Filings with no readable date always go last. */
function byDate(a: Filing, b: Filing, direction: 1 | -1) {
  if (!a.filed || !b.filed) return Number(!a.filed) - Number(!b.filed);
  return a.filed.localeCompare(b.filed) * direction || a.position - b.position;
}

export function Filings({ filings }: { filings: Filing[] }) {
  const [view, setView] = useState(START);
  const [open, setOpen] = useState<string | null>(null);
  const set = (change: Partial<typeof START>) => { setView((v) => ({ ...v, ...change })); setOpen(null); };
  const index = useMemo(() => filings.map((filing) => ({ filing, text: searchable(filing) })), [filings]);
  const forms = useMemo(() => [...new Set(filings.map((f) => f.form))].sort(), [filings]);
  const years = useMemo(() => [...new Set(filings.flatMap((f) => f.fy ?? []))].sort((a, b) => b - a), [filings]);
  const shown = useMemo(() => {
    const words = view.query.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = index
      .filter(({ filing, text }) => words.every((w) => text.includes(w)) && (!view.form || filing.form === view.form)
        && (!view.year || (view.year === "none" ? filing.fy === null : filing.fy === Number(view.year))))
      .map(({ filing }) => filing);
    return view.sort === "file" ? matches : matches.sort((a, b) => byDate(a, b, view.sort === "oldest" ? 1 : -1));
  }, [index, view]);
  const filtered = Boolean(view.query || view.form || view.year);

  return (
    <Section id="filings" title="Filings" aside={filings.length ? [count(filings.length), filings.length === 1 ? "record" : "records"] : undefined}
      lead="Every record in the file, including duplicates and replaced versions. Open one to compare what it says with how it was read.">
      {!filings.length ? <p className="empty">The file lists no filings.</p> : (
        <div className="sheet register-sheet">
          <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
            <label className="field grow search"><span>Search</span><Icon name="search" size={18} />
              <input type="search" value={view.query} placeholder="Filing ID, name or lender" onChange={(e) => set({ query: e.target.value })} />
            </label>
            <label className="field">Filing type
              <select value={view.form} onChange={(e) => set({ form: e.target.value })}><option value="">All types</option>{forms.map((f) => <option key={f}>{f}</option>)}</select>
            </label>
            <label className="field">Financial year
              <select value={view.year} onChange={(e) => set({ year: e.target.value })}><option value="">All years</option>{years.map((y) => <option key={y} value={y}>{fyLabel(y)}</option>)}<option value="none">No financial year</option></select>
            </label>
            <label className="field">Sort by filing date
              <select value={view.sort} onChange={(e) => set({ sort: e.target.value as Sort })}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="file">Order in the file</option></select>
            </label>
          </form>
          <div className="results"><p role="status">{filtered ? `${count(shown.length)} of ${count(filings.length)} filings match` : `${count(filings.length)} filings`}</p>
            {filtered && <button type="button" className="button" onClick={() => set({ ...START, sort: view.sort })}>Clear filters</button>}</div>
          {!shown.length ? <p className="empty">No filing matches. Try a shorter search, or clear the filters to see all {count(filings.length)}.</p> : (
            <ShowMore key={JSON.stringify(view)} items={shown} limit={50} noun="filings">
              {(page) => (
                <table className="stack register">
                  <thead><tr><th scope="col">Filing</th><th scope="col">Type</th><th scope="col" aria-sort={view.sort === "file" ? "none" : view.sort === "newest" ? "descending" : "ascending"}><button type="button" className="sort" onClick={() => set({ sort: view.sort === "newest" ? "oldest" : "newest" })}>Filed{view.sort !== "file" && <Icon name={view.sort === "newest" ? "descending" : "ascending"} size={16} />}</button><span className="sort-plain">Filed</span></th><th scope="col">Financial year</th><th scope="col">How it was used</th><th scope="col"><span className="visually-hidden">Details</span></th></tr></thead>
                  <tbody>
                    {page.map((f) => {
                      const isOpen = open === f.key;
                      return (
                        <Fragment key={f.key}>
                          <tr className={isOpen ? "open" : undefined}>
                            <th scope="row">{f.id}</th>
                            <td data-label="Type">{f.form}</td>
                            <td data-label="Filed">{f.filed ? longDate(f.filed) : `${f.filedRaw} (unreadable)`}</td>
                            <td data-label="Financial year">{f.fy === null ? "None given" : fyLabel(f.fy)}</td>
                            <td data-label="How it was used">{f.status === "used" ? STATUS_LABEL.used : <span className={`badge status-${f.status}`}>{STATUS_LABEL[f.status]}</span>}</td>
                            <td><button type="button" className="button small" aria-expanded={isOpen} aria-label={`${isOpen ? "Hide" : "Show"} details of ${f.id}, record ${f.position}`} onClick={() => setOpen(isOpen ? null : f.key)}>{isOpen ? "Hide" : "Details"}</button></td>
                          </tr>
                          {isOpen && <tr className="record-row"><td colSpan={6}><FilingRecord filing={f} /></td></tr>}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </ShowMore>
          )}
        </div>
      )}
    </Section>
  );
}
