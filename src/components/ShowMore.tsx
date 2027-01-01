import { useState, type ReactNode } from "react";

/** Long files stay quick to scan: the first `limit` items show, the rest on request. */
export function ShowMore<T>({ items, limit, noun, children }: { items: T[]; limit: number; noun: string; children: (shown: T[]) => ReactNode }) {
  const [pages, setPages] = useState(1);
  const shown = Math.min(items.length, pages * limit);
  return (
    <>
      {children(items.slice(0, shown))}
      {shown < items.length && (
        <p className="more">
          <button type="button" className="button" onClick={() => setPages((n) => n + 1)}>Show {Math.min(limit, items.length - shown)} more {noun}</button>
          <span>Showing {shown.toLocaleString("en-IN")} of {items.length.toLocaleString("en-IN")}</span>
        </p>
      )}
    </>
  );
}
