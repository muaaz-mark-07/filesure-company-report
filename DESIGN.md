# Design

## Intent
A company’s filings, presented as a short report that belongs to FileSure. It is designed for a phone first. A wider screen adds room, not extra decoration.

**For:** a business owner who wants the story, a chartered accountant who questions the numbers, a lawyer who follows events to their source, and anyone reading with one thumb.

**Character:** white, quiet and exact. One purple, thin rules, plain text. The data is the decoration.

**Avoid:** section colours, tinted bands, icons beside headings, cards inside cards, gradients, shadows on content, all-capital labels, and any score or rating.

Every value below is a token at the top of `src/styles.css`. Do not write colours into components.

## What comes from FileSure
Read from the public stylesheet and logo on [filesure.in](https://www.filesure.in/) on 2 January 2027.

| Taken from the site | Value |
|---|---|
| Wordmark, resized only | `public/brand/filesure-logo.png` |
| Brand purple, the exact colour of the logo | `#A860B9` |
| Darker purple | `#864D94` |
| Pale purples | `#E4CEE9`, `#F6EFF8` |
| Headings, body, supporting text | `#192839`, `#323232`, `#545454` |
| Rules and pale grey areas | `#E5E7EB`, `#FAFAFA`, `#F2F2F2` |
| Amber text and its tint | `#864606`, `#FFF6ED` |
| Patterns | A row of section tabs, label-and-value rows with thin rules, sources shown in purple |

**Where the report differs, and why**
- White on `#A860B9` is 4.2:1, below the 4.5:1 needed for text. So text and filled buttons use `#864D94` (6:1), and the logo purple is for bars and markers.
- The site outlines inputs at about 1.5:1. Ours are `#7D828C`, which reaches 3:1.
- The site uses Geist. The report keeps Inter, the closest face it already had.
- The logo belongs to FileSure. The footer says this is not an official product.

## Colour and meaning
| Meaning | Colour | Used for |
|---|---|---|
| Something to press, or chosen | Purple | Links, sources, the current section, the selected year |
| Needs verification | Amber | Only that. Never a whole section |
| Loss, or a real error | Red | Bars below zero, a page that cannot load. Never a finding |
| Missing or unavailable | Grey, hatched in charts | A year without accounts |

Every meaning is also written in words. Findings that were handled use plain grey, because green could look like approval of the company.

## Type
Inter, self-hosted, with tabular figures where numbers line up.

| Role | Phone | Desktop |
|---|---|---|
| Company name | 24 | 34 |
| Section title | 22 | 26 |
| Headline | 18 | 20 |
| Key figures | 20 | 26 |
| Subsection | 18 | 18 |
| Body | 16 | 16 |
| Supporting text | 14 | 14 |
| Smallest, tables and labels | 13 | 13 |

Amounts and financial years never break across lines.

## Space and shape
Steps of 4: `--s1` 4, `--s2` 8, `--s3` 12, `--s4` 16, `--s5` 20, `--s6` 24, `--s8` 32, `--s10` 40, `--s16` 64. Thin rules separate things, and boxes are for controls. Corners are 6px. Content is at most 1,120px wide.

## Navigation
- **Phone:** the logo row scrolls away. One 48px row of six sections stays. It slides sideways, fades where more follows, and brings the current section into view.
- **From 1,000px:** the logo, sections and company name share one row.
- The same six links everywhere. No menu button and no second menu.
- The marker changes when a section crosses 30% of the screen, with 16px of slack so it does not flicker. A chosen section stays marked until the page reaches it or the reader scrolls.

## Components
- **Source:** a filing ID on pale purple. It looks the same everywhere and opens the record.
- **Row that slides:** `Strip`, used for sections and filters. It keeps the chosen item in view.
- **Chart:** one chart and a choice of Revenue, Profit or loss, or Margin. The selected year has an outline, a label with its amount and a solid year.
- **Year panel:** the year is a menu, with previous and next. It shows the amount filed beside the amount converted.
- **Year table:** a real table at every width. On a phone it has five short columns, and each year opens its details. From 720px it adds the amounts as filed and the sources.
- **Finding, closed:** kind, title, one sentence, effect, years, sources. **Open:** What we found, Why it matters, What FileSure did, Effect on this report, What to check next. Several can be open. The title is the button.
- **Filing:** the whole row opens the record. It is a dialog on a computer and a sheet from the bottom edge on a phone.
- **Filters:** behind one button on a phone, which says how many are in use.
- **Empty:** dashed outline and what to do next. **Error:** what happened and “Try again”.

## Charts
Purple is a filed amount, a paler outlined bar is calculated, and red is below zero. Always from zero, one measure at a time. A missing year is hatched and says “No figure”. A note follows a mouse or the keyboard, but not a finger, because it stayed on top of the chart.

## Loading
- Inter’s ranges do not overlap, and ₹ comes from a 1.5KB cut of the same font. The package’s own ranges made every page fetch a further 131KB file.
- The overview and financials are drawn first, and the rest 50ms later. An address that names a place draws everything at once.

## Responsive
Checked at 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 and 1920. Breakpoints are 360, 720, 1,000 and 1,279.

## Accessibility and motion
WCAG 2.2 AA. `tests/contrast.test.ts` reads these tokens and fails if a pair drops below 4.5:1 for text or 3:1 for outlines and bars. Controls are at least 44px high on a phone. 3px focus ring, full keyboard access, announced changes. Movement is limited to the page glide and small changes, and stops with reduced motion. Printing shows every explanation.
