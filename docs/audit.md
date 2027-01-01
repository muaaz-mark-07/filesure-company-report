# Audits

## Data integrity review

| Gap | Correction |
|---|---|
| Loans were paired by lender and amount, and filing ID numbers were used as a hint of order | Only a stated reference links loans. Otherwise: “possible date discrepancy”, or “cannot be matched” |
| Missing years had an invented 31 December date in the timeline | Removed. Gaps are shown in coverage and data quality |
| Unknown filing types raised nothing | One observation for each type, with its effect on the figures |
| A file with no annual returns raised nothing | “Shareholder numbers are unavailable” |
| An empty list of filings read “No problems found” | Six separate states, from no records to assessed with no observations |
| Large amounts lost digits silently | Exact decimal conversion from the digits in the file |
| Comparisons looked alike | Labelled year on year, previous available year or earlier year, and marked if a flagged year is used |

## Before the redesign

The first version was checked against the redesign brief on 1 January 2027.

**Kept:** the whole data pipeline (figures already matched every regression value), source flags on each claim, gaps for missing years, the unit question on FY 2023–24, and the browser tests.

| Priority | Gap | Fix |
|---|---|---|
| 1 | Filings could not be searched, filtered or sorted | Filing register with search, two filters, sort, reset and an empty state |
| 1 | No way to inspect or compare a year | Year panel with reported and converted values, revision history and a comparison picker |
| 1 | Findings did not say whether they change the analysis | Added to every rule, with a plain status label |
| 2 | Story was a run of paragraphs | Short titled parts, each with its sources |
| 2 | No margin trend | Third chart on the same years |
| 2 | Every source opened in a pop-up | Timeline and register open in place. The pop-up is only for source flags |
| 2 | Timeline could not be filtered | Category filter |
| 3 | Green and yellow look did not match the brief | New design system, see `DESIGN.md` |
| 3 | One 300-line page component | One file per section |
| 3 | Bars animated on load | Removed: motion on financial data adds nothing |
