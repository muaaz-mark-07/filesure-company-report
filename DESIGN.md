# Design

**Intent.** Let a business owner understand a company in about a minute, and let a CA or lawyer check any statement without leaving the page.

**Users.** Business owners read the overview and stop. Chartered accountants compare years and check units and revisions. Lawyers follow the timeline and open source records.

**Direction.** A calm financial report: navy text, neutral surfaces, one teal for anything you can press, amber only for "review this". Structure comes from alignment and thin rules, not boxes.

**One distinctive element.** A paper flag with a filing ID, borrowed from the flags pinned to Indian office files. Every claim carries one, and it opens the source record.

**Considered and dropped.** A dark trading-terminal look, which suits traders rather than business owners, and the green note sheet of the first version, which looked homely rather than professional.

**Must not look like** a grid of equal cards, a trading screen, or an official FileSure page.

## Colour tokens

| Token | Value | Use |
|---|---|---|
| `--ink` | `#14233B` | Text, main headings, footer |
| `--muted` | `#4F5D70` | Supporting text |
| `--page`, `--surface` | `#F5F6F4`, `#FFFFFF` | Page, and areas holding data |
| `--line`, `--line-strong` | `#DDE1E0`, `#8A96A3` | Rules, control borders |
| `--accent`, `--accent-wash` | `#0B6168`, `#E6F1F1` | Links, buttons, focus, selection |
| `--review`, `--review-wash`, `--review-line` | `#8A4B08`, `#FDF1DC`, `#E5B567` | Needs review |
| `--loss` | `#B93A2B` | Losses |
| `--data` | `#2F5D9B` | Chart bars |

Green is not used: nothing in this data proves a "good" status. Colour never works alone. Losses sit below zero and say "loss". Review items have an icon and words.

## Type
Inter, self-hosted. Sizes in rem: 0.8125 (chart axes), 0.875 (labels), 1 (body), 1.125, 1.375 (subheads), 1.75 (sections), 2.5 (company name). Weights 400, 500, 600. Tabular figures wherever numbers line up. Text lines stop at about 68 characters.

## Layout
Content width 1200px, spacing in steps of 4px, corners 6px. Two columns from 960px. Tables become stacked rows below 720px. The header stays in view and marks the current section.

## Charts
- One measure per chart, always from zero. Revenue, profit and margin never share a scale.
- A missing year is a hatched column. A year to review is an amber column. Neither is a zero bar.
- Selecting a column selects the year in the panel beside it.
- Labels only on the latest and questioned years. The full table is always below.
- No animation.

## Findings
Grouped by what the reader should do: review, already handled, for information. Labels: Review recommended, Unusual movement, Data unavailable, Duplicate detected, Revised filing, Information. Each one answers: what was found, which years and filings, why it matters, how it was handled, whether it changes the figures, and what not to assume.

## States and wording
- **Assessment** comes first in Data quality: no records, unusable, no accounts, partly assessed, assessed, or assessed with no observations. Amber unless the checks were complete.
- **Coverage** has one row for each kind of information. “None supplied” means missing. “None found” means it was checked and there are none.
- **Filed, converted, calculated** are always labelled, in that order.
- **Hypothetical** amounts sit in a dashed box with that word, only inside a finding. They never appear in a chart, table or the overview.
- **Comparisons** carry a label: year on year, previous available year, or earlier year. An amber label is added when a flagged year is used.

## Components
- **Controls** are at least 44px tall, and flags 26px (32px on touch screens). Hover tints, press darkens, focus is a 3px teal ring.
- **Details open in place** in the timeline and register. The pop-up is only for flags, where leaving the sentence would lose the reader's place.
- **Filters** show how many results match and offer one reset. An empty result says what to change.
- **Terms** such as profit margin have a dotted underline and explain themselves when pressed.

## Accessibility and motion
WCAG 2.2 AA. Semantic tables and lists, keyboard access throughout, changes announced politely. Only hover and press states transition, for 150ms, and not with reduced motion.
