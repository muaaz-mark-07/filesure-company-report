import { useState, type ReactNode } from "react";

/** Long files stay quick to scan: the first `limit` items show, the rest on request. */
export function ShowMore<T>({ items, limit, noun, children }: { items: T[]; limit: number; noun: string; children: (shown: T[]) => ReactNode }) {
  const [all, setAll] = useState(false);
  return (
    <>
      {children(all ? items : items.slice(0, limit))}
      {!all && items.length > limit && <button type="button" className="button" onClick={() => setAll(true)}>Show all {items.length.toLocaleString("en-IN")} {noun}</button>}
    </>
  );
}
