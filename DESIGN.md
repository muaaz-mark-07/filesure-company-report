# Design

**Intent.** A clear financial report. A business owner gets the main picture in about a minute, a CA can question any number, and a lawyer can trace any statement to its filing.

**Direction.** Light, conventional and quiet. Structure comes from alignment, space and thin rules. Nothing is decorative.

**Avoid:** dark trading screens, gradients, glass effects, heavy shadows, cards inside cards, decorative icons, scores or ratings of data quality.

## Colour tokens

| Token | Value | Use |
|---|---|---|
| `--page`, `--surface` | `#F8FAFC`, `#FFFFFF` | Page, and areas holding data |
| `--ink`, `--muted` | `#1F2937`, `#64748B` | Main text, supporting text |
| `--line` | `#E2E8F0` | Rules and quiet borders |
| `--control` | `#64748B` | Input borders, which need 3:1 contrast |
| `--accent`, `--accent-dark`, `--accent-wash` | `#2563EB`, `#1D4ED8`, `#EFF6FF` | Links, buttons, chart bars, selection |
| `--review`, `--review-wash`, `--review-line` | `#92400E`, `#FFFBEB`, `#D9A441` | Needs verification, or may affect the figures |
| `--danger`, `--danger-wash` | `#B91C1C`, `#FEF2F2` | Losses and load errors only |
| `--neutral` | `#F1F5F9` | Plain badges, hover |

- `--muted` text fails WCAG AA on `--neutral` (4.34) and on `--accent-wash` (4.37). Use `--ink` there.
- Colour never works alone. Losses sit below zero and say “loss”. Doubtful years are outlined and named.
- Red never marks a finding, because a detection rule is not a verdict.

## Type
Inter, self-hosted. Company name 32px (26 on phones), sections 24 (22), headline 20 (18), group titles 18, finding titles 17, body 16, labels 14, and never below 13. Weights 400, 500 and 600. Tabular figures where numbers line up. Lines stop at about 68 characters. Amounts and years never break.

## Layout
Content width 1080px, corners 6px. Two columns from 960px only where the parts are read together. Tables become compact blocks below 720px. On phones only the menu row stays in view.

## Findings
Each has **one category** (what to do) and **one effect** (what it does to the figures). They are shown differently and never share a badge. The original status and severity stay in the data.

| Category | Holds |
|---|---|
| Needs verification | Checking the original could change the reading |
| Missing information | Not supplied or not readable. Never zero |
| Handled in this report | Duplicates, revisions, units |
| Context to consider | Unusual but not an error |

**Effects:** Figures unavailable, Changes the figures used, May affect interpretation, Does not change reported figures, Context only. The first three that touch the figures come first in each group, then severity decides.

- **Closed:** title, one-sentence summary, effect, years, sources, “View explanation”. It must make sense alone.
- **Open:** What we found, Why it matters, What FileSure did, Effect on this report, What to check next. A section that would repeat the summary is left out.
- Nothing opens by itself. Several can stay open. A link to a finding clears the filter and opens it.
- The counts are also the filters, so each number appears once.
- **Hypothetical** amounts sit in a dashed box, only inside an open finding.

## Other components
- **Source:** an outlined filing ID that opens the record without losing the reader’s place. Same everywhere.
- **Assessment** comes before the findings: no records, unusable, no accounts, partly assessed, assessed, or assessed with no observations.
- **Coverage** follows the findings. “None supplied” means missing. “None found” means checked and absent.
- **Filed, converted, calculated** are always labelled. In the timeline, calculated changes have their own line.
- **Comparisons** say year on year, previous available year, or earlier year. A rise of 900% or more is written as “about N times”, with the exact percentage in the explanation.
- **Timeline:** the filing date has its own column. The financial year is named separately.
- **Charts:** one measure each, always from zero. A missing year is hatched. A year to verify is outlined. No animation.
- **Controls** are at least 44px tall where practical. Source IDs are smaller, with a larger pressable area.

## Accessibility and motion
WCAG 2.2 AA. Semantic tables and lists, full keyboard access, a 3px focus ring, and announced changes. Only hover and press states transition, for 150ms, and not with reduced motion. Printing shows every explanation.
