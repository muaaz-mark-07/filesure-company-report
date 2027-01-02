# Mobile-first UX audit

**What this is.** An expert review of the version live on 2 January 2027 (commit `020d2e7`), the decisions that followed, and a second review of the result. The evidence is a screen recording of the page being used on an Android phone, the page itself, its data, and measurements from a scripted browser.

**What this is not.** Research with people. The walkthroughs below are **simulated**: a reviewer and a script followed each reader’s likely path. There are no quotes, ratings or completion times. To collect real feedback, use [usability-test-script.md](usability-test-script.md).

## 1. What was hard on a phone

| # | Seen in | Problem | Effect on the reader |
|---|---|---|---|
| 1 | Recording | Sections were hidden behind “All sections”. The bar named only the current one | Nothing showed what else existed. Each move took two presses |
| 2 | Recording, 24 frames | The page was 23,272px long at 360px wide, or 29 screens | Long stretches of scrolling with no sign of progress |
| 3 | Page | Three charts stacked, after the same revenue chart in the overview | The same shape four times before reaching any detail |
| 4 | Recording | With a middle year selected, its label covered its neighbours (“20–2 21–22 2–23”) | Years could not be read. A fault |
| 5 | Recording | A tapped bar left its note open over the chart | The chart stayed covered until something else was pressed. A fault |
| 6 | Page | The yearly table became nine blocks, 2,209px in all | Years could not be compared, which is the point of a table |
| 7 | Page | Each filing took about 142px and had its own Details button | 19 filings needed 2,693px |
| 8 | Page | Each finding had an extra “View explanation” line and sat in a box | Twelve findings were hard to scan |
| 9 | Page | A navy header, six section colours, tinted bands, icons and boxes: 26 colours | Colour no longer pointed to what needs attention, and nothing looked like FileSure |
| 10 | Page | Long explanations of method were always open | 2,315px of text that most readers need rarely |

## 2. What FileSure looks like
Studied on [filesure.in](https://www.filesure.in/) on 2 January 2027: the home page at phone and computer sizes, its public stylesheet, its logo file, and the sample company shown on the home page. Values are in [DESIGN.md](../DESIGN.md#what-comes-from-filesure).

- White pages, thin grey rules, one purple, dark blue-grey headings.
- The company view has a name, a row of section tabs, and label-and-value rows. Sourced values are purple.
- Plain, short, factual wording.

**Not seen:** a full company profile page. It is behind a security check, which was not bypassed. Anything said here about company pages comes from the sample on the home page.

## 3. Decisions

| Decision | Answers | Reason |
|---|---|---|
| One sliding row with all six sections, always in view | 1 | One press to anywhere. A cut-off name and a fade show there is more |
| One chart with Revenue, Profit or loss, and Margin | 3 | Nothing is removed. The chosen year stays chosen |
| No overview chart on a phone | 2, 3 | The full one is next. A computer has the room |
| Year labels on two lines, all nine always shown | 4 | No label has to hide for another |
| The note appears for a mouse or keyboard only | 5 | On a phone the amount is written on the chosen bar |
| A real table of five short columns. Each year opens its details | 6 | The amounts as filed and the sources are one press away |
| The whole row opens a filing, in a sheet from the bottom | 7 | A larger target in less space |
| The title opens a finding. Several can be open | 8 | The sentence, effect, year and source stay visible when closed |
| One purple. Amber only for “needs verification” | 9 | Colour means something again |
| Methodology and coverage are closed until wanted. Their main limits stay visible | 10 | Nothing essential is hidden |

Kept as it was: every rule, figure, source, filter, comparison and message. `src/domain` and `public/filings.json` did not change.

## 4. Before and after
Same browser, same computer.

| | 360px before | 360px after | 1440px before | 1440px after |
|---|---|---|---|---|
| Whole page | 23,272 | **12,476** | 12,382 | **9,151** |
| Overview | 2,842 | 1,822 | 1,325 | 1,203 |
| Financials | 4,503 | 1,875 | 2,094 | 1,452 |
| Timeline | 4,308 | 2,765 | 2,846 | 1,888 |
| Data quality | 5,836 | 3,653 | 3,404 | 2,629 |
| Filings | 3,257 | 1,559 | 1,533 | 1,256 |
| Methodology | 2,315 | 592 | 1,002 | 588 |
| Colours on the page | 26 | 12 | 27 | 12 |
| Presses to reach any section | 2 | 1 | 1 | 1 |

Heights are in pixels, with everything closed. Part of the drop is detail that now opens when wanted (Methodology, coverage, phone filters).

Main content on a simulated slow phone: 4.6 to 5.1 seconds before, 2.6 to 3.6 after, over several runs.

Pictures: [phone](screenshots/mobile-first-compare-360.jpg), [computer](screenshots/mobile-first-compare-1440.jpg). The old version is the top row.

## 5. Second pass
Found by looking at the first rebuild and using it, then fixed.

- The Change column broke “about 126 times” over three lines. A phone now shows “126×”, and the year’s details give the full sentence.
- The “No figure” label collided with the amount on the next bar.
- At 320px, long amounts pushed two tables past the edge.
- Each timeline event gave its filing ID a line of its own. It now shares the date’s line.
- The marked section could jump back while the page was still travelling, if the phone paused. It now waits for the page to arrive.
- The page had become no faster. A font file of 131KB was being fetched on every visit for a space and “₹”. It no longer is.
- At 320px, “Replaced by a revision” squeezed its row until “Accounts” broke in two.
- The search hint was cut off.

## 6. Simulated walkthroughs

| Reader and task | Path | Still slows them |
|---|---|---|
| **Owner:** how is the company doing? | Headline, latest revenue, profit and margin are on the first screen. Two things to check follow | “Lakhs” as filed beside “crore” as converted needs a second look |
| **Chartered accountant:** can I rely on FY 2023–24? | “Check the FY 2023–24 revenue unit” in the overview opens the finding. Its source opens the filing | The phone table leaves out amounts as filed. They are one press away |
| **Lawyer:** when did the loan start, and where is that stated? | Timeline, Loans, then the event shows the record. The date order is questioned | The file has no loan reference, so the two filings cannot be joined |
| **Phone reader:** compare two years with one thumb | Press a bar, read its details below, choose a year to compare | Details sit under the chart, so a short screen needs a small scroll |

## 7. What remains
- **No real person has tried it**, and it has not been opened on a physical phone, in Safari itself or with a screen reader. Tests use Edge, Firefox and WebKit, which is Safari’s engine.
- Filings and Methodology start outside the row on a phone. The fade and the cut-off name are the only hints.
- Data quality is still the longest section. All twelve findings keep their sentence visible on purpose.
- At 320px the table’s smallest text is 13px.
