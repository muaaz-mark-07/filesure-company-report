# Design

## Intent
A company’s filings, presented as a professional report. A first-time visitor sees how the page is built, an owner gets the story in about a minute, and any figure can be traced to its filing.

**For:** a business owner who wants the story, a chartered accountant who questions the numbers, a lawyer who follows events to their source, and anyone reading on a phone.

**Character:** structured, calm and trustworthy. One strong frame, six recognisable chapters, quiet content. The memorable part is the chapter opening: a tinted band with a solid symbol, a title and, on wide screens, one count.

**Avoid:** gradients, glass, decorative movement, large shadows, cards inside cards, coloured stripes down the side of cards, all-capital labels, and any score or rating.

Every value below is a token at the top of `src/styles.css`. Do not write colours into components.

## Foundation colours

| Token | Value | Use |
|---|---|---|
| `--navy`, `--navy-deep` | `#142B49`, `#0F2139` | Header, menu row, headings, key figures |
| `--cobalt`, `--cobalt-dark` | `#2859C5`, `#1F479F` | Links, buttons, sources |
| `--page`, `--surface`, `--surface-2` | `#F5F7FB`, `#FFFFFF`, `#EEF2F7` | Canvas, sheets, supporting areas |
| `--ink`, `--muted` | `#26364D`, `#526176` | Body, supporting text |
| `--line` | `#D9E1EC` | Decorative rules only. It is too faint to mark a control |
| `--control`, `--source-line` | `#6B7A90`, `#6F8DCA` | Outlines of inputs, buttons and sources (3:1) |
| `--sky`, `--on-navy` | `#8FB2F5`, `#C9D6E8` | Active marker and text on navy |

## Section identities
Set by the section’s class as `--sec` (marks), `--sec-ink` (accent text), `--sec-tint` (background) and `--sec-line`.

| Section | Accent | Tint | Accent text |
|---|---|---|---|
| Overview | `#2859C5` | `#EDF3FC` | same |
| Financials | `#087F72` | `#EAF6F4` | `#066358`, because the accent is 4.43:1 on its tint |
| Timeline | `#6552A3` | `#F2EFFB` | `#594694` |
| Data quality | `#955500` | `#FFF6E9` | `#854C00` |
| Filings | `#475569` | `#E9EEF5`, a step darker than `#F1F4F8`, which disappeared into the page | same |
| Methodology | `#475569` | `#F4F5F7` | same |

The accent marks the band, the symbol, the selected filter and the selected year. Body text and ordinary figures stay in ink and navy.

## Meaning
Separate from section colours, and always with words.

| Meaning | Text | Background | Used for |
|---|---|---|---|
| Review | `#955500` | `#FFF6E9` | Needs verification, may affect interpretation |
| Neutral | `#475569` | `#EEF2F7` | Missing, unavailable, no effect |
| Information | `#2859C5` | `#EDF3FC` | Context, revisions |
| Handled | `#2F6B3F` | `#EDF6EF` | Something this report dealt with. Never good performance |
| Error | `#B3261E` | `#FDF0EF` | Losses and load failures. Never a finding |

## Type
Inter, self-hosted, with tabular figures where numbers line up.

| Role | Desktop | Phone |
|---|---|---|
| Company name | 36 | 28 |
| Section title | 28 | 24 |
| Key figures | 30 | 23 |
| Headline | 24 | 18 |
| Subsection | 20 | 19 |
| Component title | 17 to 18 | same |
| Body | 15 to 16 | same |
| Labels | 13 to 14, never smaller | same |

Lines stop near 68 characters. Amounts and financial years never break.

## Space and shape
Steps of 4: `--s1` 4, `--s2` 8, `--s3` 12, `--s4` 16, `--s6` 24, `--s8` 32, `--s12` 48, `--s16` 64. Small gaps group, large gaps separate. Corners are 8 on sheets, 6 on controls and 4 on tags.

## Layout
- Content is 1,160px wide. Bands run the full width of the window.
- A **sheet** (white, thin border) holds data that belongs together. Never put a sheet in a sheet. Use a rule or a `--surface-2` area.
- The overview is a cover: name, headline, then one sheet that overlaps the band with latest figures, coverage and two ways in.
- Order on screen matches order in the page, so reading and keyboard order agree.

## Navigation
- The name row scrolls away. The section menu stays in view.
- From 720px: a row of six links. The active one has a 3px `--sky` marker.
- Below 720px: one button names the section in view and opens all six. It closes on a choice, Escape or a press outside.

## Components
- **Button:** outlined, 44px. Solid cobalt only when it is the one thing to do. Small buttons are 36px with a mouse and 44px with a finger.
- **Source:** an outlined filing ID that opens the record. It looks the same everywhere.
- **Badge:** filled, no outline unless it asks for review. It states something and is never pressed.
- **Finding, closed:** what sort of thing it is, title, one sentence, effect on the figures, years, sources, and “View explanation”. **Open:** What we found, Why it matters, What FileSure did, Effect on this report, What to check next.
- **Kind, category and effect** are three different answers: what it is, what to do, and what it does to the figures. Only the group that needs verification has an amber outline.
- **Quality counts are the filters,** so each number appears once.
- **Tables:** shaded heading, one rule between rows, no boxes around cells. The yearly table separates converted, calculated and source columns.
- **Register:** ordinary rows say “Used”. Only exceptions get a badge.
- **Disclosure:** a word and a turning arrow. Never an arrow alone.
- **Empty:** dashed outline and what to do next. **Error:** what happened and “Try again”.

## Charts
- Revenue is teal, profit is cobalt and a loss is red below the zero line, in every chart.
- Margin uses the profit colour as an outlined, paler bar, because it is calculated and not filed.
- One measure per chart, always from zero.
- A missing year is hatched and says “No figure”. A year to verify is amber and outlined.
- The selected year has an outline, a tint and a solid label in every chart, and the same tint heads its details.
- Every column is a button with a full text label, and the table holds the same figures.

## Timeline
One rail, year marks, and one symbol for each kind of filing in a single violet. Dates are filing dates and sit in their own column. Missing years are never shown as events.

## Responsive
Checked at 320, 360, 375, 390, 768, 1024, 1280, 1440 and 1920. Two columns from 1,000px. Below 720px tables become labelled blocks, symbols leave the filter buttons, and band counts are dropped because the same number follows. Below 390px the filing link moves under its event.

## Accessibility and motion
WCAG 2.2 AA. `tests/contrast.test.ts` reads these tokens and fails if a pair drops below 4.5:1 for text or 3:1 for outlines and bars. 3px focus ring, full keyboard access, announced changes. Only hover colours and arrows move, for 150ms, and not with reduced motion. Printing shows every explanation.
