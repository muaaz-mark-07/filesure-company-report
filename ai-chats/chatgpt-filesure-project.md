# ChatGPT: FileSure Project (1)

Shared chat: https://chatgpt.com/share/6b39202e-e47c-83ee-8a5a-c40a6c821067

---

**ChatGPT said:**

I reviewed your 94-second mobile screen recording and the official [FileSure website](https://www.filesure.in/?utm_source=chatgpt.com), including its [About page](https://www.filesure.in/about?utm_source=chatgpt.com).

I recommend a more fundamental change: make the report feel like a mobile-friendly FileSure company profile, not a desktop dashboard compressed into a phone screen.

The official FileSure brand emphasises three principles: accuracy, simplicity and reliability. Its purple wordmark, plain-language explanations, section-based company navigation and source-linked figures are particularly relevant to this project.

FileSure

+2

## 1. What I noticed in your mobile recording

These are the specific design problems I would ask Claude Code to address.

| Current experience | Recommended change |
| --- | --- |
| Brand header and a second sticky current-section bar compete for space | Use one compact brand header and a straightforward section navigation |
| "All sections" dropdown makes navigation less discoverable | Use horizontally scrollable section tabs with a clear active state |
| Overview contains a lot of text and a large stacked metric area | Put the company story first, show the key financial figures compactly and progressively reveal secondary information |
| Three large charts create significant vertical scrolling | Use one interactive chart with Revenue, Profit/Loss and Margin selectors, retaining access to all underlying data |
| Financial observations are repeated across different parts of the page | Show observations relevant to the selected financial year in one consistent location |
| Data Quality has several nested summaries, groups and finding cards | Use one compact summary, simple filters and a readable findings list |
| Timeline filters and event information take substantial space | Use compact filters and a simple chronological event list |
| Filing records appear as large repeated cards | Use compact, expandable mobile filing rows and a more complete desktop table |
| Different section backgrounds and decorative elements make the page feel fragmented | Use FileSure purple as the primary brand accent and consistent neutral surfaces |

The most important issue is the navigation and information density. On a phone, users should not have to repeatedly scroll through large panels to find the section or figure they need.

## 2. The new design direction

# FileSure

Sample report

# Tarangini Packaging Private Limited

A clear view of the company's reported financials, history and filings.

Overview

Financials

Timeline

Data quality

Filings

Method

LATEST REPORTED · FY 2024–25

Revenue

# ₹11.25 Cr

Profit

# ₹1.02 Cr

Financial performance

View the company's reported performance by financial year.

## Revenue by financial year

The selected measure would show its interactive chart and source-backed annual values here.

2016–172024–25

Data quality

Needs review

Some reported information needs closer inspection. Original filing figures are retained.

2 need verification

2 missing information

Illustrative mobile design. This is not the actual deployed application.

The intended appearance is predominantly white and neutral, with the purple from the official FileSure identity used for navigation, links, selected controls and important accents. Keep amber and red for genuine data-quality warnings only.

## 3. Claude Code prompt — complete mobile-first redesign

This prompt incorporates the mobile recording, the official brand identity, the existing application's requirements and the instruction to simplify the UI without removing features.

FileSure — Complete Mobile-First UX Redesign and Official Brand Alignment

# FILESURE — COMPLETE MOBILE-FIRST PRODUCT REDESIGN

Act as a principal product designer, mobile UX specialist, senior frontend engineer, accessibility specialist and design-system architect.

Your task is to completely rethink and redesign the existing FileSure company-report application.

The current interface feels over-engineered, particularly on mobile. Navigation is confusing, information is unnecessarily spread across large cards and panels, and the user must scroll too much to understand important information.

I want a genuinely better product experience.

The redesign must be inspired by the official FileSure website:

https://www.filesure.in/

The purpose is to make this report application feel like a natural extension of the official FileSure product, rather than a separate student dashboard.

**Design priorities:**

1. Mobile-first usability.
2. Official FileSure brand consistency.
3. Minimal and professional visual design.
4. Clear information hierarchy.
5. Simple and intuitive navigation.
6. Readable financial and data-quality information.
7. Complete preservation of existing functionality.
8. Responsive, accessible desktop and mobile experiences.

Do not merely restyle the existing components. Rethink the complete experience and implement the improvements.

---

# PHASE 1 — INSPECT THE SOURCES AND CURRENT PRODUCT

Before making changes, study:

1. The complete existing source code.
2. README.md and CLAUDE.md.
3. DESIGN.md and other project documentation.
4. The original assignment requirements.
5. The original filings.json.
6. Existing domain logic and financial calculations.
7. Existing automated and browser tests.
8. The uploaded mobile screen recording: `WhatsApp Video 2027-01-02 at 6.43.02 PM.mp4`
9. The deployed report: https://muaaz-mark-07.github.io/filesure-company-report/
10. The official brand website: https://www.filesure.in/ https://www.filesure.in/about

Inspect the official website directly.

Study:

- The actual FileSure logo and its purple brand colour.
- The official website's background and surface colours.
- Typography and text hierarchy.
- Navigation styling.
- Button and link treatments.
- Section headings.
- Company-profile information layout.
- Financial data presentation.
- Source-reference interactions.
- Mobile navigation and responsive patterns.
- The language and writing style.

Use actual assets, CSS, public design tokens or sampled brand assets wherever accessible.

Do not invent a FileSure brand palette or claim a colour is official without verifying it.

Use the official logo asset if it is suitable for the report. Do not recreate or distort the logo.

## Review the uploaded mobile recording

Pay particular attention to these observed issues:

- The brand header and current-section navigation consume valuable screen space.
- The current "All sections" dropdown makes navigation less discoverable.
- The overview contains large blocks of text and financial information.
- The financial section has multiple vertically stacked chart areas.
- Observations are repeated around different financial charts.
- The data-quality section has multiple nested summaries and groups.
- The filing register requires substantial scrolling through repeated large records.
- The timeline uses several filters and event details that could be presented more efficiently.
- Methodology has extended explanatory content.

Use these observations as the starting point, but inspect the actual implementation and validate each issue.

Create `docs/mobile-first-ux-audit.md`.

Do not stop at the audit. Continue to the implementation.

---

# PHASE 2 — FOLLOW THE OFFICIAL FILESURE DESIGN LANGUAGE

The official FileSure brand communicates:

- Accuracy.
- Simplicity.
- Reliability.
- Company filings analysed.
- Clear answers backed by source information.

The report application must reflect these values.

Do not copy the official marketing landing page. Adapt its product identity and information design to a professional company report.

## Brand direction

Use:

- The authentic FileSure purple wordmark.
- A restrained purple primary accent derived from the official brand assets.
- White or very light neutral backgrounds.
- Professional charcoal/dark-grey text.
- Muted secondary text.
- Subtle neutral separators.
- Minimal borders.
- Limited and purposeful status colours.

Purple should be the primary brand accent, not a background colour for every component.

Do not introduce unrelated teal, blue, green and violet section themes.

Keep semantic warning colours separate from the brand:

- Amber for review-required observations.
- Red for genuine errors or high-impact warnings.
- Neutral grey for unavailable information.
- Restrained green only for successful processing states.

Do not colour every section differently.

## Overall appearance

The application should look like a clean FileSure company profile.

It should be:

- Minimal.
- Calm.
- Professional.
- Information-focused.
- Easy to navigate.
- Easy to scan.
- Consistent with the parent website.

Avoid:

- Excessive cards.
- Cards nested inside other cards.
- Multiple competing colour palettes.
- Heavy shadows.
- Unnecessary gradients.
- Glassmorphism.
- Decorative icons that do not communicate meaning.
- Oversized empty section headers.
- Excessive borders.
- Huge hero sections.
- Unnecessary animation.
- Large vertical spacing that makes the user scroll too much.

Do not introduce visual decoration without a user benefit.

---

# PHASE 3 — MOBILE-FIRST NAVIGATION

This is the highest-priority UX change.

Redesign the navigation from scratch.

## Desktop navigation

Create:

- FileSure logo and brand identity.
- Compact report header.
- Clear section navigation.
- Obvious active-section indicator.
- Consistent content alignment.

Use the official FileSure section-navigation approach as inspiration: users should be able to select a report section directly.

## Mobile navigation

The mobile navigation must not repeat the confusion of the existing header and "All sections" selector.

Create a compact navigation system consisting of:

1. A small FileSure brand/header area.
2. A clear current report/company identity.
3. A horizontally scrollable section navigation row.
4. An obvious active state.
5. Automatic visibility of the active section in the horizontal navigation when scrolling through the report.

Use the existing report sections:

- Overview.
- Financials.
- Timeline.
- Data quality.
- Filings.
- Methodology.

The navigation must:

- Work with touch.
- Allow horizontal swiping.
- Clearly communicate which section is active.
- Provide enough contrast.
- Avoid clipping.
- Avoid excessive header height.
- Avoid duplicated section controls.
- Support keyboard navigation on desktop.

When a tab is selected, navigate smoothly to the corresponding section.

When the user scrolls manually, update the active section indicator appropriately.

Use scroll-aware navigation without flickering or repeatedly changing the active section around boundaries.

Do not introduce a complicated mobile hamburger menu when a simple section strip works better.

Do not add a bottom navigation bar containing six crowded destinations unless usability testing proves it is better.

Maintain one consistent navigation experience across devices.

---

# PHASE 4 — MOBILE-FIRST LAYOUT AND DESIGN SYSTEM

Establish the mobile design first, then progressively enhance it for desktop.

Start at 320px width.

## Mobile design requirements

- One primary content column.
- Comfortable 16px or larger body text in normal reading areas.
- Appropriate line height.
- Strong but simple section headings.
- Compact metric presentation.
- Content should not overflow horizontally.
- Appropriate touch targets, ideally at least 44px.
- Clear spacing between unrelated information.
- Minimal unnecessary borders.
- No tiny charts or complicated desktop tables.
- No clipped controls.
- No text hidden behind sticky navigation.
- No excessive empty spaces.
- No unnecessarily long pages.

Use progressive disclosure to keep secondary information available without dominating the initial view.

Do not hide essential findings, numbers or limitations inside multiple layers of disclosure.

## Desktop enhancement

At larger widths:

- Use a consistent max-width content container.
- Use columns only when they improve comprehension.
- Use balanced chart/table layouts.
- Keep text line length readable.
- Avoid oversized empty horizontal areas.
- Use wider data tables where they improve comparisons.

Desktop must remain professional and complete.

## Typography

Inspect the official FileSure site and use the closest suitable typeface already available in the project.

Keep typography simple and consistent.

Establish:

- Page title.
- Section title.
- Subsection title.
- Body.
- Supporting metadata.
- Financial figures.

Use tabular numerals for financial information.

Avoid unnecessary font-family changes and external dependencies.

## Spacing

Use a consistent 4px-based spacing system.

Keep related information visually close and separate unrelated content through whitespace.

Do not add a new card or section for every single metric.

Use section spacing, typography and subtle separators to create hierarchy.

---

# PHASE 5 — REDESIGN THE OVERVIEW

Make the first screen genuinely useful.

The user should quickly understand:

- Which company this report is about.
- What information is available.
- What its latest reported figures are.
- What the important financial story is.
- Whether the report has anything that requires attention.

## Recommended hierarchy

1. Compact company title and sample-data label.
2. Short executive story.
3. Latest reported revenue and profit/loss.
4. Financial reporting coverage.
5. Most important data-quality observation.
6. Links to deeper report sections.

Avoid placing every metric inside a huge card.

Use a restrained inline metric layout, simple typographic hierarchy and subtle dividers.

Keep:

- Filing references.
- Reporting periods.
- Original values.
- Normalized values.
- Calculated margin.
- Important qualifications.

The sample-data disclosure must remain visible.

Do not invent a company description or business activity that the source data does not provide.

---

# PHASE 6 — REDESIGN FINANCIALS FOR MOBILE

The current financial section uses substantial vertical space for multiple charts and repeated observation blocks.

Make it easier to use.

## Recommended experience

Show:

- A financial-year selector.
- One primary interactive chart.
- A simple metric selector with:

  - Revenue.
  - Profit/loss.
  - Profit margin.
- The selected financial year's details.
- A compact year-by-year table.
- Relevant observations for the selected year.
- Links to supporting filings.

Reuse the existing calculation and chart data logic.

Keep all three metrics accessible. The proposed metric selector changes how they are viewed, not whether they are available.

Do not silently remove existing charts or financial-year interactions.

## Chart behaviour

On mobile:

- Use legible axis labels.
- Use suitable chart height.
- Prevent tooltip clipping.
- Avoid axis labels overlapping.
- Keep missing years visually distinct from zero.
- Provide an accessible table alternative.
- Allow the user to select a year comfortably.

Do not show three large vertically stacked charts when one selected chart plus a complete comparison table can communicate the information more efficiently.

On desktop, use the available space sensibly.

## Financial correctness

Preserve all existing rules:

- Missing financial years are not zero.
- Negative profit is supported.
- Rupees, lakhs and crores are normalized correctly.
- Revised accounts are handled transparently.
- Duplicate accounts are not double-counted.
- Non-consecutive periods are not labelled year-on-year growth.
- Unusual values are flagged without automatically correcting them.

Do not modify source financial figures to make the display look consistent.

---

# PHASE 7 — REDESIGN THE TIMELINE

Present company events as a clean chronological list.

On mobile:

- Use a simple vertical timeline.
- Keep event dates and titles prominent.
- Use compact event metadata.
- Allow details to expand inline.
- Make filing references easy to access.
- Keep filters in a compact horizontally scrollable row.

On desktop:

- Preserve the same chronology and detail.
- Use available horizontal space carefully.

Do not create large coloured event cards.

Use a consistent, restrained event marker.

Only actual dated events should appear in the timeline.

Missing financial years must remain reporting gaps, not artificially dated events.

Preserve all existing timeline information and filtering functionality.

---

# PHASE 8 — REDESIGN DATA QUALITY

Make the data-quality experience concise and understandable.

Do not create multiple nested cards or complicated dashboards.

At the top show a short summary of:

- How many records were assessed.
- Whether the dataset is fully or partially assessed.
- How many findings need verification.
- How much information is missing.
- What processing decisions were applied.

Below that, show simple category filters:

- All observations.
- Needs verification.
- Missing information.
- Handled in this report.
- Context to consider.

Show counts clearly.

## Finding presentation

Each finding should initially display:

1. Plain-English title.
2. One-sentence explanation.
3. Effect on the report.
4. Relevant financial year.
5. Filing source reference.

Allow the user to open an observation for details.

Expanded details should explain:

- What was found.
- Why it matters.
- How FileSure handled it.
- Whether it changes the figures.
- What the user can inspect next.
- Which source filings support it.

Do not repeat the same explanation in several different fields.

Avoid technical descriptions and internal rule names in the primary interface.

Use concise, user-friendly labels.

Allow more than one finding to be expanded where users need to compare issues.

Keep all original information and source traceability available.

Do not misrepresent an unusual value as a confirmed error.

The data-quality section must distinguish:

- Missing information.
- An actual validation error.
- A possible inconsistency.
- A handled duplicate.
- A revised filing.
- An unusual but valid financial observation.

Use amber only for issues that genuinely need review.

---

# PHASE 9 — REDESIGN THE FILINGS REGISTER

The current mobile filing cards consume too much vertical space.

Make records compact and easy to scan.

## Mobile

Use simple filing rows.

Each row should clearly show:

- Filing ID.
- Filing type.
- Filing date.
- Financial year, if available.
- Processing status.

Make the row itself open the filing detail, or use one clear disclosure action.

Do not use a large separate Details button on every row if clicking the row can do the same thing accessibly.

Open filing details using a responsive dialog or bottom sheet that:

- Fits the screen.
- Can be dismissed easily.
- Supports keyboard navigation.
- Preserves all source details.

Search and filtering should remain accessible without taking too much vertical space. Allow filters to expand only when necessary.

## Desktop

Use a readable structured table with:

- Search.
- Filtering.
- Sorting.
- Filing details.
- Source IDs.
- Processing status.

Preserve the existing search, sort and filter behaviour.

Never remove duplicate or revised source records.

---

# PHASE 10 — METHODOLOGY

Make the methodology concise and easy to understand.

Use readable sections or simple disclosure components for:

- Data validation.
- Financial-unit normalization.
- Duplicate detection.
- Revision selection.
- Missing-data handling.
- Calculations.
- Observation rules.
- Limitations.

Do not turn this section into a long technical documentation page.

Professional users must still be able to investigate the details.

---

# PHASE 11 — RESPONSIVE TESTING

Test the actual browser experience at:

Mobile:

- 320px.
- 360px.
- 375px.
- 390px.
- 414px.
- 430px.

Tablet:

- 768px.

Desktop:

- 1024px.
- 1280px.
- 1440px.
- 1920px.

Test:

- Navigation and active section state.
- Horizontal swipe behaviour.
- Section scrolling.
- Sticky header height.
- Chart rendering.
- Chart tooltips.
- Finding expansion.
- Filing details.
- Search and filters.
- Timeline filters.
- Modal and bottom-sheet behaviour.
- Keyboard operation.
- Text readability.
- No horizontal page overflow.

Test on a real Android device and, when available, iOS Safari.

Use Playwright for repeatable responsive tests.

Capture screenshots before and after the redesign.

Inspect the screenshots instead of merely reporting that tests passed.

---

# PHASE 12 — PRESERVE FUNCTIONALITY

This is essential.

Do not replace the existing application with a visual mockup.

Preserve:

- Complete supplied dataset.
- Runtime validation.
- Unit normalization.
- Duplicate handling.
- Revision resolution.
- Financial calculations.
- Missing-year logic.
- Data-quality detection.
- Narrative generation.
- Financial-year selection.
- Chart interactions.
- Timeline filtering.
- Filing search.
- Filing sorting.
- Filing filters.
- Filing details.
- Source references.
- Methodology explanations.
- Responsive behaviour.

Keep domain logic separate from UI components.

Do not hard-code values or findings into the visual layer.

Do not add unnecessary backend services, APIs or dependencies.

Do not change the original raw JSON.

Make the redesign work with the existing dynamic data pipeline.

---

# PHASE 13 — ACCESSIBILITY AND PERFORMANCE

Follow WCAG 2.2 AA where applicable.

Check:

- Contrast.
- Font readability.
- Keyboard navigation.
- Accessible tabs.
- Focus indicators.
- Touch target sizes.
- Screen-reader labels.
- Accessible chart alternatives.
- Accessible dialogs.
- Reduced-motion support.
- Semantic HTML.

Improve performance:

- Do not introduce unnecessary packages.
- Avoid excessive component nesting.
- Avoid unnecessary re-renders.
- Keep chart rendering efficient.
- Lazy-load only when there is a real benefit.
- Do not introduce complicated animations.

---

# PHASE 14 — ITERATE LIKE A REAL PRODUCT TEAM

Do not stop after the first implementation.

After the redesign:

1. Run the application.
2. Open it on mobile and desktop.
3. Repeat the user journeys.
4. Compare the new interface with the supplied screen recording.
5. Check whether navigation is more intuitive.
6. Check whether users can find financial details faster.
7. Check whether observations are easier to understand.
8. Check whether the filing register is easier to navigate.
9. Check whether the design feels consistent with official FileSure.
10. Identify remaining friction.
11. Implement another improvement pass.

Perform the review as four types of users:

**Business owner:** Understand the company in approximately one minute.

**Chartered Accountant:** Inspect figures, revisions, missing years and original filings.

**Lawyer:** Follow events and inspect source records.

**Mobile user:** Navigate between every report section, inspect a finding and open a filing without frustration.

Do not fabricate feedback from real people. Clearly separate simulated UX walkthroughs from actual human testing.

Create:

- `docs/mobile-first-ux-audit.md`
- Updated `DESIGN.md`
- Updated `README.md`

---

# PHASE 15 — FINAL VALIDATION

Run:

- Unit tests.
- Type checking.
- Linting.
- Production build.
- Playwright browser tests.
- Accessibility tests.
- Responsive viewport tests.
- Financial regression tests.

Verify the supplied dataset still produces the same correct results.

Verify every original interaction remains functional.

Test the public deployed website after deployment. Do not claim successful deployment unless the new version is actually available.

Provide:

1. Summary of the old mobile problems.
2. New mobile navigation and layout.
3. Official FileSure brand decisions.
4. Desktop improvements.
5. Components redesigned.
6. Functionality preserved.
7. Actual test results.
8. Before/after screenshots.
9. Remaining limitations.

# FINAL PRODUCT EXPECTATION

The finished product must feel like an official FileSure company report.

A mobile user must be able to move between sections naturally, understand financial information without zooming and inspect source records without getting lost.

A desktop user must have the same complete functionality with a more spacious, professionally structured presentation.

Do not make the page more complicated while redesigning it.

Use fewer visual elements, fewer cards, fewer colours and clearer navigation.

Prioritise user tasks over decorative presentation.

Start by inspecting the supplied video and existing project, then implement the complete mobile-first redesign while preserving all working functionality.

## 4. What to insist on when Claude finishes

There are three things I would not accept as a completed redesign:

- A new purple colour theme while keeping the same confusing mobile navigation.
- Smaller versions of the existing desktop cards and charts.
- A visually attractive page that has lost working chart selection, source references, filters or filing details.

The most important acceptance test is this: a mobile user should be able to open the report, understand the latest financial position, navigate to Data Quality, understand a warning and inspect its source filing without getting lost or constantly scrolling back to the top.

That is the experience I would target for FileSure.

---

**You said:**

Generate a prompt to check how my application is handling the company filings data. Make sure duplicate records and revised filings are handled properly and no important data gets lost during processing. Check the financial calculations and how missing or incorrect data is handled. Also verify that everything is presented accurately to the user. Find any issues and improve the overall data handling without breaking the existing functionality.

---

**ChatGPT said:**

For this task, I recommend giving Claude Code a full data-integrity and financial-correctness audit prompt, not just asking it to check duplicate records.

The goal is to verify the complete journey:

Original filings → Validation → Normalization → Duplicate detection → Revision handling → Financial calculations → Data-quality analysis → User-facing presentation.

The prompt below instructs Claude to inspect the actual implementation, identify hidden data loss, test edge cases, fix problems and verify that the existing functionality remains intact.

FileSure — Complete Company Filings Data Integrity and Financial Accuracy Audit

# FILESURE — COMPLETE DATA INTEGRITY, PROCESSING AND FINANCIAL ACCURACY AUDIT

Act as a Principal Data Engineer, Financial Systems Engineer, Senior TypeScript Developer, Data Quality Architect and QA Engineer.

Your responsibility is to conduct a complete audit of how the FileSure application processes, stores, transforms, analyses and presents company filing data.

The application must accurately represent the original company filings without silently losing, overwriting, misinterpreting or incorrectly calculating important information.

This is a production-quality data integrity review.

Do not limit the work to checking whether the application renders correctly.

Investigate the complete data-processing pipeline, identify weaknesses, implement necessary improvements and verify that the existing application functionality remains intact.

**Primary objective: Every important piece of source information must be preserved, every processing decision must be explainable, every financial calculation must be correct, and every user-facing statement must be supported by the underlying data.**

---

# PHASE 1 — UNDERSTAND THE COMPLETE DATA ARCHITECTURE

Before modifying code, inspect the entire repository.

Read:

- CLAUDE.md.
- README.md.
- DESIGN.md.
- Original assignment requirements.
- Original company filings JSON.
- Existing data audit documentation.
- Domain types.
- Data validation logic.
- Normalization logic.
- Duplicate detection logic.
- Revision resolution logic.
- Financial calculation functions.
- Data-quality detection rules.
- Narrative generation.
- Chart and table data preparation.
- All relevant UI components.
- Existing unit and integration tests.

Trace the complete data flow:

Raw JSON → Parsing → Schema validation → Record classification → Date normalization → Financial-unit normalization → Duplicate detection → Revision identification → Record resolution → Financial-year grouping → Financial calculations → Data-quality detection → Narrative generation → UI presentation.

Create a documented architecture diagram showing how data moves through the system.

Identify:

- Where original records are preserved.
- Where data is transformed.
- Where records can be discarded.
- Where values can be overwritten.
- Where calculations occur.
- Where records are grouped or filtered.
- Where user-facing values are generated.

Do not assume the existing architecture is correct merely because the current page renders.

Create `docs/data-integrity-audit.md`.

---

# PHASE 2 — RAW DATA PRESERVATION AND DATA LOSS AUDIT

Verify that the application preserves the complete original filing information.

For every input filing, ensure the application can retain:

- Original filing ID.
- Original filing type.
- Original filing date.
- Original financial year.
- Original financial values.
- Original units.
- Original notes.
- Original director/shareholder information.
- Original loan information.
- Other source-specific fields.
- Original record order or an explicit source-order reference.

Requirements:

1. Never mutate the original input objects.
2. Never silently delete records.
3. Never discard unknown fields during normalization.
4. Never replace source values with normalized values in the raw representation.
5. Never lose source filing identifiers.
6. Preserve records that cannot be normalized.
7. Preserve records that contain validation errors.
8. Preserve duplicate records for auditability.
9. Preserve original and revised filing versions.
10. Keep source values available when displaying normalized values.

Use separate representations where appropriate:

- Raw record: exact original filing information.
- Validated record: source data plus validation results.
- Normalized record: canonical dates and financial units.
- Resolved analytical record: selected record used for reporting.
- Quality observation: explanation of issues and processing decisions.

Do not confuse these layers.

Add a reconciliation check:

Total input records must be accounted for in the processing result.

Every record must have an explicit processing outcome, such as:

- Accepted.
- Normalized.
- Duplicate of another record.
- Superseded by a revision.
- Excluded from a specific calculation.
- Invalid or incomplete.
- Unresolved and requiring review.

A record being excluded from a calculation must not mean it disappears from the report's source history.

Report:

- Total input records.
- Total retained source records.
- Total normalized records.
- Total duplicate records.
- Total superseded records.
- Total invalid records.
- Total records used in calculations.

Explain any difference between these counts.

---

# PHASE 3 — DUPLICATE DETECTION AND HANDLING

Audit the duplicate-detection implementation thoroughly.

Do not treat every record with the same filing ID as an identical duplicate.

Distinguish between:

## A. Exact duplicates

Records with identical meaningful filing content.

## B. Equivalent duplicates

Records containing the same filing information but differing in harmless representation, such as:

- Date format.
- Whitespace.
- Field ordering.
- Equivalent numeric formatting.

## C. Conflicting records

Records with the same filing ID but different substantive content.

## D. Potential duplicates

Records that appear similar but do not have enough evidence to be automatically merged.

Implement safe duplicate-handling rules.

Requirements:

1. Normalize harmless representation differences before comparison.
2. Compare meaningful source fields.
3. Do not use filing ID alone as proof of identical content.
4. Do not remove conflicting records.
5. Do not automatically merge records that may represent different filings.
6. Preserve the original versions.
7. Explain which record was selected for analytical calculations.
8. Provide a link to all related source records.

Test:

- Same ID, identical payload.
- Same ID, different date representation.
- Same ID, different financial values.
- Different IDs, identical content.
- Same financial year, different filing IDs.
- Records differing only in optional fields.
- Records with missing IDs.
- Records with malformed IDs.

Ensure duplicate handling does not double-count financial information.

Create tests proving that duplicate records do not inflate revenue or profit.

---

# PHASE 4 — REVISED FILING HANDLING

This is a critical requirement.

A revised filing must not be treated as an ordinary duplicate.

Inspect how the application identifies revised filings.

Distinguish:

- Original filing.
- Explicitly revised filing.
- Superseded filing.
- Multiple revisions.
- Ambiguous possible revision.
- Conflicting filing without a clear revision relationship.

Implement a revision-resolution strategy based on actual evidence.

Requirements:

1. Use explicit revision indicators where available.
2. Identify relationships between original and revised records.
3. Prefer the latest applicable explicitly revised filing for the analytical view.
4. Preserve the original filing.
5. Preserve the revised filing.
6. Show the relationship between versions.
7. Never delete historical financial information.
8. Do not automatically select a record based only on a later filing date if revision evidence is absent.
9. Handle multiple revisions deterministically.
10. Flag ambiguous revision relationships instead of guessing.

For every revised filing, maintain:

- Original filing reference.
- Revised filing reference.
- Original financial values.
- Revised financial values.
- Reason for selection.
- Selection status.
- Effect on the reported financial result.

Make sure the UI clearly communicates which version is used for analysis.

Test:

- Original followed by one revision.
- Original followed by multiple revisions.
- Revision with a later filing date.
- Revision with an earlier or malformed filing date.
- Same financial year with no revision marker.
- Two conflicting filings with ambiguous relationships.
- Duplicate of a revised filing.

Do not mistake an ordinary filing for a revision.

---

# PHASE 5 — DATE AND FINANCIAL YEAR VALIDATION

Audit all date-handling logic.

The dataset may contain different date formats.

Examples:

- `2019-10-29`
- `29/10/2019`

Ensure valid equivalent dates are normalized consistently.

Preserve the original date string.

Distinguish:

- Filing date.
- Financial year.
- Transaction date.
- Effective date.
- Event date.

Do not assume that the filing date represents the date an actual company event occurred.

Validate:

- Invalid dates.
- Impossible dates.
- Missing dates.
- Ambiguous formats.
- Dates with different time zones.
- Future filing dates, where relevant.
- Events whose filing chronology differs from their stated transaction or event chronology.

Do not silently repair invalid dates.

Flag uncertain dates for review.

For financial years:

- Validate expected formats.
- Preserve the original financial-year label.
- Normalize valid formats.
- Avoid inventing financial-year data.
- Keep missing financial years explicitly unavailable.

Ensure chronological sorting is deterministic.

---

# PHASE 6 — FINANCIAL UNIT NORMALIZATION

Audit the entire financial-unit conversion system.

The dataset may report values in:

- Rupees.
- Lakhs.
- Crores.
- Other supported or unknown units.

Choose and document one canonical internal unit.

For this project, INR lakh is a suitable analytical base unit.

Conversion rules:

- INR: divide by 100,000.
- INR lakh: no conversion.
- INR crore: multiply by 100.

Requirements:

1. Normalize only when the source unit is recognised.
2. Preserve original values.
3. Preserve original units.
4. Record the conversion applied.
5. Use safe decimal arithmetic.
6. Avoid unnecessary floating-point precision loss.
7. Round only for display.
8. Do not treat unknown units as rupees.
9. Do not infer units from the magnitude of a value.
10. Flag unsupported or ambiguous units.

Every normalized value should be traceable to its original value and unit.

Example:

Original: Revenue = 6.38 crore.

Normalized: Revenue = 638 lakh.

Displayed: ₹6.38 crore or ₹638 lakh, depending on the report's display convention.

The conversion must be mathematically correct.

Test very large numbers, decimal values, negative values, zero, missing units and unsupported units.

---

# PHASE 7 — FINANCIAL CALCULATION AUDIT

Review every financial calculation in the application.

Do not assume the current formula is correct.

Independently calculate expected values and compare them with application output.

Audit:

## A. Revenue

- Correct financial-year association.
- Correct unit conversion.
- Correct revision selection.
- Correct duplicate exclusion.
- Correct display formatting.

## B. Profit and loss

- Negative profit support.
- Positive profit support.
- Zero profit.
- Missing profit.
- Correct financial-year association.

A negative profit is a valid financial result, not automatically invalid data.

## C. Profit margin

Use:

Profit Margin = (Profit / Revenue) × 100

Handle:

- Revenue greater than zero.
- Revenue equal to zero.
- Revenue below zero.
- Missing revenue.
- Missing profit.

Never divide by zero.

Do not produce misleading percentages when inputs are unavailable or invalid.

## D. Revenue growth

Use:

Revenue Growth = ((Current Revenue - Previous Revenue) / Previous Revenue) × 100

Handle:

- Previous revenue equal to zero.
- Missing previous year.
- Negative previous values.
- Missing current year.
- Non-consecutive financial years.
- Unusually large growth rates.

Do not label a comparison as year-on-year growth if an intervening financial year is missing.

If comparing with the previous available year, explicitly label it as a previous-available-period comparison.

## E. Profit growth

Apply appropriate safeguards.

Do not calculate or present misleading growth percentages when profit changes from negative to positive or positive to negative without explaining the limitations of the metric.

## F. Financial summaries

Ensure that:

- Latest reported figures use the correct applicable filing.
- Charts use the correct selected record.
- Tables match chart values.
- Narrative statements match calculations.
- Financial-year selection updates the relevant information.
- Missing data is never converted into zero.

Use a single trusted calculation layer.

Do not duplicate financial formulas independently across chart, table and narrative components.

Create automated financial regression tests.

---

# PHASE 8 — MISSING, INVALID AND PARTIAL DATA HANDLING

Audit how incomplete data is handled.

Test the following cases:

- Entirely empty dataset.
- Empty filings array.
- Missing company name.
- Missing filing type.
- Missing filing ID.
- Missing filing date.
- Missing financial year.
- Missing revenue.
- Missing profit.
- Missing financial unit.
- Unknown filing type.
- Invalid numeric value.
- Numeric values represented as strings.
- Null values.
- Zero values.
- Negative revenue.
- Negative profit.
- Extremely large numbers.
- Duplicate records.
- Conflicting records.
- Missing financial years.
- Records containing unknown additional fields.

For each case, decide whether the record should be:

- Accepted.
- Partially accepted.
- Normalized.
- Excluded from a specific calculation.
- Flagged.
- Rejected as unusable.

Never silently replace missing data with zero.

Never estimate missing financial values.

Never invent missing dates, units, shareholders or company events.

Keep partially valid records available for any analysis that can be performed safely.

Explain the limitation to the user in plain English.

The application must remain usable when some records are invalid or incomplete.

One invalid record must not crash the entire report.

---

# PHASE 9 — DATA QUALITY AND ANOMALY DETECTION

Audit the current quality rules.

Ensure each finding is based on actual source evidence.

Separate:

1. Structural validation problems.
2. Missing information.
3. Duplicate records.
4. Revision-related processing.
5. Financial anomalies.
6. Chronology inconsistencies.
7. Unusual but potentially valid observations.

Do not classify every unusual value as an error.

Do not infer:

- Fraud.
- Financial misconduct.
- Insolvency.
- Legal violations.
- Incorrect accounting.
- Actual business causes for financial movements.

Unless the source data establishes the fact.

For every quality finding, store:

- Finding ID.
- Category.
- Severity.
- Affected filing IDs.
- Affected financial years.
- Observed issue.
- Reason it matters.
- Processing action.
- Effect on financial calculations.
- Recommended verification step.

Ensure findings are not duplicated unnecessarily.

If two rules identify the same underlying issue, consider linking them rather than overwhelming the user with repetitive findings.

Keep thresholds and detection rules separate from presentation code.

---

# PHASE 10 — SOURCE TRACEABILITY AND AUDITABILITY

Every important displayed financial number must be traceable.

For each displayed number, ensure the application can identify:

- Source filing.
- Original amount.
- Original unit.
- Normalized amount.
- Financial year.
- Whether the source record was revised.
- Whether a duplicate was excluded.
- Any relevant data-quality warning.

For every generated narrative statement, identify the underlying records and calculations supporting it.

The application must distinguish:

- Directly reported facts.
- Derived calculations.
- Data-quality observations.
- Interpretation.
- Unknown or unavailable information.

Never present a calculation or assumption as a directly reported filing fact.

When the user opens a filing reference, show the original source information rather than only the transformed version.

Do not lose evidence links during normalization or grouping.

---

# PHASE 11 — VERIFY USER-FACING ACCURACY

This phase is essential.

Audit the complete UI against the underlying processed data.

Check:

- Overview metrics.
- Executive narrative.
- Financial charts.
- Financial tables.
- Profit margins.
- Growth percentages.
- Timeline events.
- Data-quality findings.
- Filing register.
- Filing details.
- Methodology explanations.

For each displayed financial value, compare the UI output with the authoritative analytical result.

Check whether:

- Currency symbols are correct.
- Units are correct.
- Financial years are correct.
- Values are rounded consistently.
- Missing values are visibly unavailable.
- Negative values are clearly represented.
- Revised records are identified.
- Duplicate records are not double-counted.
- Warnings refer to the correct filing.
- Narrative explanations do not contradict the numbers.

Verify that charts and tables show the same underlying values.

Verify that the UI does not hide important processing decisions.

Use consistent language:

- Reported value.
- Normalized value.
- Calculated value.
- Missing information.
- Needs verification.
- Revised filing.
- Duplicate record.

Do not display technical internal identifiers without explanation.

Make data limitations understandable to a business owner while preserving sufficient evidence for a CA or lawyer.

---

# PHASE 12 — TEST WITH THE ACTUAL TARANGINI DATASET

Use the original supplied company filings dataset as a regression test.

Verify these expected results:

## Financial records

| Financial year | Revenue (INR lakh) | Profit (INR lakh) |
| --- | --- | --- |
| 2016–17 | 18.40 | -3.10 |
| 2017–18 | 96.40 | 4.10 |
| 2018–19 | 214.70 | 18.20 |
| 2019–20 | 198.30 | -22.60 |
| 2020–21 | Missing | Missing |
| 2021–22 | 412.90 | 29.80 |
| 2022–23 | 638.00 | 54.00 |
| 2023–24 | 8.91 | 0.77 |
| 2024–25 | 1124.60 | 102.30 |

Verify these specific cases:

### S1081 duplicate

Two records have the same filing ID and equivalent accounts data, but different date representations.

Ensure:

- The records are identified as equivalent duplicates.
- Financial calculations count the accounts once.
- Both original source records remain traceable.
- The difference in date representation is documented.

### FY 2021–22 revision

- S1166 contains original accounts: revenue 402.9 lakh, profit 31.5 lakh.
- S1171 contains revised accounts: revenue 412.9 lakh, profit 29.8 lakh.
- S1171 is marked Revised.

Ensure:

- S1171 is selected for the primary analytical view.
- S1166 is preserved.
- The revision relationship is visible.
- The original and revised values can be compared.
- The financial table and charts use the revised values.

### Missing FY 2020–21

There is no accounts record.

Ensure:

- The financial year is represented as missing.
- It is not treated as zero.
- Growth calculations do not claim a consecutive-year comparison from FY 2019–20 to FY 2021–22.
- The gap is explained to the user.

### FY 2022–23 units

S1204 reports:

- Revenue 6.38 crore.
- Profit 0.54 crore.

Ensure these normalize to:

- Revenue 638 lakh.
- Profit 54 lakh.

### FY 2023–24 unusual revenue

S1239 reports:

- Revenue 8.91 lakh.
- Profit 0.77 lakh.

Ensure:

- The original reported values remain unchanged.
- The unusual movement is identified.
- The application does not automatically change the unit.
- The UI explains that the figure requires source verification rather than declaring it incorrect.

### Loan chronology

- S1102 loan registered: filing date 2020-01-20.
- S1190 loan repaid: filing date 2019-06-30.

Ensure:

- The filing-date chronology inconsistency is detected.
- The application does not assert the actual loan transaction occurred in that order.
- The source records remain available.

### Director changes

- S1130: Arvind Rao left.
- S1131: Farah Khan joined.
- Both were filed on 2020-12-02.

Ensure:

- Both events are preserved.
- Both are presented separately.
- No unsupported causal relationship is inferred.

### Annual returns

- S1015: two shareholders.
- S1043: two shareholders.
- S1205: five shareholders.

Ensure:

- Shareholder counts are displayed against the correct filing and financial year.
- Missing shareholder counts are not interpolated.
- The application does not infer ownership percentages.

### Share allotment

S1077:

- 15,000 shares.
- ₹45 lakh raised.

Ensure:

- Both values are preserved.
- No unsupported valuation or ownership percentage is inferred.

These values are regression expectations, not hard-coded UI values.

All results must be derived from the original dataset through the application processing pipeline.

---

# PHASE 13 — AUTOMATED TESTING AND REGRESSION PROTECTION

Add or improve tests at the correct architectural layers.

## Unit tests

Test:

- Schema validation.
- Date normalization.
- Unit normalization.
- Duplicate detection.
- Revision selection.
- Financial-year grouping.
- Financial calculations.
- Missing-data handling.
- Quality rules.
- Formatting.

## Integration tests

Test the complete pipeline from raw JSON to analytical output.

## Regression tests

Use the original dataset and verify all expected outputs.

## Property-based tests

Where appropriate, test invariants such as:

- Unit conversion followed by reverse conversion preserves the amount within the defined precision.
- Reordering input records does not change deterministic financial results.
- Adding an exact duplicate does not change reported revenue or profit.
- Missing financial years never become zero.
- Raw source records remain unchanged.
- Normalization is deterministic.
- A revision selection is explainable and traceable.

## UI tests

Verify:

- Charts match calculated values.
- Tables match charts.
- Findings refer to the correct source records.
- Revised filing indicators are visible.
- Missing data is displayed correctly.
- Source details open correctly.

Do not merely create tests that match the current implementation. Tests must validate the expected business rules.

---

# PHASE 14 — IMPLEMENT IMPROVEMENTS SAFELY

After identifying the issues, implement the necessary corrections.

Use these principles:

1. Preserve the current architecture wherever possible.
2. Keep domain logic independent from presentation components.
3. Use pure functions for deterministic transformations.
4. Avoid duplicated calculation logic.
5. Maintain backward compatibility with existing UI behaviour.
6. Add explicit types for processing outcomes.
7. Keep raw source records immutable.
8. Use stable record identifiers.
9. Avoid unnecessary dependencies.
10. Avoid over-engineering for this dataset.

Do not rewrite the entire application without a clear architectural justification.

Do not change correct calculations simply to make the output look more reasonable.

Do not automatically correct suspicious source data.

When an issue cannot be safely resolved, preserve the record, flag the issue and explain the limitation.

---

# PHASE 15 — FINAL VERIFICATION AND REPORT

Run the complete existing and new test suites.

Run:

- TypeScript type checking.
- Linting.
- Unit tests.
- Integration tests.
- Financial regression tests.
- Production build.
- Browser tests.
- Data reconciliation tests.

Compare the application before and after the changes.

Produce `docs/data-integrity-audit.md` with:

## A. Audit findings

For every issue:

- Issue ID.
- Severity.
- Affected component.
- Root cause.
- Evidence.
- Impact.
- Fix implemented.
- Verification result.

## B. Data reconciliation

Show:

- Input record count.
- Retained record count.
- Duplicate count.
- Revised filing count.
- Superseded record count.
- Invalid record count.
- Records used in analysis.

Explain how the counts relate.

## C. Financial verification

Provide expected versus actual results for every financial year.

Include:

- Revenue.
- Profit.
- Margin.
- Growth where valid.
- Missing-period handling.
- Unit conversions.

## D. Revision and duplicate audit

Show all identified relationships and how each record is handled.

## E. Remaining limitations

Explicitly document anything that could not be verified or safely resolved.

## F. Test results

List the actual commands executed, their results and any remaining failures.

Do not report tests as passing unless they were actually executed successfully.

---

# FINAL ACCEPTANCE CRITERIA

The application is acceptable only if:

1. No important source filing data is silently lost.
2. Original records remain preserved.
3. Duplicate records are correctly identified and not double-counted.
4. Conflicting records are not silently merged.
5. Revised filings are handled separately from duplicates.
6. Historical versions remain traceable.
7. Financial units are normalized correctly.
8. Financial calculations are mathematically correct.
9. Missing values remain missing.
10. Invalid data is handled safely.
11. Financial-year gaps are represented accurately.
12. All important displayed numbers match the analytical results.
13. Every significant finding is traceable to source evidence.
14. Narratives do not make unsupported claims.
15. Existing application functionality continues to work.
16. Automated regression tests cover the critical cases.

The objective is not simply to make the application display data.

The objective is to make FileSure a reliable, transparent and auditable company-filing analysis application.

Start with the full audit, identify the root causes, implement corrections and verify the complete processing pipeline before declaring the work finished.

## 3. One important instruction when running this prompt

Ask Claude Code to work in this order:

1. Audit first: understand the existing pipeline and document issues.
2. Establish expected outputs: independently calculate and record the expected results.
3. Fix the domain layer: correct validation, normalization, duplicate and revision handling.
4. Fix presentation: ensure all UI components consume the corrected analytical results.
5. Regression test: verify that no previous feature has broken.

Do not let Claude start by changing UI components. Financial correctness must be established first.

My most important recommendation: require a record-reconciliation report. Every original filing must have an explainable processing outcome. This is the best way to catch the dangerous problems that ordinary UI testing misses: silently discarded records, incorrectly merged filings, overwritten revisions and financial figures that look plausible but are wrong.

If you want, I can:

- Start detailed data audit planning
- Request code review checklist
- Ask for test case suggestions
