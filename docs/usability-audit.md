# Usability audit

> An earlier review. The layout it describes was replaced by the mobile-first version: see [mobile-first-ux-audit.md](mobile-first-ux-audit.md).

**What this is.** An expert heuristic review with simulated persona walkthroughs, done on the live page on 1 January 2027 with a scripted browser at 1440px and 375px. **No real people took part.** There are no participant quotes, ratings or completion times here. Real feedback goes in the last section, collected with [usability-test-script.md](usability-test-script.md).

**Measured before the redesign**

| Measure | 1440px | 375px |
|---|---|---|
| Page height | 10,826px | 21,772px |
| From the start of Data quality to its first finding | 846px | 1,693px |
| Words in one open finding | 81 to 161, under up to 7 labels | same |
| Words in a closed finding | Title and one badge | same |
| Links from a finding to its financial year | 0 | 0 |
| Different badge words in Data quality | 9 | 9 |
| Sideways page scroll | None | None |
| Place kept after closing a source | Yes | Yes |

## Strengths to keep
- Figures trace to filings, and a source opens without losing the reader’s place.
- Missing years are gaps, never zero. The questioned unit is never corrected.
- Each comparison says what it is measured against.
- Keyboard access, focus return and automated accessibility checks already work.

## Findings

Severity: **high** blocks or misleads, **medium** slows, **low** irritates.

| # | Persona and task | Issue | Why it confuses | Severity | Change | Check |
|---|---|---|---|---|---|---|
| 1 | CA: find what affects the figures | The coverage table comes before the findings | On a phone, two screens of table hide the answer | High | Findings first, coverage after | Distance measured again |
| 2 | Owner: does anything need attention? | A closed finding shows only a title and badge | It must be opened to learn what happened | High | One-sentence summary, effect, year and source on every closed finding | Browser test |
| 3 | CA: did the report change the number? | The effect is the sixth label inside an open finding | The most important answer is the hardest to reach | High | Effect label on every closed finding | Browser test |
| 4 | Owner: how serious is this? | Missing accounts, a possible unit error and a large movement are all “Review recommended” | Absent data and unusual data look like errors | High | Four categories: needs verification, missing, handled, context | Unit and browser tests |
| 5 | All: read a finding | Up to seven labels, with limits repeated | Long to read, and the point is buried | High | Five short sections, left out when they add nothing | Word counts |
| 6 | CA: go from a finding to its year | No link | The reader scrolls up and picks the year by hand | Medium | Year link on the finding, and observations listed on the year | Browser test |
| 7 | All: see one kind of finding | No filter | 12 findings must be scanned | Medium | Counts that also filter, with a reset | Browser test |
| 8 | All: open Data quality | The first finding is open because it is first in the list | Looks like a choice, but is not one | Low | Nothing opens by itself. A link to a finding opens it | Browser test |
| 9 | Owner: latest revenue on a phone | Four counts come before the revenue figure | The main question is answered below the first screen | High | Latest figures directly after the headline | Browser test at 375px |
| 10 | Owner: what does the company do? | Answered only at the end of Data quality | The reader cannot tell if they missed it | Medium | Said in the overview | Browser test |
| 11 | Owner: read the growth | “Revenue rose 12,521.8%” is a title | Exact, but misleading | High | “About 126 times”, with the exact percentage in the explanation | Browser test |
| 12 | Owner: understand the limits | The overview repeats the latest figures and the cautions | Longer, with nothing new | Low | Each said once | Unit test |
| 13 | Lawyer: filing date or event date? | The filing date is small grey text under each event | The date that matters is the least visible | High | Filing date in its own column, financial year named separately | Browser test |
| 14 | Lawyer: what is filed, what is calculated? | Event text mixes filed amounts and calculated changes | The two cannot be told apart | Medium | Calculated changes on a separate, labelled line | Unit and browser tests |
| 15 | CA: compare original and revised accounts | The original figures are in a sentence | Two versions are hard to compare in prose | Medium | Small table, original beside revised | Browser test |
| 16 | Phone: navigate | Menu text shrinks to 13px and the sticky header takes 88px | Small, and it uses a tenth of the screen | Medium | Only the menu row stays in view. 14px text from 360px | Checks at seven widths |
| 17 | Phone: scan the filing list | Each filing is a six-line block | 19 filings take about six screens | Medium | Compact rows | Page height |
| 18 | All: recognise a source | Decorative flag shape | Looks like a label, not something to press | Low | Plain outlined ID | Screenshot |
| 19 | CA: understand the checks | Method does not list the unit check or how records are validated | A professional cannot judge the finding | Medium | Every check and its threshold | Review |
| 20 | Phone: open a filing | In the pop-up, words and amounts break, such as “Sampl-e” and “1200-0000” | The reader cannot trust a number split in two | High | Each field gets its own block | Browser test at 320px |

Numbers 1 to 19 were found in the first walkthrough, and 20 when the tasks were repeated.

## Before and after

The same scripted tasks were run on the new build. These are measurements of the page and steps in a script, **not** the behaviour of real people.

| Measure | Before | After |
|---|---|---|
| Start of Data quality to its first finding, 375px | 1,693px | 674px |
| The same, 1440px | 846px | 492px |
| A closed finding says what happened, its effect and its source | No | Yes, in 19 to 35 words |
| Words in all 12 findings when open, title and summary included | 1,270 | About 1,255 |
| Of those, words that can be read without opening anything | Titles only | About 340 |
| Latest revenue and profit on a phone’s first screen | No | Yes |
| Links from a finding to its year | 0 | 1 or 2, where it is about one or two years |
| Header kept in view on a phone | About 88px | 45px |
| Smallest text | 12px, and 10px at 360px and below | 13px |
| Page height, 375px | 21,772px | About 22,100px |
| Page height, 1440px | 10,826px | About 11,900px |

| Task | Before | After | Evidence |
|---|---|---|---|
| Owner: what needs attention, and why | Open each finding | Read the overview, no press | Journey 1 |
| CA: did the report change the FY 2023–24 figure? | Open the finding, read six labels | Effect visible when closed. One press for the decision | Journey 4 |
| CA: from the unit finding to the year’s figures | Scroll up, choose the year | One press, and a link back | “A finding leads to its filing and its year” |
| CA: compare the original and revised FY 2021–22 figures | Read a sentence | Two columns | Journey 2 |
| Lawyer: when was the repayment filed, and is it linked to the loan? | Small text, then open the finding | Date column, and the closed finding says nothing links them | Journey 3 |
| Phone: finding, explanation, filing, and back | Worked, but the pop-up broke words | Works, and words stay whole | Journey 5 |

**Second pass.** Looking at the first version led to these changes: full-width buttons became links, the effect moved above the button, the wording was cut because open findings had grown to about 1,390 words, longer than the old ones, each year became a small grid on phones, a clipped chart at 320px was fixed, and “a registration” replaced wording that could suggest a link between the loans.

Screenshots: [before](screenshots/before-1440-quality.jpg) and [after](screenshots/after-1440-quality.jpg) on a computer, [before](screenshots/before-375-quality.jpg) and [after](screenshots/after-375-quality.jpg) on a phone. More are in [screenshots](screenshots/).

## Still to improve
- An open finding is about as long as before. The page is slightly longer. Closed findings now carry their own summary, and the gain is in finding things sooner, not in scrolling less.
- Source IDs such as S1239 mean nothing to an owner until pressed.
- “What FileSure did” uses the brand name in a project that is not an official FileSure product. The footer says so.
- Not tested with a screen reader, a physical phone or Safari itself.

## Visual redesign, 1 January 2027

A second expert review looked at the page’s appearance. No real people took part.

| # | Problem seen on screen | Severity | Change |
|---|---|---|---|
| 21 | Six sections on one pale background, all with the same rules and blue | High | Each section opens with its own tinted band, symbol and colour |
| 22 | The header was white on near-white, with no company name or sample label | Medium | Navy header with both |
| 23 | Revenue and profit bars were the same blue | Medium | One colour for each measure, in every chart |
| 24 | The timeline was a list of rows, with every filing type alike | Medium | One rail, with a symbol for each type |
| 25 | A possible error, a duplicate and an unusual movement looked alike | High | Each finding says what sort of thing it is, and only the group to verify is outlined |
| 26 | The yearly table mixed filed and calculated columns | Medium | Converted, calculated and source columns are separated |
| 27 | Method was a grid of 14 equal paragraphs | Medium | Six steps in order, then rules that open |
| 28 | The phone menu had no Overview link | Medium | One button that names the section and opens all six |
| 29 | Choosing a year rebuilt the panel, so the keyboard lost its place | High | The panel stays. Previous and next buttons were added |

**Found in the new design and fixed before release:** dates running under timeline symbols, year labels colliding, figures stacked on phones, dates touching a link at 320px, and opened records aligned to the wrong edge. Browser tests now cover the first, second, fourth and fifth.

**Trade-offs.** The phone menu takes two presses instead of one, in exchange for readable names and all six sections. The page is about as long as before. Some numbers above this section describe the earlier version.

Screenshots: [computer](screenshots/redesign-1440-full.jpg), [phone](screenshots/redesign-375-full.jpg), and each section in [screenshots](screenshots/).

## Feedback from real people
None collected yet.
