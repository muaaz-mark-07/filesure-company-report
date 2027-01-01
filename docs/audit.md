# Audit before the redesign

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
