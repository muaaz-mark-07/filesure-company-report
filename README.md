# FileSure company report

Turns a company's filings into a report you can follow in about a minute, with every claim linked to the filing behind it. The sample company, Tarangini Packaging Private Limited, and all its figures are made up.

**Live page:** https://muaaz-mark-07.github.io/filesure-company-report/

This is an internship assignment, not an official FileSure product.

## What is on the page

- **Overview:** what was filed, the latest figures, a short story, and what to review first
- **Financials:** revenue, profit and margin by year. Select a year to see the filed and converted amounts, its revision history, and a comparison with any earlier year
- **Timeline:** events by filing date, filtered by category, each opening its source
- **Data quality:** 12 observations, each saying what was found, how it was handled and whether it changes the figures
- **Filings:** all 19 records, with search, filters and sorting

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm test` | Tests the data pipeline |
| `npm run build` | Type-checks and builds to `dist/` |
| `npm run test:e2e` | Browser tests against the build, in Microsoft Edge. Run `npm run build` first. For Chromium, run `npx playwright install chromium` and set `PW_CHANNEL=chromium` |

To try other data, replace `public/filings.json` and reload.

## How it works

```
filings.json → ingest → resolve → analytics → quality → story → page
```

| File in `src/domain` | Job |
|---|---|
| `ingest.ts`, `normalize.ts` | Read each record on its own, parse dates, convert units. A bad record is reported, not fatal |
| `resolve.ts` | Find repeats, contradictions and revisions. Nothing is deleted; each record gets a status and a reason |
| `analytics.ts` | One period per financial year, including gaps, with margins and comparisons |
| `quality.ts`, `ruleInfo.ts`, `config.ts` | Independent checks, their labels and their thresholds |
| `story.ts` | Sentences and timeline, from templates. No AI runs in the app |
| `report.ts` | Joins the steps: text in, whole report out |

There is no backend: one static file does not need one. Charts are plain HTML bars, because three nine-bar charts do not justify a chart library.

## Decisions worth knowing

- **FY 2023–24 is questioned, not corrected.** The filing says 8.91 lakhs, between years of ₹6.38 crore and ₹11.25 crore. In crores it would fit. The page says so and shows the figure as filed.
- **Latest growth skips that year.** The headline comparison uses FY 2022–23 (+76.3%). The raw +12,521.8% is still in the table.
- **The loan repayment is dated before the loan.** S1190's number falls between filings from December 2022 and October 2023, so its 2019 date looks out of place. Neither date is changed.
- **Money is held in whole paise**, so later sums never use rounded display values.

More detail: [brief](docs/product-brief.md), [audit before the redesign](docs/audit.md), [data audit](docs/data-audit.md), [design](DESIGN.md), [AI skills used](docs/skill-usage.md), [AI chats](ai-chats/).

## Known limits

- Dates must be `YYYY-MM-DD` or `DD/MM/YYYY`. Anything else is flagged, not guessed.
- Numbers written as text, such as `"100"`, are flagged rather than converted.
- It reads one company at a time.
- Checked in Microsoft Edge and Chromium. Not checked in Safari, Firefox or on a physical phone.
