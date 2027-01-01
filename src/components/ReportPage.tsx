import { useCallback, useMemo, useState } from "react";
import type { Report } from "../domain/types";
import { DataQuality } from "./DataQuality";
import { EvidenceProvider } from "./Evidence";
import { Filings } from "./Filings";
import { Financials } from "./Financials";
import { Method } from "./Method";
import { Overview } from "./Overview";
import { Timeline } from "./Timeline";
import { useCurrentSection } from "./useCurrentSection";

const SECTIONS = [["overview", "Overview"], ["financials", "Financials"], ["timeline", "Timeline"], ["quality", "Data quality"], ["filings", "Filings"], ["method", "Method"]] as const;
const SECTION_IDS = SECTIONS.map(([id]) => id);

export function ReportPage({ report }: { report: Report }) {
  const current = useCurrentSection(SECTION_IDS);
  const flagged = useMemo(() => report.issues.filter((i) => i.ruleId === "unit-worth-checking").flatMap((i) => i.years), [report]);
  const [year, setYear] = useState(() => report.periods.findLast((p) => p.revenue)?.fy ?? report.periods.at(-1)?.fy ?? 0);
  const [opened, setOpened] = useState<ReadonlySet<number>>(() => new Set([0]));

  const toggle = useCallback((index: number, open: boolean) => setOpened((now) => {
    if (now.has(index) === open) return now;
    const next = new Set(now);
    if (open) next.add(index); else next.delete(index);
    return next;
  }), []);
  const openIssue = useCallback((index: number) => toggle(index, true), [toggle]);
  const showYear = useCallback((fy: number) => {
    setYear(fy);
    document.getElementById("financials")?.scrollIntoView();
  }, []);

  return (
    <EvidenceProvider filings={report.filings}>
      <a className="skip" href="#overview">Skip to the overview</a>
      <header className="top">
        <div className="wrap">
          <a className="brand" href="#overview">FileSure <span>company story</span></a>
          <nav aria-label="Sections">{SECTIONS.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={current === id ? "true" : undefined}>{label}</a>)}</nav>
        </div>
      </header>
      <main className="wrap">
        <Overview report={report} flagged={flagged} onYear={showYear} onIssue={openIssue} />
        <Financials report={report} flagged={flagged} year={year} onYear={setYear} onIssue={openIssue} />
        <Timeline report={report} />
        <DataQuality report={report} opened={opened} onToggle={toggle} />
        <Filings filings={report.filings} />
        <Method />
      </main>
      <footer><div className="wrap"><p>A project made for a FileSure internship application. Not an official FileSure product.{report.note && ` ${report.note}`}</p></div></footer>
    </EvidenceProvider>
  );
}
