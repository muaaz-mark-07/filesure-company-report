import { useEffect, useState } from "react";
import { Brand } from "./components/Header";
import { ReportPage } from "./components/ReportPage";
import { Icon } from "./components/Icon";
import { buildReport } from "./domain/report";
import type { ReportResult } from "./domain/types";

const SOURCE = `${import.meta.env.BASE_URL}filings.json`;

/** The reader’s own calendar day. */
function today(): string {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

/** Loads the font alongside the filings so text does not jump later. Gives up after 1.5s. */
const fontReady = Promise.race([
  document.fonts.load('1em "Inter Variable"', "A₹").catch(() => []),
  new Promise((done) => setTimeout(done, 1500)),
]);

export function App() {
  const [result, setResult] = useState<ReportResult | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    fetch(SOURCE)
      .then((response) => {
        if (!response.ok) throw new Error(`The server answered ${response.status}.`);
        return response.text();
      })
      .then((text) => buildReport(text, today()))
      .catch((error: Error): ReportResult => ({ ok: false, title: "The filings could not be loaded", detail: `Check your connection and try again. ${error.message}` }))
      .then(async (next) => {
        await fontReady;
        if (current) setResult(next);
      });
    return () => { current = false; };
  }, [attempt]);

  useEffect(() => {
    if (result?.ok) document.title = `${result.report.company}: company story`;
  }, [result]);

  if (!result) return <><div className="top"><div className="wrap top-row"><Brand /></div></div><main className="state" aria-busy="true"><p role="status">Reading the filings…</p></main></>;
  if (!result.ok) {
    return (
      <>
        <div className="top"><div className="wrap top-row"><Brand /></div></div>
        <main className="state error" role="alert">
          <h1><Icon name="verify" size={24} />{result.title}</h1>
          <p>{result.detail}</p>
          <button type="button" className="button primary" onClick={() => { setResult(null); setAttempt((n) => n + 1); }}>Try again</button>
        </main>
      </>
    );
  }
  return <ReportPage report={result.report} />;
}
