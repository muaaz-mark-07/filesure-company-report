import { useCallback, useEffect, useRef, useState } from "react";

/** A section must cross the line by this much, so the marker does not flicker at a boundary. */
const MARGIN = 16;
/** Give up waiting for the page to reach a chosen section after this long without movement. */
const STALLED_MS = 1500;

/**
 * The section being read, and a way to choose one. A chosen section stays marked until the page reaches it or the
 * reader scrolls somewhere else. Waiting a short time instead is not enough: a busy phone can pause part way.
 */
export function useCurrentSection(ids: readonly string[]): [string, (id: string) => void] {
  const [current, setCurrent] = useState(ids[0]!);
  const at = useRef(0);
  const chosen = useRef<number | null>(null);
  const stalled = useRef(0);

  const read = useCallback(() => {
    const { scrollHeight } = document.documentElement;
    const line = innerHeight * 0.3;
    let next = 0;
    ids.forEach((id, i) => {
      const top = document.getElementById(id)?.getBoundingClientRect().top;
      if (top !== undefined && top <= line + (i > at.current ? -MARGIN : MARGIN)) next = i;
    });
    // The last section can be too short to reach the line.
    if (scrollY > 0 && scrollY + innerHeight >= scrollHeight - 2) next = ids.length - 1;
    if (chosen.current !== null && chosen.current !== next) return;
    chosen.current = null;
    at.current = next;
    setCurrent(ids[next]!);
  }, [ids]);

  const wait = useCallback(() => {
    clearTimeout(stalled.current);
    stalled.current = window.setTimeout(() => { chosen.current = null; read(); }, STALLED_MS);
  }, [read]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (chosen.current !== null) wait();
      frame ||= requestAnimationFrame(() => { frame = 0; read(); });
    };
    const release = () => { chosen.current = null; };
    const byReader = ["wheel", "touchmove", "keydown"] as const;
    addEventListener("scroll", onScroll, { passive: true });
    byReader.forEach((name) => addEventListener(name, release, { passive: true }));
    return () => {
      removeEventListener("scroll", onScroll);
      byReader.forEach((name) => removeEventListener(name, release));
      cancelAnimationFrame(frame);
      clearTimeout(stalled.current);
    };
  }, [read, wait]);

  const choose = useCallback((id: string) => { at.current = chosen.current = ids.indexOf(id); setCurrent(id); wait(); }, [ids, wait]);
  return [current, choose];
}
