import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { SECTIONS, type SectionId } from "./Section";

export const Brand = () => (
  <span className="wordmark">
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2h11l5 5v15H4z" fill="#8FB2F5" /><path d="M15 2l5 5h-5z" fill="#fff" /><path d="M8 18v-4M12 18v-7M16 18v-5" stroke="#142B49" strokeWidth="2" /></svg>
    FileSure
  </span>
);

/** The name row scrolls away. The section menu stays: a row of links, or one button on a phone. */
export function Header({ company, sample, current }: { company: string; sample: boolean; current: string }) {
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const label = SECTIONS.find(([id]) => id === current)?.[1];

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!nav.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);

  return (
    <header className="top">
      <div className="wrap top-name">
        <a className="brand" href="#overview"><Brand /> <span className="brand-note">Company report</span></a>
        <p className="top-company"><span>{company}</span>{sample && <span className="sample-tag">Sample data</span>}</p>
      </div>
      <nav ref={nav} aria-label="Sections">
        <div className="wrap">
        <button ref={button} type="button" className="menu-button" aria-expanded={open} aria-controls="section-menu" onClick={() => setOpen(!open)}>
          <span className={`swatch ${current as SectionId}`} /><span className="menu-current">{label}</span><span className="menu-word">{open ? "Close" : "All sections"}</span><Icon name="down" />
        </button>
        <ul id="section-menu" className={open ? "menu open" : "menu"}>
          {SECTIONS.map(([id, name]) => (
            <li key={id} className={id}><a href={`#${id}`} aria-current={current === id ? "true" : undefined} onClick={() => setOpen(false)}><Icon name={id} />{name}</a></li>
          ))}
        </ul>
        </div>
      </nav>
    </header>
  );
}
