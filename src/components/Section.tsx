import type { ReactNode } from "react";

export const SECTIONS = [["overview", "Overview"], ["financials", "Financials"], ["timeline", "Timeline"], ["quality", "Data quality"], ["filings", "Filings"], ["method", "Methodology"]] as const;
type SectionId = (typeof SECTIONS)[number][0];

interface Props { id: Exclude<SectionId, "overview">; title: string; lead: ReactNode; children: ReactNode }

/** Every section opens the same way: a title and one short line. */
export const Section = ({ id, title, lead, children }: Props) => (
  <section id={id} className={`section ${id}`} aria-labelledby={`${id}-title`}>
    <div className="wrap">
      <h2 id={`${id}-title`}>{title}</h2>
      <p className="lead">{lead}</p>
      {children}
    </div>
  </section>
);
