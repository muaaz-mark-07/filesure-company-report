# Data audit of `filings.json`

This describes the data. [data-integrity-audit.md](data-integrity-audit.md) checks how the code treats it.

The file is an object with `note`, `company` and `filings` (19 records). Every record has `id`, `form`, `filed` and `financial_year` (null for one-off events).

| Form | Count | Other fields |
|---|---:|---|
| Incorporation | 1 | `directors`, `capital_inr` |
| Accounts | 10 | `unit` (rupees, lakhs, crores), `revenue`, `profit`, sometimes `note` |
| Annual return | 3 | `shareholders` |
| Share allotment | 1 | `shares`, `raised_inr` |
| Loan registered, Loan repaid | 1 each | `lender`, `amount_inr` |
| Director left, Director joined | 1 each | `name` |

## Findings

| Finding | Filings | Handling |
|---|---|---|
| Same record twice, dates as `29/10/2019` and `2019-10-29` | S1081 ×2 | Counted once |
| Original and revised accounts for FY 2021–22 | S1166, S1171 | S1171 used: its note says “Revised” |
| No accounts for FY 2020–21 | none | Shown as a gap in the charts, table and coverage. Not a timeline event |
| Three units | all accounts | Converted to one unit |
| Revenue ₹6.38 crore, ₹8.91 lakh, ₹11.25 crore in consecutive years | S1204, S1239, S1266 | Shown as filed. Unit questioned, with the other unit marked hypothetical |
| Loan repaid (2019-06-30) before registered (2020-01-20) | S1190, S1102 | Flagged as a possible discrepancy. No reference links them, so they are not treated as one loan |
| Annual returns for only 3 of 9 years | S1015, S1043, S1205 | Counts shown only where reported |
| First accounts cover a part year | S1001, S1014 | Noted |

## Not in the file, so not claimed

Dates events actually happened, whether profit is before or after tax, loan balances, share ownership, and reasons for any change.
