import { useEffect, useRef, type HTMLAttributes } from "react";

/** One row that slides sideways when it does not fit. It keeps the chosen item in view and fades where more follows. */
export function Strip({ active, className = "", children, ...rest }: HTMLAttributes<HTMLDivElement> & { active: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = ref.current!;
    const on = row.querySelector<HTMLElement>('[aria-current], [aria-pressed="true"]');
    if (on) row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2 });
  }, [active]);
  useEffect(() => {
    const row = ref.current!;
    const mark = () => {
      row.toggleAttribute("data-before", row.scrollLeft > 2);
      row.toggleAttribute("data-after", row.scrollLeft < row.scrollWidth - row.clientWidth - 2);
    };
    const size = new ResizeObserver(mark);
    size.observe(row);
    row.addEventListener("scroll", mark, { passive: true });
    return () => { size.disconnect(); row.removeEventListener("scroll", mark); };
  }, []);
  return <div {...rest} ref={ref} className={`strip ${className}`}>{children}</div>;
}
