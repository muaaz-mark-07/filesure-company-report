import { useCallback, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import type { Category, Report } from "../domain/types";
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
  // Nothing opens by itself, except a finding named in the address.
  const [opened, setOpened] = useState<ReadonlySet<string>>(() => new Set(report.findings.filter((f) => `#${f.anchor}` === location.hash).map((f) => f.issue.id)));
  const [filter, setFilter] = useState<Category | null>(null);

  // The page is built after the browser has looked for the address’s target, so go there now.
  useEffect(() => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); }, []);

  const toggle = useCallback((id: string) => setOpened((now) => {
    const next = new Set(now);
    if (!next.delete(id)) next.add(id);
    return next;
  }), []);
  // Links call this before the browser follows them, so the finding must be on the page straight away.
  const showFinding = useCallback((id: string) => flushSync(() => {
    setFilter(null);
    setOpened((now) => new Set(now).add(id));
  }), []);
  const showYear = useCallback((fy: number) => flushSync(() => setYear(fy)), []);
  const followToYear = useCallback((fy: number) => {
    showYear(fy);
    // Goes through the address, so Back returns to the chart.
    if (location.hash === "#year") document.getElementById("year")?.scrollIntoView(); else location.hash = "year";
  }, [showYear]);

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
        <Overview report={report} flagged={flagged} onYear={followToYear} onFinding={showFinding} />
        <Financials report={report} flagged={flagged} year={year} onYear={setYear} onFinding={showFinding} />
        <Timeline report={report} />
        <DataQuality report={report} opened={opened} onToggle={toggle} filter={filter} onFilter={setFilter} onYear={showYear} onFinding={showFinding} />
        <Filings filings={report.filings} />
        <Method />
      </main>
      <footer><div className="wrap"><p>A project made for a FileSure internship application. Not an official FileSure product.{report.note && ` ${report.note}`}</p></div></footer>
    </EvidenceProvider>
  );
}
