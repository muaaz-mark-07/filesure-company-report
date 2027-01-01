# Design

**Intent.** A company report a business owner can follow in a minute and a CA or lawyer can check line by line.

**Idea.** In Indian government offices, notes are written on pale green sheets and paper flags are pinned to the page to mark a reference. The opening section is the note sheet. Every claim carries a flag with its filing ID, and the flag opens the source record. That flag is the one distinctive element; everything else stays quiet.

**Considered and dropped.** A dark "market terminal" layout (dense, but hostile to a business owner) and a newspaper layout (handsome, but hides the evidence).

**Must not look like:** an admin template of equal cards, a trading screen, a government portal, or FileSure's own brand or logo.

## Tokens (`src/styles.css`)

| Role | Value | Use |
|---|---|---|
| `--sheet` | `#E8F0E1` | Opening section only |
| `--page` / `--surface` | `#FFFFFF` | Everything else |
| `--ink` / `--muted` | `#16233A` / `#4D5A70` | Text, secondary text |
| `--green` | `#1C5A3C` | Links, focus, flags |
| `--mark` | `#FFDD57` | Highlighter: "check this". Never decoration |
| `--revenue` / `--profit` / `--loss` | `#2B5C9E` / `#1E7F5C` / `#C2452D` | Chart bars only, never text |

The three chart colours pass a colour-blindness check on white. Loss is also shown by position below zero and by the word "loss".

## Type
Anek Latin (Ek Type, an Indian foundry), self-hosted, one family throughout. Its width axis does the work: slightly condensed for headings, condensed for chart axes, normal for reading. Tabular figures in tables only. Minus signs are real minus signs. Money reads as ₹11.25 crore or ₹8.91 lakh; tables use ₹ lakh throughout.

## Layout
Content width 1200px. Spacing in steps of 4px. One breakpoint at 900px for two columns, and one at 700px where tables become stacked rows. Chart labels adapt to the chart's own width. Nothing scrolls sideways at 320px except a chart with a very long history, inside its own box.

## Components
- **Flag**: filing ID with a notched end, at least 24px tall, 32px on touch screens.
- **Chart**: thin bars from zero, hairline grid, labels on a few bars only. A missing year is a hatched column, never a zero bar. A year to check has a yellow column. Every bar is a button that opens its filing.
- **Checks**: grouped by what the reader should do: needs checking, already handled, good to know. Each opens to what happened, why it matters, what the report did, and what not to assume.
- **Timeline**: grouped by year of filing. Financial year is always written in the title.
- **States**: hover darkens the border, focus is a 3px green ring, errors say what is wrong and how to fix it.

## Accessibility and motion
WCAG 2.2 AA contrast. No meaning by colour alone. Every chart has the figures table. Bars grow once on load, and not at all with reduced motion.
