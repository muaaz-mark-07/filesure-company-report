# FileSure company report

Turns a company's filings into a report you can follow in about a minute, with every claim linked to the filing behind it. The sample company, Tarangini Packaging Private Limited, and all its figures are made up.

**Live page:** https://muaaz-mark-07.github.io/filesure-company-report/

**Code:** https://github.com/muaaz-mark-07/filesure-company-report

**AI chats:** [ai-chats](ai-chats/), as Markdown files with share links

**Video:** [project video](https://github.com/muaaz-mark-07/filesure-company-report/releases/tag/project-video), about 7 minutes ([download the MP4](https://github.com/muaaz-mark-07/filesure-company-report/releases/download/project-video/filesure-project-video.mp4), 453 MB)

This is an internship assignment, not an official FileSure product.

## What is on the page

- **Overview:** what was filed, the latest figures, a short story, and what to review first
- **Financials:** one chart with a choice of revenue, profit or loss, or margin. Select a year to see the filed and converted amounts, its revision history, and a comparison with any earlier year
- **Timeline:** events by filing date, filtered by category, each opening its source
- **Data quality:** 12 observations in four groups: needs verification, missing information, handled, and context. Each says what happened, what it does to the figures and where it comes from, before you open it
- **Filings:** all 19 records, with search, filters and sorting
- **Methodology:** the rules behind the figures

It is designed for a phone first. The six sections are always one press away in a row that slides, and the same page adds room on a computer. The colours and logo come from [filesure.in](https://www.filesure.in/), as recorded in [DESIGN.md](DESIGN.md).

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm test` | Tests the data pipeline |
| `npm run build` | Type-checks and builds to `dist/` |
| `npm run test:e2e` | Browser tests against the build, in Edge, Firefox and WebKit. Run `npm run build` first, and `npx playwright install firefox webkit` once. For Edge alone, run `npx playwright test --project=chromium` |
| `npm run test:speed` | Loads the page three times as a slow phone. The middle result must show the main content within 4 seconds, with almost no movement |

Without Edge, run `npx playwright install chromium` and set `PW_CHANNEL=chromium`. GitHub runs every browser on each push and publishes only if all pass.

To try other data, replace `public/filings.json` and reload.

## How it works

```
filings.json → ingest → resolve → analytics → quality → story → page
                                      └→ reconcile (every record, one outcome)
```

| File in `src/domain` | Job |
|---|---|
| `ingest.ts`, `normalize.ts`, `decimal.ts` | Read each record on its own, parse dates, convert units exactly. A bad record is reported, not fatal |
| `repeats.ts` | Finds a field written twice in one record, which a JSON reader would silently drop |
| `resolve.ts` | Find repeats, contradictions and revisions. Nothing is deleted; each record gets a status and a reason |
| `reconcile.ts` | Gives every source record exactly one outcome and checks that they add up |
| `analytics.ts` | One period per financial year, including gaps, with margins and comparisons |
| `loans.ts` | Matches loan filings, only by a stated reference |
| `coverage.ts` | What the file holds and lacks, and how far the checks could go |
| `findings.ts` | Groups observations for the reader, with a category and an effect |
| `quality.ts`, `ruleInfo.ts`, `config.ts` | Independent checks, their labels and their thresholds |
| `story.ts` | Sentences and timeline, from templates. No AI runs in the app |
| `report.ts` | Joins the steps: text in, whole report out |

There is no backend: one static file does not need one. Charts are plain HTML bars, because nine bars do not justify a chart library.

## Decisions worth knowing

- **FY 2023–24 is questioned, not corrected.** The filing says 8.91 lakhs, between years of ₹6.38 crore and ₹11.25 crore. In crores it would fit. The page says so and shows the figure as filed.
- **Latest growth skips that year.** The headline comparison uses FY 2022–23 (+76.3%). The raw +12,521.8% is still in the table.
- **The two loan filings are not linked.** The repayment (S1190) was filed before the registration (S1102), with the same lender and amount but no shared reference. The page calls this a possible discrepancy and links nothing. Filing ID numbers are never used as evidence of order.
- **Money is held in whole paise** and converted from the digits in the file, not from floating point. Amounts above about ₹9 lakh crore are shown as unavailable instead of being rounded. Anything finer than a paisa is rounded and reported.
- **The timeline never invents a date.** A year without accounts appears under coverage, not as an event.
- **No news is not good news.** An empty or unusable file gets its own message, never “no problems found”.

More detail: [brief](docs/product-brief.md), [audit before the redesign](docs/audit.md), [data audit](docs/data-audit.md), [data integrity audit](docs/data-integrity-audit.md), [mobile-first audit](docs/mobile-first-ux-audit.md), [design](DESIGN.md) ([before and after on a phone](docs/screenshots/mobile-first-compare-360.jpg), [on a computer](docs/screenshots/mobile-first-compare-1440.jpg)), [AI skills used](docs/skill-usage.md), [AI chats](ai-chats/).

## Known limits

- Dates must be `YYYY-MM-DD` or `DD/MM/YYYY`. Anything else is flagged, not guessed. A date such as 05/04/2019 is read day first, and the page says so.
- A revision is recognised only by a note that starts with “Revised”.
- Numbers written as text, such as `"100"`, are flagged rather than converted.
- It reads one company at a time.
- Loan references are read from `charge_id` or `loan_id`. Those names are our choice: the sample file has no loan reference at all. Change them in `config.ts`.
- Safari before 18.4 and other older browsers hide the digits in the file, so numbers with more than 15 digits are shown as unavailable there.
- Tested in Edge, Chromium, Firefox and WebKit (Safari’s engine). Not tested in Safari itself, on a physical phone or with a screen reader.

## Usability
[docs/usability-audit.md](docs/usability-audit.md) and [docs/mobile-first-ux-audit.md](docs/mobile-first-ux-audit.md) record what was confusing, what changed and what remains. They are expert reviews with simulated users, not research with real people. To collect real feedback, use [docs/usability-test-script.md](docs/usability-test-script.md).
