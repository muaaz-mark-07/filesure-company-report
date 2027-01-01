import type { ReactNode } from "react";
import { Icon } from "./Icon";

export const SECTIONS = [["overview", "Overview"], ["financials", "Financials"], ["timeline", "Timeline"], ["quality", "Data quality"], ["filings", "Filings"], ["method", "Methodology"]] as const;
export type SectionId = (typeof SECTIONS)[number][0];

interface Props { id: Exclude<SectionId, "overview">; title: string; lead: ReactNode; aside?: [figure: string, label: string] | undefined; children: ReactNode }

/** Every section opens the same way. Only its colour, symbol and words change. */
export const Section = ({ id, title, lead, aside, children }: Props) => (
  <section id={id} className={`section ${id}`} aria-labelledby={`${id}-title`}>
    <div className="section-head">
      <div className="wrap">
        <span className="section-mark"><Icon name={id} size={24} /></span>
        <div>
          <h2 id={`${id}-title`}>{title}</h2>
          <p className="lead">{lead}</p>
        </div>
        {aside && <p className="section-aside"><strong>{aside[0]}</strong> {aside[1]}</p>}
      </div>
    </div>
    <div className="wrap section-body">{children}</div>
  </section>
);
