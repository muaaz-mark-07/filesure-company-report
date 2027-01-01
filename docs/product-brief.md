# FileSure — Product Redesign, UX, Data Intelligence and Engineering Upgrade

Act as a senior product designer, financial data analyst, UX researcher, frontend architect, accessibility specialist and QA engineer working together to deliver a production-quality application.

The current FileSure web page is too basic and does not adequately satisfy the assignment. Your task is to **audit, redesign, improve and complete the existing application**, not merely change its colours or add decorative components.

Think like someone building a real financial-information product for Chartered Accountants, lawyers, business owners and other professionals who need to understand a company's history quickly and trust the information presented.

The final product must explain a company's story in approximately one minute while allowing users to investigate the underlying information whenever they need to.

## 1. Understand the requirements before changing anything

First inspect the complete project:

- Read `FileSure_Complete_Development_Plan.md` from beginning to end, if it is available.
- Inspect the current application, its components, routes, styles, dependencies and data-processing logic.
- Inspect the original `filings.json` and understand its structure and actual contents.
- Identify which assignment requirements are already implemented, partially implemented or missing.
- Run the existing application and inspect its actual appearance and behaviour.
- Identify broken interactions, incomplete sections, inaccurate calculations, poor visual hierarchy and usability problems.

Do not begin by randomly changing CSS.

Create a short implementation audit identifying:

1. Existing functionality that should be retained.
2. Missing assignment requirements.
3. Data-processing and financial-correctness problems.
4. UX and accessibility problems.
5. Visual-design problems.
6. Performance and maintainability problems.
7. The implementation order, prioritised by impact.

Then proceed to implementation. Do not stop after providing an audit or recommendations.

**Important:** Preserve the existing technology stack if it is appropriate. Do not unnecessarily rebuild the project, replace working functionality or add large dependencies just for convenience.

## 2. Product vision and target users

Build FileSure as a polished, professional company-filings intelligence application.

The user should be able to answer these questions without having to understand the raw filing JSON:

- What does this company do, based on the information available?
- How has its financial performance changed over time?
- When did important company events occur?
- Which years are missing financial information?
- Are there inconsistencies, duplicate filings or revised accounts?
- Which numbers are original reported figures and which are normalized calculations?
- Why has a particular issue been flagged?
- Which original filing supports a statement or figure?
- What can be concluded, and what cannot safely be concluded from the data?

### Product-design principle

Design for two levels of engagement:

**Level 1 — Understand quickly**

A business owner should understand the company's financial direction, major events, important observations and data limitations in about one minute.

**Level 2 — Investigate deeply**

A CA or lawyer should be able to inspect the underlying filing, reporting period, source value, normalized value, calculation, revision history and data-quality explanation without leaving the application.

Never force every user to read technical details before understanding the company.

Never hide important limitations just to make the dashboard look clean.

## 3. User experience and information architecture

Create a clear information hierarchy. Avoid presenting every piece of data at the same visual importance.

Use the following product structure as the starting point. Improve it when your UX analysis identifies a better solution.

### A. Company overview

This is the main landing experience.

It should contain:

- Company name.
- Clear indication that the company and its figures are fictional/sample data.
- Company identity and incorporation information.
- A short, evidence-backed company story.
- Financial coverage period.
- Number of filings processed.
- Number of data-quality observations.
- Important missing-data indicators.
- Key financial metrics.

The first screen must immediately explain what the user is looking at.

### B. Executive company story

Create a concise, readable narrative that answers:

- How the company started.
- How its reported revenue developed.
- When it reported profits or losses.
- What major events occurred.
- Where the data contains gaps or unusual movements.
- What the latest available financial information shows.

Use plain English instead of accounting or technical jargon wherever possible.

The narrative must be generated from the actual processed dataset, not hard-coded to the example company.

Every important statement must be traceable to its supporting data.

Avoid generic statements such as "the company has shown strong growth" unless the figures genuinely support that conclusion.

### C. Financial performance

Provide a dedicated financial analysis section.

Include:

- Revenue trend.
- Profit/loss trend.
- Profit margin where the necessary data exists.
- Financial-year comparison.
- Year-on-year growth only where consecutive financial years are available.
- Clearly marked missing periods.
- Important increases, decreases and unusual movements.

Revenue and profit must be understandable independently. Do not mix their scales in a misleading way.

Use suitable interactive charts, readable labels, accessible legends and meaningful tooltips.

Users should be able to select or inspect a financial year and understand:

- Reported revenue.
- Reported profit/loss.
- Original reporting unit.
- Normalized INR value.
- Financial year.
- Filing reference.
- Whether the figures are original or revised.

Provide a table or equivalent accessible alternative to charts.

Do not make a chart look more important than the reliability of the data it represents.

### D. Company timeline

Present significant events chronologically.

Include events such as:

- Incorporation.
- Director appointments and departures.
- Share allotments.
- Annual returns.
- Accounts filings.
- Loan registration and repayment.
- Revised accounts.

Make event categories visually distinguishable without using excessive colours.

Each event should be expandable to show its original filing ID, date, type and relevant details.

Clearly distinguish financial year from filing date and transaction/effective date.

### E. Data quality and observations

This is a core feature, not an optional technical appendix.

Build a dedicated section that presents:

- Missing financial years.
- Duplicate records.
- Revised accounts.
- Filing-date chronology inconsistencies.
- Unusual financial movements.
- Incomplete or unrecognized data.
- Conflicting records, when present.

For each observation, show:

1. What was detected.
2. Which filing or period is affected.
3. Why it matters.
4. How the application handled it.
5. Whether the issue changes the financial analysis.
6. What the user should avoid assuming.

Use understandable status labels such as:

- Information.
- Review recommended.
- Data unavailable.
- Unusual movement.
- Duplicate detected.
- Revised filing.

Do not classify an unusual value as an error unless the data proves it is incorrect.

### F. Filings and source details

Create a searchable, filterable filing register.

Users should be able to:

- Search by filing ID.
- Filter by filing type.
- Filter by financial year.
- Sort by filing date.
- Expand an individual filing.
- Inspect original source values.
- Understand how the filing was processed.

Preserve source IDs and original records. Never make normalized values appear to be the original reported values.

Provide a clear methodology section explaining normalization, duplicate handling, revisions and limitations.

## 4. Visual design direction

The existing interface must be redesigned with a consistent, professional visual language.

Use the visual quality expected from a modern financial analytics or business intelligence product.

### Design character

Aim for:

- Professional.
- Calm.
- Minimal.
- Trustworthy.
- Modern.
- Readable.
- Purposeful.
- Consistent.

Avoid:

- Generic AI-generated dashboard appearance.
- Excessive gradients.
- Too many cards.
- Unnecessary glassmorphism.
- Heavy shadows.
- Random colours.
- Oversized decorative headings.
- Unnecessary animations.
- Crowded layouts.
- Decorative charts that do not communicate useful information.

### Colour system

Use a restrained, comfortable palette.

Preferred direction:

- Deep navy or charcoal for primary text and important navigation.
- Soft neutral or warm off-white backgrounds.
- Subtle grey borders and secondary text.
- Muted teal or blue for primary information and positive-neutral visual elements.
- Amber for items requiring review or attention.
- Restrained red for negative financial results or serious warnings.
- Green only when a clearly positive status is justified.

Define semantic colour tokens instead of hard-coding unrelated colours throughout the application.

Ensure text, controls, chart labels and status indicators have sufficient contrast.

Never communicate status through colour alone. Add text labels, icons or other visual indicators.

### Typography

Choose one high-quality, comfortable UI typeface, such as Inter, or a comparable professional sans-serif.

Use a deliberate typography scale:

- Clear page titles.
- Readable section headings.
- Comfortable body text.
- Smaller but still legible supporting information.
- Tabular numerals for financial figures.

Avoid using too many font families or font weights.

Financial values must be easy to scan and compare.

### Layout and spacing

Use a consistent spacing system, alignment grid and component sizing.

Prioritise content hierarchy over decoration.

Avoid unnecessarily wide paragraphs and cramped tables.

Use appropriate whitespace to separate different types of information.

Keep important figures and explanations close together.

Use consistent border radii, borders, surfaces and elevation.

The complete experience should feel like one coherent product, not a collection of unrelated components.

## 5. Responsive and accessible interaction design

The product must work comfortably on desktop, laptop, tablet and mobile.

Test at minimum:

- 320px.
- 375px.
- 768px.
- 1024px.
- 1440px.

Do not simply shrink the desktop dashboard to fit mobile.

Reorganize the content for smaller screens.

On mobile:

- Prioritise the company story and key financial information.
- Convert complicated tables into manageable layouts or horizontally scrollable tables with clear cues.
- Ensure navigation remains understandable.
- Avoid clipped charts and buttons.
- Keep touch targets comfortably usable.
- Prevent horizontal page overflow.
- Keep important explanations accessible.

Follow WCAG 2.2 AA principles where applicable.

Implement:

- Semantic HTML.
- Correct heading hierarchy.
- Keyboard navigation.
- Visible focus indicators.
- Accessible labels.
- Meaningful button names.
- Sufficient colour contrast.
- Accessible chart summaries and data alternatives.
- Reduced-motion support.
- Appropriate error and status announcements.

Do not use clickable-looking elements that do nothing.

Every button, filter, tab, chart control, search field and expandable section must work.

## 6. Data processing and financial correctness

This is one of the most important areas of the assignment.

Build a reliable processing pipeline. Do not perform financial calculations directly inside presentation components.

Use this separation:

**Raw filings → Parsing → Validation → Normalization → Duplicate detection → Revision resolution → Financial-year grouping → Calculations → Data-quality detection → Narrative generation → UI**

Maintain separate representations for:

1. Original raw filing records.
2. Validated and normalized records.
3. Resolved records used for analysis.

Preserve the original record and filing ID throughout the pipeline.

### Rules that must always be followed

**Missing data is not zero.**

If a financial year has no accounts filing, display it as missing or unavailable. Never silently insert zero.

**Negative profit is valid.**

A loss must be displayed correctly, not treated as invalid data.

**Units must be normalized correctly.**

Support rupees, lakhs and crores. Convert amounts into a consistent internal INR unit for comparison while retaining the original value and original unit.

**Revisions must be transparent.**

When a filing explicitly indicates that it is revised, use the appropriate revised record for the primary analytical view, retain the earlier record and show the revision history.

**Duplicates must not inflate totals.**

Detect duplicate filing IDs and equivalent records. Distinguish exact or equivalent duplicates from conflicting records that happen to share an ID.

**Date fields must not be confused.**

Filing date, financial year and effective or transaction date are different concepts. Do not infer one from another.

**Growth calculations must be safe.**

Handle missing previous periods, zero denominators, negative values and non-consecutive years. Do not display mathematically misleading growth percentages.

**Unusual values are observations, not automatic errors.**

Flag unusual values, explain the comparison and avoid inventing their causes.

Use robust validation, predictable error handling and pure, testable processing functions. Use decimal-safe calculations or scaled integers where appropriate. Round figures for presentation, not during intermediate calculations.

## 7. Specific dataset cases that must be handled

Use these cases as mandatory regression tests. Do not hard-code the expected answers into the UI. Derive them from the raw dataset.

### A. Financial records

The expected normalized financial values are in INR lakh:

| Financial year | Revenue | Profit/loss |
|---|---:|---:|
| 2016–17 | 18.40 | -3.10 |
| 2017–18 | 96.40 | 4.10 |
| 2018–19 | 214.70 | 18.20 |
| 2019–20 | 198.30 | -22.60 |
| 2020–21 | Missing | Missing |
| 2021–22 | 412.90 | 29.80 |
| 2022–23 | 638.00 | 54.00 |
| 2023–24 | 8.91 | 0.77 |
| 2024–25 | 1124.60 | 102.30 |

These are regression expectations, not values to hard-code.

### B. Duplicate account filing

Filing ID `S1081` appears twice:

- One date is `29/10/2019`.
- Another date is `2019-10-29`.
- Both have equivalent financial information for FY 2018–19.

Handle this as an equivalent duplicate. Do not count the financial figures twice.

Preserve the source records and explain the duplicate handling.

### C. Missing financial year

There is no accounts filing for FY 2020–21.

Show this gap explicitly in the financial chart, table, narrative and relevant data-quality observations.

Do not interpolate the values. Do not display zero. Do not call the comparison between FY 2019–20 and FY 2021–22 year-on-year growth.

### D. Revised financial filing

For FY 2021–22:

- Original filing `S1166`: revenue 402.9 lakh, profit 31.5 lakh.
- Revised filing `S1171`: revenue 412.9 lakh, profit 29.8 lakh.
- `S1171` is explicitly marked Revised.

Use the revised figure as the primary reported figure while retaining and exposing the original value and revision history.

Explain why the reported figure differs.

### E. Unusual financial movement

For FY 2022–23, revenue is 6.38 crore, equivalent to 638 lakh.

For FY 2023–24, revenue is 8.91 lakh.

For FY 2024–25, revenue is 1124.6 lakh.

Detect and explain the unusually large movements.

Do not automatically assume the figures are incorrect. Do not invent business explanations such as expansion, acquisition, failure or recovery.

When showing the FY 2024–25 growth rate, clearly explain that the previous reported period has an unusually small base and that this affects the percentage.

### F. Chronology inconsistency

The loan-related records are:

- `S1190`: Loan repaid, filed 2019-06-30, amount ₹1.2 crore.
- `S1102`: Loan registered, filed 2020-01-20, amount ₹1.2 crore.

Flag that the recorded filing-date order places the repayment filing before the registration filing.

Do not claim this proves the actual transaction happened in that order. Explain that filing date does not necessarily establish the transaction or effective date.

### G. Other company events

Preserve and present:

- Incorporation on 2016-07-11.
- Initial directors Meera Joshi and Arvind Rao.
- Initial capital ₹1,00,000.
- Share allotment of 15,000 shares with ₹45,00,000 raised.
- Arvind Rao leaving and Farah Khan joining, both filed on 2020-12-02.
- Shareholder counts of 2 in FY 2016–17, 2 in FY 2017–18 and 5 in FY 2022–23.

Do not infer unreported ownership percentages, company valuation, causality between director changes, or missing shareholder counts.

## 8. Financial explanation and narrative quality

The application should explain facts rather than simply display numbers.

For example, a useful observation explains:

- What changed.
- Between which periods.
- The calculated amount or percentage, when appropriate.
- Whether the periods are consecutive.
- Whether the comparison is affected by missing data or unusual base values.

Do not claim that a company is financially healthy, insolvent, fraudulent, compliant or non-compliant based only on this limited dataset.

Use language such as:

- "The filing reports..."
- "The available accounts show..."
- "No accounts filing is available for..."
- "This movement is unusual relative to the previous reported period..."
- "The available information does not establish the reason..."

Clearly separate reported facts, calculated metrics and observations.

The narrative should be concise, neutral and useful to a professional reader.

## 9. Interaction and usability improvements

Build meaningful interactions that reduce the effort required to understand the company.

Include, where appropriate:

- Clickable financial-year selection.
- Chart tooltips with source details.
- Expandable timeline events.
- Searchable filing register.
- Filtering by year and filing type.
- Expandable data-quality explanations.
- Clear original-versus-normalized value presentation.
- Revision-history inspection.
- Navigation between summary and supporting evidence.
- Clear reset and empty states for filters.
- Helpful tooltips for accounting or technical terms.
- Links or controls that take users directly to the relevant detail section.

Provide visible navigation between Overview, Financials, Timeline, Data Quality and Filings, or an equally clear information architecture.

Avoid adding interactions purely for visual effect.

Every interaction should make a task faster, clearer or more transparent.

## 10. AI and design skill workflow

Use the available design and engineering skills from the development plan where they are applicable.

Inspect each skill's actual instructions before using it. Do not assume a skill installed successfully merely because an install command was run.

Prioritise:

1. **Impeccable** for design vocabulary, interface critique, usability review and final polish.
2. **UI/UX Pro Max** for design-system guidance, layout patterns, typography, colour and component decisions.
3. **Anthropic frontend-design** for high-quality frontend implementation.
4. **Anthropic webapp-testing** for browser-based validation.
5. **Taste** for considered visual direction and coherent art direction.
6. **Hallmark** for identifying generic or AI-looking visual design.
7. **Emilkowalski interaction skills** for purposeful interaction and motion refinement.

Use the remaining skills in the development plan only when they solve a real requirement.

Do not install or run everything blindly.

Avoid conflicting design instructions and unnecessary dependencies. Select a coherent primary design direction, then use critique and testing skills to improve it.

Create or update a `DESIGN.md` file describing:

- Product design intent.
- Target users.
- Visual direction.
- Colour tokens.
- Typography.
- Spacing and layout rules.
- Responsive behaviour.
- Chart conventions.
- Data-quality status treatments.
- Component behaviour.
- Accessibility rules.
- Motion principles.

Create or update `CLAUDE.md` with concise project-specific engineering instructions, including the requirement to read this prompt, the development plan and `DESIGN.md` before making major changes.

Maintain `docs/skill-usage.md` with the skills actually used, their contribution and any installation limitations.

## 11. Engineering architecture and code quality

Use a modular, maintainable architecture.

Keep data processing, business rules, financial calculations, visual components and application state separate.

Prefer:

- Typed data models.
- Runtime schema validation.
- Reusable components.
- Pure data-processing functions.
- Explicit error handling.
- Consistent naming.
- Reusable design tokens.
- Predictable state management.
- Small, focused components.
- Tests for financial and data-quality rules.

Do not place the entire application in a single large component.

Do not add a backend, database, login system, external AI API or unnecessary service when the assignment can be satisfied with a reliable frontend implementation and the supplied JSON.

Do not expose secrets or introduce unnecessary third-party data dependencies.

The application must be able to process the supplied dataset without manual editing of individual records.

## 12. Performance and reliability

Optimise for a fast, stable experience.

- Avoid unnecessary re-renders.
- Parse and process data in a predictable way.
- Avoid recalculating all financial metrics on every small UI interaction.
- Avoid unnecessary dependencies.
- Use efficient rendering and sensible component boundaries.
- Handle loading, processing, empty and error states.
- Do not use loading animations when the content is already available.
- Avoid unnecessary chart complexity.
- Ensure long filing lists remain usable.
- Do not introduce virtualization for a tiny dataset unless measurements justify it.

Test a substantially larger dataset as well as the supplied sample.

## 13. Mandatory testing

Do not declare the application complete because it looks correct in the browser.

Add or improve automated tests for:

**Data processing**

- Valid JSON.
- Empty filing array.
- Missing top-level properties.
- Malformed records.
- Missing financial values.
- Numeric values provided as strings, if supported.
- Unknown financial units.
- Rupees/lakhs/crores conversion.
- Negative profit.
- Duplicate equivalent filing.
- Duplicate conflicting filing.
- Revised accounts.
- Missing financial years.
- Invalid dates.
- Alternate date formats.
- Filing-date chronology inconsistencies.
- Zero or missing growth denominators.
- Very large values and decimals.
- Unknown filing types.

**User experience**

- Desktop layout.
- Mobile layout.
- No horizontal overflow.
- Search.
- Filters.
- Sorting.
- Navigation.
- Expandable content.
- Empty search results.
- Error messages.
- Keyboard operation.
- Chart alternative/table.
- Long company names and long filing descriptions.

**Financial regression tests**

Verify the normalized financial figures in Section 7, duplicate handling, revised accounts, missing FY 2020–21 and the chronology warning.

Use the project's existing test stack where possible. Add browser-based tests for the most important end-to-end journeys.

Run:

- Type checking.
- Linting.
- Unit tests.
- Production build.
- Browser tests.
- Responsive visual checks.

Fix the issues discovered. Do not hide failing tests or remove useful tests just to obtain a passing result.

## 14. Required user journeys

Validate these complete journeys:

**Journey 1 — Business owner**

A visitor opens FileSure, understands the company identity, reads the company story, sees its financial direction and understands the important observations without needing technical knowledge.

**Journey 2 — CA or financial professional**

The visitor compares financial years, inspects original and normalized numbers, checks the revised accounts and understands the missing year.

**Journey 3 — Legal or due-diligence reviewer**

The visitor examines the company timeline, inspects director changes and loan-related filings, identifies the chronology warning and opens the supporting filing records.

**Journey 4 — Data-quality reviewer**

The visitor opens the data-quality section, understands every flagged issue and sees precisely how it was handled.

**Journey 5 — Mobile visitor**

The visitor completes the main tasks on a mobile screen without broken navigation, unreadable charts, clipped controls or horizontal page overflow.

## 15. Final design and quality review

Before completing the task, review the actual running product as a senior product designer.

Ask:

- Can a first-time visitor understand what this product does?
- Can the user understand the company story in about one minute?
- Are the most important financial metrics immediately visible?
- Are missing and unusual values acknowledged?
- Can the user distinguish reported facts from calculated observations?
- Can a professional trace important numbers to original filings?
- Does the interface feel coherent, modern and trustworthy?
- Is the mobile experience genuinely usable?
- Are all controls functional?
- Is the visual hierarchy clear?
- Are there unnecessary cards, colours, animations or decorations?
- Does any statement imply something the data cannot establish?

Use the design skills to critique the implemented application, then fix the most important problems found.

Do not settle for a dashboard that merely looks modern. It must also be correct, explainable and useful.

## 16. Assignment completion requirements

The final deliverable must:

- Be publicly accessible without sign-in.
- Be deployed successfully.
- Have a public GitHub repository.
- Include a clear README with setup and run instructions.
- Include an explanation of the architecture and data-processing approach.
- Include the `DESIGN.md` and relevant project documentation.
- Preserve the original, unedited AI conversation exports as Markdown in `ai-chats/`, as required by the assignment.
- Be suitable for a video demonstration of approximately five minutes.
- Work with the supplied dataset and handle empty, malformed, incomplete and unusually large inputs gracefully.

Do not fabricate AI conversation exports. Preserve the actual conversation history according to the assignment instructions.

## 17. Execution protocol — follow this order

Work sequentially. Do not skip foundational work to jump directly into visual styling.

**Phase 1 — Audit:** Inspect the repository, existing product, requirements and source data. Establish a prioritised gap list.

**Phase 2 — Data foundation:** Correct parsing, validation, normalization, duplicate resolution, revisions, missing-data handling, calculations and anomaly detection. Add regression tests.

**Phase 3 — Product and UX design:** Establish the user journeys, navigation, information hierarchy and `DESIGN.md`.

**Phase 4 — Core implementation:** Build the company overview, executive story, financial analysis, timeline, data-quality explanations and filing register.

**Phase 5 — Visual implementation:** Apply the coherent design system, typography, spacing, colours, responsive layouts, charts and component styling.

**Phase 6 — Interaction implementation:** Make navigation, search, filters, chart interactions, expandable details, filing inspection and other relevant controls functional.

**Phase 7 — Verification:** Run automated tests, browser tests, responsive checks and design critique. Fix issues rather than simply reporting them.

**Phase 8 — Delivery:** Confirm production build, deployment, GitHub repository, README, required AI-chat exports and demo readiness.

At each phase:

1. State the objective briefly.
2. Inspect the relevant code.
3. Implement the changes.
4. Test the result.
5. Fix identified problems.
6. Continue to the next phase.

Do not stop after generating a plan. Do not leave critical requirements as TODOs. Do not replace real functionality with static mockups.

When a feature cannot be completed, explain precisely what is missing and why. Never claim that something works unless you have tested it.

## Final instruction

Make product decisions based on the needs of the actual users, not personal design preferences or fashionable UI trends.

Prioritise **trust, clarity, usability, financial correctness, accessibility and evidence** over visual decoration.

The finished FileSure application should feel like a thoughtfully designed professional product that a CA, lawyer or business owner could comfortably use—not a basic student dashboard or a generic AI-generated template.

Start with Phase 1, then carry the work through to a tested, functioning final product.
