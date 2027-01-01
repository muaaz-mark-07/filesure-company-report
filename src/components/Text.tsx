import { useId, type ReactNode } from "react";

/** Keeps “FY 2024–25” and “₹11.25 crore” from breaking across lines. */
export const Text = ({ children }: { children: string }) =>
  children.split(/(FY \d{4}–\d{2}|₹[\d,.]+ (?:lakh|crore))/).map((part, i) => (i % 2 ? <span key={i} className="together">{part}</span> : part));

const TERMS = {
  margin: "Profit divided by revenue. A margin of 9% means ₹9 of profit from every ₹100 of revenue. A minus sign means a loss.",
  year: "In India a financial year runs from 1 April to 31 March. FY 2024–25 ended on 31 March 2025. Its accounts are filed some months later.",
  hypothetical: "A what-if, to show why the unit is worth checking. It is not a filed or corrected figure, and nothing in this report is calculated from it.",
  calculated: "Worked out by this report from the filed figures. It does not appear in the filing.",
  converted: "Filings state amounts in rupees, lakhs (₹1,00,000) or crores (₹1,00,00,000). Here they are all converted to rupees so they can be compared.",
  yoy: "The change from the financial year immediately before. If that year is missing, the change is measured from the last year available and is not called year on year.",
};

/** A word that explains itself when pressed. */
export function Term({ name, children }: { name: keyof typeof TERMS; children: ReactNode }) {
  const id = useId();
  return (
    <>
      <button type="button" className="term" popoverTarget={id}>{children}</button>
      <span id={id} popover="auto" role="note" className="term-note">{TERMS[name]}</span>
    </>
  );
}
