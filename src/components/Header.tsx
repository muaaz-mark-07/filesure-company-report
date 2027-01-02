import { SECTIONS } from "./Section";
import { Strip } from "./Strip";

/** The official wordmark, unaltered apart from its size. */
export const Brand = () => <img src={`${import.meta.env.BASE_URL}brand/filesure-logo.png`} alt="FileSure" width={149} height={22} />;

/** On a phone the logo row scrolls away and the row of sections stays. Wider screens fit both in one row. */
export function Header({ company, sample, current, onChoose }: { company: string; sample: boolean; current: string; onChoose: (id: string) => void }) {
  return (
    <header className="top">
      <div className="wrap top-row">
        <a className="brand" href="#overview"><Brand /></a>
        <p className="top-company"><span className="top-name">{company}</span>{sample && <span className="tag">Sample data</span>}</p>
        <nav aria-label="Sections">
          <Strip className="tabs" active={current}>
            <ul>{SECTIONS.map(([id, name]) => <li key={id}><a href={`#${id}`} aria-current={current === id ? "true" : undefined} onClick={() => onChoose(id)}>{name}</a></li>)}</ul>
          </Strip>
        </nav>
      </div>
    </header>
  );
}
