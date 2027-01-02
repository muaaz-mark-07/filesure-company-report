# Data integrity audit

Date: 2 January 2027. Compared with commit `40b11a0`.

**Result.** The published figures for the supplied file were already right, and none of them changed. The code had faults that other data would expose. The two worst could show a wrong revenue figure without saying so. All faults listed here are fixed and tested.

## How the data flows

```mermaid
flowchart TD
  F["filings.json"] --> P["decimal.ts, repeats.ts<br/>Parse. Keep exact digits and fields given twice. Freeze each record"]
  P --> I["ingest.ts, normalize.ts<br/>Read each record alone: date, year, unit, paise"]
  I --> R["resolve.ts<br/>Repeats, contradictions, revisions"]
  R --> A["analytics.ts<br/>One period per year, margin, change"]
  R --> C["reconcile.ts<br/>One outcome per record"]
  A --> C
  A --> Q["quality.ts, findings.ts, coverage.ts<br/>Observations and what could be checked"]
  Q --> S["story.ts<br/>Sentences and timeline"]
  S --> B["report.ts<br/>One report"]
  C --> B
  B --> U["Page"]
```

| Question | Answer |
|---|---|
| Where is the original kept? | `Filing.raw`, frozen. `Filing.written` has digits JavaScript cannot hold, and `Filing.repeated` has fields given twice |
| Where is data transformed? | `normalize.ts` only. Results go in new fields beside the original |
| Can a record be discarded? | No. Each ends with a status, a reason and one outcome. A file that cannot be read at all gets an error page |
| Can a value be overwritten? | No longer. A field given twice used to lose its first value (D2) |
| Where are figures calculated? | `analytics.ts`. Components only format, or call `compare` for a year the reader picks |
| Where are records grouped or left out? | `resolve.ts` decides and `buildPeriods` groups by year |
| Where is the wording made? | `story.ts`, `quality.ts` and `format.ts`, from templates |

**Unit.** Money is held as whole paise, not lakh. One lakh is 10,000,000 paise, so every filed amount is an exact whole number and sums do not drift. The table shows lakh. Each amount keeps its filed number, its filed unit and the conversion used.

## A. Findings

Severity is the effect on a reader if such data arrived. None of these occurs in the supplied file.

| ID | Severity | Where | Root cause and evidence | Effect | Fix |
|---|---|---|---|---|---|
| D1 | High | `resolve.ts` | Two records with one ID gave 10 and 11 lakh. A third, unmarked filing gave 99. The third was compared with nothing, because the first two had already been set aside | 99 was shown as fact | Contradicting records now take part when a year is settled. The year has no figure |
| D2 | High | `decimal.ts` | `"revenue":10,"revenue":99` in one record. `JSON.parse` keeps the last | 10 was lost and 99 shown, silently | `repeats.ts` finds these. The value is unavailable and both are listed |
| D3 | Medium | `ingest.ts` | A missing ID or filing date, or an ID written as a number, made the whole record invalid | Good figures for the year were lost | Only a missing type, or neither ID nor date, makes a record unreadable. The gap is reported |
| D4 | Medium | `resolve.ts` | Copies were compared as raw text. A blank note, different capitals or spacing looked like a contradiction | The year lost its figures | Compared by meaning. Marked exact or equivalent |
| D5 | Medium | `resolve.ts` | A later record marked “Revised” under the same ID was a contradiction | The revision was ignored | It is accepted as a revision |
| D6 | Medium | `resolve.ts` | Two filings that agree on a year’s figures blocked each other | The year lost its figures | Figures are used once. The other filing is kept as “Same figures, not counted again” |
| D7 | Medium | `resolve.ts` | Accounts with an unknown unit or no year were labelled “Used” | A false statement | New status: “Left out of yearly figures”, with the reason |
| D8 | Medium | `ingest.ts` | An annual return with no year raised nothing | Its count vanished quietly | Reported |
| D9 | Medium | `story.ts` | “The only year with accounts” and “none of the 2 years with accounts” ignored years with unusable accounts | A false statement | The sentence now says which years it counts |
| D10 | Low | `resolve.ts` | In a contradiction, a true copy was called a contradiction too | Misleading count | The copy is a copy |
| D11 | Low | `quality.ts` | Identical filings under different IDs were not mentioned | A possible double event went unnoticed | Questioned. Never merged |
| D12 | Low | `normalize.ts` | `2019-2020`, `FY 2019-20`, `2019–20` and `INR lakh` were refused | Valid data was unavailable | Accepted |
| D13 | Low | `quality.ts` | 05/04/2019 was read day first without saying so. Future dates, dates before incorporation and annual returns that disagree raised nothing | Hidden assumptions | Four new checks. No date is changed |
| D14 | Low | `ingest.ts` | Unread fields at the top of the file, and notes that are not text, were dropped without a word | Information lost from view | Named on the page |
| D15 | Low | `format.ts` | ₹400 showed as 0.00 lakh, and a change of 0.01% as 0.0% | A real value looked like zero | Shown as `<0.01` and `<0.1%` |
| D16 | Low | `decimal.ts` | Source records could be changed in memory. Nothing did | Risk only | Frozen |
| D17 | Low | `story.ts` | Events in the story followed the order of the file | The text depended on sorting | Sorted by filing date |

Each fix has a test in `tests/integrity.test.ts`. D1, D2, D3, D6, D7, D11, D13 and D14 are also checked on the page, in `e2e/figures.spec.ts`.

Checked and found sound: the supplied figures, margins, growth across a gap, missing years, loan filings left unlinked, and amounts too large to hold.

## B. Reconciliation of the supplied file

| Outcome | Records | Filings |
|---|---:|---|
| Used for yearly figures | 8 | S1014, S1042, S1081, S1129, S1171, S1204, S1239, S1266 |
| Used for events and shareholders | 9 | S1001, S1015, S1043, S1077, S1102, S1130, S1131, S1190, S1205 |
| Repeat of another record | 1 | S1081, second copy |
| Replaced by a revised filing | 1 | S1166 |
| Contradicted, same figures, left out, unknown type, unreadable | 0 | |
| **Total** | **19** | 19 supplied, 19 kept |

Of the 19 records, 10 are accounts. Two are not counted, so 8 years have figures. The page shows this under Data quality, “What happened to each record”.

## C. Expected and actual

Expected values were typed from the filings and worked out by hand. Revenue and profit are in ₹ lakh. Actual values are those on the page.

| FY | As filed | Revenue | Profit | Margin | Change in revenue | Change in profit | Actual |
|---|---|---:|---:|---:|---:|---:|---|
| 2016–17 | 18,40,000 rupees | 18.40 | −3.10 | −16.8% | none | none | Same |
| 2017–18 | 96.4 lakhs | 96.40 | 4.10 | 4.3% | +423.9% | +7.20 | Same |
| 2018–19 | 214.7 lakhs | 214.70 | 18.20 | 8.5% | +122.7% | +14.10 | Same |
| 2019–20 | 198.3 lakhs | 198.30 | −22.60 | −11.4% | −7.6% | −40.80 | Same |
| 2020–21 | no accounts | none | none | none | none | none | Same, shown as a gap |
| 2021–22 | 412.9 lakhs, revised | 412.90 | 29.80 | 7.2% | +108.2% from 2019–20 | +52.40 from 2019–20 | Same |
| 2022–23 | 6.38 crores | 638.00 | 54.00 | 8.5% | +54.5% | +24.20 | Same |
| 2023–24 | 8.91 lakhs | 8.91 | 0.77 | 8.6% | −98.6% | −53.23 | Same |
| 2024–25 | 1,124.6 lakhs | 1,124.60 | 102.30 | 9.1% | about 126 times | +101.53 | Same |

- FY 2021–22 is compared with FY 2019–20 and labelled as not year on year.
- FY 2023–24 is shown as filed and marked “needs verification”. In crores it would fit its neighbours, but the filing says lakhs.
- Profit changes are given in rupees only, because a percentage misleads when a loss is involved. This is a choice. Between two profitable years a percentage would be possible.

## D. Repeats and revisions in the supplied file

| Filings | Decision | Reason |
|---|---|---|
| S1081, records 7 and 8 | Counted once | Same ID and content. Only the date format differs: 29/10/2019 and 2019-10-29 |
| S1166, then S1171 | S1171 used, S1166 kept | S1171 is marked “Revised” and was filed later |
| S1102 and S1190 | Not linked | Same lender and amount, but no shared reference. The repayment was filed first, which is flagged |
| Everything else | No repeats | No two records are identical under different IDs |

How a year with several accounts is settled, in order:

1. The latest filing marked “Revised” is used, if every other one is earlier.
2. If all give the same figures, they are used once.
3. Otherwise the year has no figure. A later date alone is not proof of a correction.

## E. What remains

- A revision is recognised only by a note that starts with “Revised”. Other wording is treated as a contradiction, so the year shows no figure. It is never guessed.
- Dates in DD/MM/YYYY are read day first. This is stated on the page, not proven by the file.
- Dates with a time or time zone, and numbers written as text, are flagged and not converted.
- Two records without IDs are never treated as copies, even if identical. They are questioned.
- A future date is judged by the clock on the reader’s device.
- The code cannot tell whether a filing is true. It can only show what was filed.

## F. Checks run

Run on 2 January 2027, on Windows 11, after the last code change.

| Command | Result |
|---|---|
| `npm run lint` | No errors |
| `npm run build` (includes type checks) | Passed |
| `npm test` | 206 passed. 73 are new, in `tests/integrity.test.ts` |
| `npx playwright test --project=chromium --project=webkit` | 140 passed: 70 in Edge, 70 in WebKit. 14 are new, in `e2e/figures.spec.ts` |
| `npm run test:speed` | Passed. Main content after 3.8, 3.3 and 2.4 seconds on a simulated slow phone |

Firefox was not run on this computer. GitHub runs it on every push, and publishes only if it passes.

- **Before and after.** The old and new code were run on the supplied file. Years, observations, story, timeline and coverage were identical. Only the wording of why the S1081 copy is set aside changed.
- **Any file.** 300 generated files with repeats, revisions, gaps and damaged records must all add up, give the same figures in any order, and not change when a record is copied.
- **Do the tests notice?** Six faults were put in on purpose. Five made tests fail. The sixth, removing the order used for filings on the same day, changed nothing, because JavaScript sorting already keeps file order.
