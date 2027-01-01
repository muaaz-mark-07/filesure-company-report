import { readFileSync } from "node:fs";
import { buildReport } from "../src/domain/report";
import type { Report } from "../src/domain/types";

export const sampleText = readFileSync("public/filings.json", "utf8");

export function report(source: unknown): Report {
  const result = buildReport(typeof source === "string" ? source : JSON.stringify(source));
  if (!result.ok) throw new Error(result.title);
  return result.report;
}

let next = 1;
export const accounts = (financial_year: unknown, revenue: unknown, profit: unknown = 1, extra: object = {}) =>
  ({ id: `T${1000 + next++}`, form: "Accounts", filed: `${Number(String(financial_year).slice(0, 4)) + 1 || 2020}-10-30`, financial_year, unit: "lakhs", revenue, profit, ...extra });

export const annualReturn = (financial_year: string, shareholders: unknown) =>
  ({ id: `R${1000 + next++}`, form: "Annual return", filed: `${Number(financial_year.slice(0, 4)) + 1}-11-30`, financial_year, shareholders });
export const loan = (kind: "registered" | "repaid", filed: string, extra: object = {}) =>
  ({ id: `L${1000 + next++}`, form: `Loan ${kind}`, filed, lender: "Bank B", amount_inr: 500000, ...extra });

export const company = (...filings: unknown[]) => ({ company: "Test Co", filings });
export const ruleIds = (r: Report) => r.issues.map((i) => i.ruleId);
export const year = (r: Report, fy: number) => r.periods.find((p) => p.fy === fy)!;
