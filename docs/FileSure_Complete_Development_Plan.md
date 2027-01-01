# FileSure — Complete Product Development Plan

**Purpose:** An execution-ready plan for building, improving, testing, and submitting the FileSure “A company’s story” take-home project.

**Primary product outcome:** Turn the supplied fictional company filings JSON into an accurate, explainable, chronological company story that a business owner can understand in about one minute, while giving CAs and lawyers enough detail to verify the underlying records.

**Assessment rubric:** AI steering 35 points · System architecture 20 points · Functionality 20 points · Presentation 15 points · Design 10 points.

**Assignment constraints:** Approximately three hours of core task effort; use AI tools; deploy a public page that does not require sign-in; publish all code in a public GitHub repository; include complete, unedited AI chat exports as Markdown files inside `ai-chats/`; submit a project demonstration video of about five minutes and no more than ten minutes. The assignment deadline stated in the brief is Saturday, 2 January at 11:59 p.m. India time.

---

## 0. How to use this plan

This document is both the product specification and the staged instruction set for an AI coding agent (Claude Code, Cursor, Copilot or equivalent).

### Mandatory working method

1. **Audit before editing.** If a repository already exists, inspect it before proposing changes. Preserve working code, the current framework and successful design decisions unless evidence shows a problem.
2. **Do not rebuild by default.** Prefer targeted improvements over a rewrite. Identify the highest-impact gaps first.
3. **Work in sequence.** Complete each phase's deliverables and verification gate before moving to the next phase.
4. **Inspect the real JSON.** Do not assume field names, nesting, units, date formats or revision semantics. Derive the actual schema from the supplied file.
5. **Preserve source evidence.** Never overwrite or silently discard original filing records during normalization, deduplication or revision resolution.
6. **Be conservative with financial claims.** Calculate only what the data supports. Never invent causes, financial health conclusions, legal compliance conclusions or missing values.
7. **Test the processing engine independently of the UI.** Core financial calculations and filing-resolution rules must be unit-testable without rendering React components.
8. **Protect the time budget.** Complete every P0 requirement before optional polish. Avoid adding infrastructure or features that do not advance the assignment.
9. **Report honestly.** At the end of each phase, state what changed, what was tested, what passed, what failed and what remains.
10. **Do not fabricate submission artefacts.** AI chat exports must be genuine, unedited exports of the actual conversations. The video must show the actual working project.

### Phase completion rule

A phase is complete only when:
- its stated deliverables exist;
- acceptance criteria are satisfied;
- relevant tests or manual checks pass;
- no new console errors or broken existing flows remain; and
- unresolved issues are recorded rather than hidden.

---

# 1. Product understanding

## 1.1 The user problem

Company information is distributed across filings and financial years. Raw filing lists and financial statements are difficult for a non-specialist to connect quickly. A reader must manually compare figures, identify changes, understand company events and decide whether unusual information needs further verification.

The product must reduce that effort by transforming the filing history into:

- a concise company overview;
- a year-by-year narrative;
- clear revenue and profit/loss trends;
- important corporate events;
- data-quality findings and unusual financial movements; and
- transparent explanations that link insights to the source filing records.

## 1.2 Product promise

> “Understand what happened to this company, how its reported financial performance changed, what deserves attention, and how the information was handled — without reading every filing individually.”

The application is an **evidence-backed company-history and financial-insight report**, not just a chart dashboard and not a replacement for professional accounting or legal advice.

## 1.3 Target users and their needs

| User | Primary questions | Product response |
|---|---|---|
| Business owner | Is the company growing? What changed? What should I look at? | Plain-language executive story, financial trends and highlighted events. |
| Chartered accountant | Which values were reported? Which filing was selected? Are calculations comparable? | Exact figures, units, financial-year labels, filing IDs, revisions and methodology. |
| Lawyer / company professional | What company events were filed? When were records filed? What information is missing or inconsistent? | Chronological corporate-event timeline, filing metadata and cautious data-quality notes. |

## 1.4 Explicitly in scope

- Load and parse the provided JSON dataset.
- Validate input structure and individual records.
- Normalize supported dates and financial units.
- Detect exact duplicates and conflicting records.
- Resolve explicitly revised financial statements using transparent rules.
- Preserve missing values and missing financial years.
- Calculate supported revenue, profit/loss, profit margin and period comparisons.
- Identify configurable, explainable unusual movements.
- Interpret available non-financial filings as timeline events.
- Produce evidence-backed executive and year-by-year narratives.
- Explain identified data problems and how they were handled.
- Present the information in a professional responsive web page.
- Handle empty, malformed, incomplete and unusually large inputs gracefully.
- Test, deploy publicly and prepare all required submission materials.

## 1.5 Explicitly out of scope unless the core requirements are complete

- Live MCA integration or scraping.
- User accounts, authentication or role management.
- A database or server-side API for this static single-company assignment.
- Multi-company search or company onboarding workflows.
- AI chatbot or runtime LLM dependency.
- Predictive financial forecasts or investment recommendations.
- Fraud detection, legal-compliance judgments or definitive financial-health ratings.
- Complex microservices, message queues or cloud infrastructure.
- Decorative animations that make the interface slower or harder to use.

**Scope rule:** Do not add a feature merely because it is technically interesting. Add it only when it improves understanding, accuracy, traceability, usability or a stated submission requirement.

---

# 2. Requirements and priorities

## 2.1 P0 — Non-negotiable requirements

These must be delivered before optional enhancements.

1. **Correct input handling:** Read the supplied JSON and distinguish file-level parsing failures from individual bad records.
2. **Schema and domain validation:** Validate types, required identifiers, dates, financial values, units and filing categories without assuming every optional field exists.
3. **Financial normalization:** Convert every supported financial amount to one internal base unit before comparison. Keep the original amount and unit for display and auditability.
4. **Duplicate handling:** Detect true duplicates without collapsing distinct events or silently discarding conflicting records.
5. **Revision handling:** Prefer an explicitly revised valid account filing for the primary financial view only when the source data supports that decision. Preserve and disclose the earlier version.
6. **Missing-data handling:** Never turn a missing value or missing financial year into zero.
7. **Financial correctness:** Correctly calculate revenue, profit/loss, margin and valid changes with zero, negative, null and non-comparable cases handled.
8. **Company timeline:** Present available incorporation, share, director, annual-return, loan and accounts events chronologically.
9. **Data-quality detection:** Find structural problems, record problems, chronology concerns and unusual financial movements.
10. **Explainability:** Every material insight or warning explains what happened, the evidence used, impact, handling and limitations.
11. **Company story:** Present a concise overall narrative plus relevant year-by-year developments.
12. **Responsive design:** The core experience works on phone, tablet and desktop.
13. **Robust states:** Empty, invalid, incomplete, loading and long-data states do not result in a blank or broken page.
14. **Public deployment:** The deployed link opens without signing in.
15. **Submission completeness:** Public source repository, full original AI Markdown exports and a project video are ready.

## 2.2 P1 — High-value professional quality

- Filing-source traceability for financial points and timeline events.
- A visible methodology/data-quality section.
- Expandable timeline and filing details.
- Tooltips that explain financial terms and comparison periods.
- Separate financial observations from data-quality issues and corporate events.
- Keyboard access, readable contrast, labels and non-colour-only status indicators.
- Good chart labels, clear units, accessible summaries and a table alternative.
- Performance-conscious rendering and no avoidable external dependencies.
- Automated tests for critical data transformations and calculations.

## 2.3 P2 — Optional polish after P0 and P1

- Print-friendly report or PDF export.
- Filters for event category or issue severity.
- Downloadable data-quality report.
- More advanced chart interactions.
- Subtle chart transitions.

---

# 3. Source-data audit: first engineering task

## 3.1 Inspect before coding

The AI agent must open and inspect the exact supplied `filings.json` file and document:

- top-level JSON shape;
- company metadata fields;
- filing-array location;
- all observed filing types;
- field names and optional fields by filing type;
- date formats and semantics;
- financial amount fields and their units;
- financial-year representation;
- revision indicators and any revision relationship fields;
- identifiers and possible duplicate keys;
- unknown or malformed records;
- fields that are absent from the dataset and therefore cannot be inferred.

Do not build types based only on the prose in this plan. The actual file is the source of truth for the schema.

## 3.2 Dataset audit findings to verify against the actual file

Earlier inspection of the supplied example indicated the following probes. The agent must verify all of them against the current raw file before treating them as facts:

- The sample company is identified as **Tarangini Packaging Private Limited** and is fictional sample data.
- The file contains approximately 19 filing records.
- A 2018–19 accounts filing was observed more than once, with different textual date formats but matching normalized filing information.
- FY 2021–22 has an original account filing and a filing marked revised.
- FY 2020–21 has no accounts filing in the provided records.
- Accounts use different units, including rupees, lakhs and crores.
- FY 2022–23 revenue was reported as ₹6.38 crore; FY 2023–24 revenue was reported as ₹8.91 lakh; FY 2024–25 revenue was reported as ₹1,124.6 lakh. Confirm the exact source records and unit fields.
- A loan repayment filing date appeared earlier than a loan registration filing date for the same lender/amount. This is a filing-date sequence concern, not proof of an invalid loan transaction.
- A director departure and director appointment were recorded on the same date.

Treat these as **audit probes**, not hard-coded truths. If the JSON differs, follow the source and update the tests and narrative.

## 3.3 Source data must remain recoverable

Maintain three concepts:

1. **Raw source record:** immutable copy of the original JSON object.
2. **Normalized record:** canonical date, supported normalized units, parsed values and normalized field names, with a link to the raw record.
3. **Resolved analytical record:** the record selected for a particular calculation or display, with a selection reason and links to all related source records.

Never mutate the original input object. Never delete duplicate/revised/conflicting records from the source history. A record may be excluded from a particular calculation, but the reason must be recorded.

---

# 4. Domain rules and financial correctness

This section is critical. Incorrect processing contaminates every chart and narrative built on top of it.

## 4.1 Preserve both source and normalized values

For every financial figure, preserve at least:

- raw amount;
- raw unit/currency label;
- normalized INR amount;
- normalized display unit or formatting metadata;
- financial metric name as stated by the source;
- source filing ID;
- financial year;
- validation status.

Use a single canonical internal unit, preferably INR, and format for display using Indian locale conventions. If the source amount is already in INR, do not accidentally multiply it again.

For monetary precision, avoid repeated floating-point conversions. Use a decimal arithmetic library if the calculation/precision warrants it, or retain a carefully defined integer-scaled representation. Round only for display; do not use rounded display values as inputs to later calculations.

## 4.2 Date semantics

Keep these separate:

- **Filing date:** when a record was filed.
- **Financial year:** the reporting period to which an account relates.
- **Event/effective date:** when a corporate event occurred, only if the source explicitly provides it.

Do not assume the filing date is the event date. Parse supported date formats strictly, normalize valid dates to ISO internally and preserve the original text. Invalid dates must be flagged and must not be silently guessed.

## 4.3 Duplicate policy

Use a layered duplicate strategy:

1. Exact duplicate raw payload: can be safely identified as a duplicate.
2. Same filing identifier and equivalent normalized payload: likely duplicate; retain one analytical representative and link the duplicate source record.
3. Same identifier but conflicting payload: do **not** auto-delete or choose silently; flag as a conflict and exclude from authoritative calculations unless a defensible rule is available.
4. Same date and same amount but different filing IDs: not automatically a duplicate. They may represent different legitimate forms or events.

The duplicate signature must use relevant canonical fields, not just the date or amount.

## 4.4 Revision policy

- Recognize revisions only from explicit source indicators or documented relationships.
- Use the latest valid explicitly revised filing for the primary financial view when the relationship is clear.
- Retain the original record and disclose that a revision was applied.
- If two records conflict but neither is explicitly a revision, report a conflict instead of guessing.
- Do not infer that the latest filing date always means the newest authoritative financial value.

## 4.5 Missing and invalid values

- `null`, absent, blank or invalid must not become zero.
- Actual numeric zero remains zero.
- Negative profit is valid and should be shown as a loss.
- Negative revenue is unusual and should be flagged; do not silently change its sign.
- Unknown unit means the figure is not comparable; do not infer a likely unit.
- Missing financial year means no valid year-level comparison can be made for that record.
- Unsupported account records must remain visible in filing history with a clear status.

## 4.6 Financial calculations

Calculate only where inputs are valid and comparable.

- Revenue change = current revenue − comparison-period revenue.
- Revenue growth (%) = `(current revenue - comparison revenue) / comparison revenue * 100`, only when comparison revenue is valid and non-zero.
- Profit change = current profit − comparison-period profit.
- Profit margin (%) = `profit / revenue * 100`, only when both are valid and revenue is greater than zero.

Important comparison rules:

- A year-on-year comparison is valid only when the financial years are consecutive and both values are valid and comparable.
- If comparing with the previous available filing across a missing financial year, label it explicitly as “change versus previous available reported year”, show the year gap and do not call it YoY.
- Never calculate a percentage from zero or missing denominator.
- Never compare values with different or unknown units before normalization.
- Never compare a source metric with a different metric simply because both are monetary.
- Distinguish “profit”, “net profit”, “PAT” or other source labels; do not rename a metric to a more specific accounting concept without source support.
- Negative profit is allowed. A negative margin can be reported where revenue is positive, but it must be explained as a loss relative to revenue.

## 4.7 Anomaly policy

Use deterministic, configurable rules. Do not claim machine-learning anomaly detection unless a genuine model is built and validated (not needed here).

Possible checks:

- unusually large period-over-period percentage change;
- unusually large absolute value change;
- revenue falling sharply while profit rises, or vice versa;
- negative revenue;
- profit margin outside a configurable review range;
- missing reporting period;
- duplicate/conflicting financial filings;
- unexpected or unsupported unit;
- suspicious filing-date sequence.

Each rule must define:

- condition and threshold;
- whether it is a warning or a validation error;
- affected source records;
- impact on calculations;
- recommended handling;
- limitation / why it is not proof of wrongdoing.

Thresholds must be configurable and documented. A movement should be called **unusual**, **notable** or **requires review** — not fraudulent, incorrect or suspicious in a legal sense without evidence.

## 4.8 Non-financial event semantics

Translate filings into simple events while preserving source facts:

- incorporation;
- director joined / left;
- share allotment / capital change;
- annual return / shareholder count;
- loan registered / repaid;
- accounts filing / revision.

Do not infer causal relationships. Do not interpolate shareholder counts between annual returns. Do not infer loan balance from a registration and repayment pair unless the source records support the accounting and transaction dates needed.

---

# 5. Recommended architecture

## 5.1 Architecture choice

Use a **frontend-first, modular TypeScript application** with a deterministic processing pipeline. For this single-dataset assignment, a backend, database, authentication system and live MCA integration add cost without solving a stated requirement.

Recommended baseline if starting fresh:

- React + TypeScript;
- Vite;
- Tailwind CSS;
- accessible UI primitives such as shadcn/ui where useful;
- Zod for runtime schema validation;
- Recharts for the small set of required charts;
- Vitest for unit tests;
- React Testing Library for component/integration tests;
- Playwright for end-to-end smoke tests if time and setup permit;
- Vercel, Netlify or GitHub Pages for public hosting.

**Existing-repository rule:** If the current project already uses a working stack, retain it unless it materially blocks reliability, performance, accessibility or maintainability. Do not migrate frameworks just to match this recommendation.

## 5.2 Logical modules

```text
src/
  app/                  # page composition and app-level state
  components/
    layout/             # header, navigation, responsive containers
    overview/           # company header, executive story, key metrics
    financials/         # charts, comparison labels, financial table
    timeline/           # chronological company events
    insights/           # financial observations and data-quality issues
    filings/            # filing history and source details
    shared/             # reusable badges, empty states, tooltips
  domain/
    types/              # domain types and discriminated unions
    schemas/            # runtime schemas
    normalization/      # date and financial unit normalization
    resolution/         # duplicate and revision handling
    quality/             # validation and anomaly rules
    analytics/           # calculations and comparisons
    storytelling/        # deterministic narrative builders
  data/
    loadFilings.ts       # input loading and error boundary
  utils/                 # formatting and small pure utilities
  tests/                 # unit, integration and regression tests
```

This structure is illustrative. Adapt it to the repository rather than creating unnecessary folders or files.

## 5.3 Data pipeline

```text
Raw JSON
  -> parse safely
  -> validate top-level structure
  -> validate records individually
  -> preserve raw records and validation issues
  -> normalize dates, units and field representations
  -> detect exact duplicates and conflicting records
  -> resolve explicitly revised filings
  -> group financial data by financial year
  -> calculate supported metrics and comparisons
  -> run data-quality and anomaly rules
  -> normalize all filing types into timeline events
  -> generate evidence-backed summaries and observations
  -> render responsive user interface
```

## 5.4 Core data contracts

Define types from the real JSON schema. The following shapes are conceptual contracts, not a substitute for inspecting the source:

```ts
 type ValidationStatus = "valid" | "warning" | "invalid";
 type IssueSeverity = "info" | "warning" | "critical";
 type IssueStatus = "informational" | "resolved" | "review_required";

 interface SourceReference {
   filingId: string;
   filingType?: string;
   filedAtRaw?: string;
 }

 interface NormalizedMoney {
   rawAmount: string | number;
   rawUnit: string;
   amountInINR: string; // or a precise decimal representation
   metric: string;
   source: SourceReference;
 }

 interface DataIssue {
   id: string;
   category: "structure" | "record" | "financial" | "chronology";
   severity: IssueSeverity;
   title: string;
   description: string;
   affectedFilingIds: string[];
   impact: string;
   resolution: string;
   status: IssueStatus;
   ruleId: string;
 }

 interface FinancialPeriod {
   financialYear: string;
   revenue: NormalizedMoney | null;
   profit: NormalizedMoney | null;
   sourceFilingIds: string[];
   selectedFilingId?: string;
   revisionApplied: boolean;
   dataQualityIssueIds: string[];
 }

 interface StoryInsight {
   id: string;
   category: "financial_observation" | "company_event" | "data_quality";
   title: string;
   narrative: string;
   sourceFilingIds: string[];
   financialYears?: string[];
   limitation?: string;
   severity?: IssueSeverity;
 }
```

Requirements for all contracts:

- Keep nullability explicit.
- Retain source filing IDs.
- Avoid `any` for core domain data.
- Use discriminated unions for filing types where practical.
- Do not duplicate calculated values in multiple components.
- Keep the original source payload accessible for verification.

---

# 6. User experience and information architecture

## 6.1 Recommended single-page structure

The page should read like a polished company intelligence report, not a generic admin panel.

1. **Company identity/header** — company name, sample-data disclosure, incorporation date and filing coverage.
2. **Executive story** — a short plain-language summary of the company's journey and key development.
3. **Key reported metrics** — latest available revenue and profit/loss, associated financial year, and comparison context.
4. **Financial performance** — separate revenue and profit visualizations, with a clear financial-year axis and visible missing-year gaps.
5. **Company timeline** — incorporation, capital/share events, director changes, returns, loans and accounts filing events.
6. **Important observations** — financial changes, data-quality issues and chronology warnings, clearly separated by category.
7. **Filing history / source details** — identifiers, filing types, filing dates, financial years, revision/duplicate status and expandable source details.
8. **Methodology and limitations** — unit conversion, record resolution, missing data, comparison rules and caveats.

## 6.2 First-screen success test

Without scrolling, a first-time user should be able to answer:

- Which company is this?
- What period does the dataset cover?
- What is the broad company story?
- What are the latest available reported financial figures?
- Is there an important issue that requires attention?

Do not overload the first screen with every metric, filing or warning.

## 6.3 Visual hierarchy

- Use restrained, professional colors and a neutral background.
- Use typography with clear hierarchy and readable line lengths.
- Use consistent spacing, card padding and section rhythm.
- Use positive/negative colors carefully, with text labels and icons as well.
- Use one clear primary navigation pattern (anchors or tabs) rather than competing navigation systems.
- Keep chart units and period labels visible.
- Avoid decorative imagery that competes with financial information.
- Avoid excessive gradients, shadows, animations and oversized hero sections.
- Use familiar financial-report patterns, but do not imitate another product's branding.

## 6.4 Timeline design

- Sort by normalized filing date where the date is valid.
- Show financial year separately from filing date.
- Group events by year where this improves scanning.
- Show multiple same-day events separately.
- Make event type clear with a label/icon and readable description.
- Let the user expand a record to see the filing ID and relevant details.
- Put invalid-date records in a separate “Date unavailable / could not place” area rather than inventing an order.

## 6.5 Insights design

Separate at least these categories:

- **Financial observation:** a notable reported financial movement.
- **Company event:** a filing that records a corporate event.
- **Data-quality issue:** a duplicate, missing value, revision, invalid field or inconsistency.

Each card or row should answer:

1. What happened?
2. Which period or filing is involved?
3. Why is it highlighted?
4. How was it handled?
5. What should the reader not infer?

## 6.6 Chart requirements

- Revenue and profit/loss should be separately interpretable.
- Show currency and scale in axis labels or chart titles.
- Show negative profit values below zero.
- Represent missing values as gaps, not zero-height points.
- Do not connect across missing periods unless the visual explicitly indicates a gap.
- Do not truncate axes in a way that exaggerates changes.
- Add accessible chart title/description and an adjacent table or data summary.
- Use tooltips for exact values and source period.
- Use `ResizeObserver`-based responsive chart containers or the chart library's responsive wrapper.
- Test on narrow mobile widths; avoid legends and tooltips that overflow.

## 6.7 Responsive acceptance targets

Test at minimum:

- 320 px and 375 px phone widths;
- 768 px tablet width;
- 1024 px small laptop width;
- 1440 px desktop width.

On mobile:

- stack metric cards;
- convert wide tables into responsive cards or controlled horizontal regions only when necessary;
- keep navigation usable;
- make chart labels readable;
- avoid page-level horizontal overflow;
- keep warnings and timeline details accessible;
- use touch targets with comfortable spacing.

---

# 7. Performance, reliability and quality requirements

## 7.1 Performance strategy

The supplied dataset is small, so prioritize simple, predictable performance rather than premature optimization.

- Load the static JSON locally from the project; avoid unnecessary external data calls.
- Parse and process the source once at the data boundary.
- Keep pure processing functions separate from React components.
- Avoid recalculating the complete pipeline on every render.
- Use memoization only where profiling or repeated expensive work justifies it.
- Avoid unnecessary dependencies and oversized component libraries.
- Lazy-load only genuinely non-critical or heavy sections; do not add complexity for a tiny dataset.
- Do not virtualize a 19-record list. For long-input support, use pagination, collapsible groups or virtualization only when measured necessary.
- Avoid rendering one expensive chart per filing or event.
- Use optimized production builds and remove debug logging.
- Ensure the page works when external font or icon services fail; prefer bundled/system fallbacks.

## 7.2 Suggested performance verification

- Run the production build and inspect bundle warnings.
- Use Lighthouse or browser performance tooling on the deployed page.
- Check Core Web Vitals where available: LCP, INP and CLS.
- Verify no layout shift when charts and fonts load.
- Verify the app remains responsive when the dataset is enlarged for stress testing.
- Inspect browser console and network requests for errors or unnecessary calls.

Do not promise a Lighthouse score in advance. Measure the deployed build and fix the largest real issues first.

## 7.3 Accessibility requirements

Target WCAG 2.2 AA practices where feasible:

- Semantic headings and landmarks.
- Keyboard-accessible controls and visible focus.
- Text labels for icon-only controls.
- Meaningful accessible names for buttons and navigation.
- Sufficient text/background contrast.
- Do not use color alone to indicate profit/loss or warning severity.
- Reduced-motion support for non-essential animation.
- Charts with text summaries and accessible data tables.
- Form controls and errors with programmatic labels.

## 7.4 Security and robustness

Even for a static project:

- Treat the JSON as untrusted input.
- Never render raw strings as HTML.
- Do not use `dangerouslySetInnerHTML` for filing text.
- Validate external URLs before rendering links; do not invent document links.
- Avoid storing secrets or API keys in the repository.
- Do not send company records to third-party APIs without a requirement and explicit justification.
- Catch parsing errors at the data boundary and show a useful state.
- Avoid global mutable state for processed financial data.

---

# 8. Product-level engineering skills and practices the AI must apply

The AI agent should act as a small cross-functional product team. It must apply the following practices, not just generate code.

| Skill / role | Required behaviour | Evidence in the project |
|---|---|---|
| Product analysis | Convert the brief into user needs, scope, priorities and acceptance criteria. | Product requirements and tested flows. |
| Domain/data engineering | Inspect source schema, model records, preserve provenance and handle revisions/duplicates. | Typed models, normalization rules and regression tests. |
| Financial reasoning | Validate units, denominators, periods, negative values and comparison semantics. | Correct calculations with edge-case tests. |
| UX design | Build a readable report for business owners and professionals. | Clear hierarchy, useful first screen and responsive layouts. |
| Visual design | Apply typography, spacing, visual consistency and restrained status colors. | Polished desktop and mobile presentation. |
| Frontend architecture | Separate domain logic, data state and presentation components. | Small reusable components and testable pure functions. |
| Performance engineering | Avoid unnecessary work, dependencies, requests and layout shifts. | Production build and measured performance checks. |
| Accessibility engineering | Ensure controls and information are perceivable and operable. | Keyboard, focus, contrast and chart alternatives. |
| QA engineering | Design positive, negative, boundary, regression and responsive tests. | Automated test suite and test report. |
| AI steering | Prompt in small verifiable phases, inspect output and correct mistakes. | Original chat exports and clear development history. |
| Release engineering | Build, deploy, smoke-test and verify public accessibility. | Public link and reproducible README instructions. |

**AI coding rule:** Before making a large change, explain the intended approach and list affected files. Prefer small diffs. Do not replace entire files or rewrite the application without a demonstrated reason.

---

# 9. Sequential development phases for the AI coding agent

The agent must execute these phases in order. The core task is time-boxed; if time is tight, reduce optional polish, not data correctness or required deliverables.

## Phase 0 — Repository and environment audit

**Goal:** Understand what already exists before changing anything.

### Agent tasks

1. Inspect the repository tree, package scripts, framework, dependencies and current entry points.
2. Read the current README and inspect the app's main user flow.
3. Run the app and the existing test suite if available.
4. Run the production build.
5. Inspect the deployed/live version if its URL is available.
6. Inspect all existing data-loading, transformation, chart, timeline and responsive code.
7. Identify existing strengths, bugs, duplicated logic and unfinished features.
8. Create a gap matrix against P0/P1 requirements.
9. Recommend the smallest safe sequence of changes.

### Deliverables

- Repository audit summary.
- Existing architecture diagram or concise module map.
- Requirement-to-current-implementation gap matrix.
- Prioritized change list with risk level.

### Acceptance gate

No implementation changes until the agent can explain the existing app, the highest-impact gaps and why each proposed change is necessary.

## Phase 1 — Source-data and domain audit

**Goal:** Establish a verified understanding of the supplied JSON.

### Agent tasks

1. Open the exact `filings.json` file used by the app.
2. Print/inspect the top-level schema and summarize every filing type.
3. Identify fields, optional values, units, date formats, filing identifiers, financial-year semantics and revision markers.
4. Generate a data-quality inventory: duplicates, conflicts, missing values, unsupported units, invalid dates and unusual sequences.
5. Verify the known audit probes in Section 3.2.
6. Produce a short data dictionary and source-to-domain mapping.
7. Do not modify source data.

### Deliverables

- Data dictionary.
- Filing-type inventory.
- Data-quality audit report.
- Confirmed list of special-case records with filing IDs.

### Acceptance gate

Every data transformation planned for later phases must map to a real source field or an explicitly documented rule. Unknowns must be recorded, not guessed.

## Phase 2 — Domain types, schema validation and ingestion

**Goal:** Build a safe boundary between raw JSON and application logic.

### Agent tasks

1. Define TypeScript domain types from the actual schema.
2. Define runtime schemas (e.g. Zod if compatible with the current stack).
3. Separate top-level JSON parse errors from record-level validation problems.
4. Validate records individually so one malformed filing does not necessarily destroy all valid records.
5. Preserve unknown filing types and raw payloads.
6. Define explicit validation states and user-facing error messages.
7. Add loading, empty and fatal input-error states.

### Deliverables

- Domain types.
- Runtime schemas.
- Safe ingestion function.
- Validation issue model.
- Unit tests for valid, empty, malformed and partially invalid input.

### Acceptance gate

The app can load the valid sample dataset, report malformed input cleanly and retain valid records when an individual record is invalid, where safe to do so.

## Phase 3 — Normalization and filing resolution

**Goal:** Make all comparable records consistent without losing the source.

### Agent tasks

1. Normalize supported date formats while preserving original date strings.
2. Keep filing date, financial year and actual event/effective date distinct.
3. Normalize supported rupees/lakhs/crores into one internal unit.
4. Preserve raw amount, raw unit and normalized amount.
5. Detect exact duplicates using canonical signatures.
6. Detect same-ID conflicts and retain them for review.
7. Apply explicit revision-selection rules.
8. Build grouped financial-period records with source filing references.
9. Organize non-financial filings into typed timeline events.

### Deliverables

- Date normalizer.
- Financial unit normalizer.
- Duplicate resolver.
- Revision resolver.
- Period grouping utility.
- Timeline event normalizer.
- Tests for every special case in the sample dataset.

### Acceptance gate

- Duplicate records do not double-count.
- Revised records are selected only under a defensible rule.
- Original filings remain traceable.
- Values with unsupported units are not compared.
- Missing values remain missing.
- Dates and financial years are not conflated.

## Phase 4 — Financial analytics engine

**Goal:** Produce accurate and auditable financial metrics.

### Agent tasks

1. Calculate revenue and profit/loss by financial year from resolved valid records.
2. Calculate profit margin only when revenue is valid and positive.
3. Calculate absolute changes and percentage changes with denominator guards.
4. Distinguish consecutive-year YoY comparisons from previous-available-period comparisons.
5. Preserve missing-year gaps.
6. Represent negative profit as a loss.
7. Add calculation metadata: comparison years, formula, source IDs and unavailable reason.
8. Verify key totals and percentages independently with hand calculations or a small script.

### Deliverables

- Pure financial calculation functions.
- Financial-period view model.
- Comparison metadata.
- Unit tests for normal, zero, negative, null, missing-year and extreme cases.

### Acceptance gate

Every displayed financial metric can be traced to source IDs and reproduced from documented formulas. No invalid percentage or misleading YoY label is produced.

## Phase 5 — Data-quality and anomaly engine

**Goal:** Identify issues and explain their impact and resolution.

### Agent tasks

1. Implement structural, record, financial and chronology rule groups.
2. Make anomaly thresholds configurable and documented.
3. Assign severity based on defined rules, not arbitrary color choices.
4. Separate data errors from unusual but potentially valid business movements.
5. Generate a structured issue record with affected filing IDs, impact, resolution and limitations.
6. Avoid legal/fraud language and unsupported causes.
7. Test each rule using a positive and negative fixture.

### Deliverables

- Issue type/schema.
- Rule registry or clearly separated rule functions.
- Data-quality report model.
- Test coverage for known dataset issues and false-positive controls.

### Acceptance gate

Every warning explains why it exists. No issue silently modifies source data. A large financial change is described as unusual/requires review, not proof of an error.

## Phase 6 — Company story and narrative generation

**Goal:** Turn verified facts into understandable business language.

### Agent tasks

1. Generate a concise executive narrative from validated company metadata, financial trends and significant events.
2. Generate year-by-year summaries where data exists.
3. Generate separate financial observations, company events and data-quality explanations.
4. Include the relevant source filing IDs and financial years in each narrative item.
5. Use deterministic templates/rules for predictable, auditable language.
6. Make unsupported causation impossible: do not say why revenue rose/fell unless the filings explicitly support it.
7. Avoid exaggerated claims such as “financially healthy”, “crisis”, “fraud” or “compliant” without sufficient evidence.
8. Include limitations where information is unavailable.

### Deliverables

- Executive summary builder.
- Year narrative builder.
- Insight/narrative model.
- Tests for truthful phrasing and source references.

### Acceptance gate

A user can understand the broad company journey in approximately one minute. Every factual claim is supported by data and linked to source filing IDs. The story does not contradict the charts or filing table.

## Phase 7 — UX architecture and visual design

**Goal:** Create a professional, clear and responsive company report.

### Agent tasks

1. Map the user journey and define the content hierarchy.
2. Implement the company header and sample-data disclosure.
3. Implement the executive story and latest reported metric cards.
4. Implement revenue and profit/loss charts with gaps, negative values, exact units and tooltips.
5. Implement the chronological timeline with expandable source details.
6. Implement categorized financial observations and data-quality issues.
7. Implement the filing history and methodology section.
8. Add navigation that helps the user move through the report without overwhelming the first screen.
9. Apply responsive layouts and accessible interaction states.
10. Use a consistent design system for spacing, typography, radius, colors, badges and buttons.

### Deliverables

- Complete primary report page.
- Reusable UI components.
- Responsive mobile and desktop layouts.
- Loading, empty, warning and error states.
- Accessible chart summaries and data tables.

### Acceptance gate

A first-time user can identify the company, period, overall story, latest available financial metrics and important warning without instructions. The page has no horizontal overflow at target mobile widths.

## Phase 8 — Integration and end-to-end testing

**Goal:** Prove that the complete application works as one system.

### Agent tasks

1. Test the real supplied JSON from load to rendered UI.
2. Confirm chart figures match the processed financial-period data.
3. Confirm timeline events match source records and are correctly ordered.
4. Confirm every insight references its evidence.
5. Test empty JSON, invalid JSON, partial records and no-account-filings cases.
6. Test an enlarged synthetic dataset for long-history behaviour.
7. Test 320, 375, 768, 1024 and 1440 pixel layouts.
8. Test keyboard navigation, visible focus and status labels.
9. Inspect browser console, network requests and build output.
10. Run automated tests and fix all P0 failures.

### Deliverables

- Unit test report.
- Component/integration test report.
- End-to-end smoke test result where feasible.
- Responsive QA checklist.
- Known limitations list.

### Acceptance gate

No P0 requirement is knowingly broken. No financial mismatch, duplicate double-counting, missing-as-zero conversion, unsupported causal claim or blocking mobile defect remains.

## Phase 9 — Performance, accessibility and final polish

**Goal:** Improve measured quality without compromising functionality.

### Agent tasks

1. Run a production build.
2. Measure initial load and investigate large bundles or unnecessary dependencies.
3. Inspect LCP, INP and CLS where measurement is available.
4. Remove unnecessary re-renders and repeated data processing.
5. Check chart resizing and layout stability.
6. Check contrast, focus, keyboard access, semantic structure and chart alternatives.
7. Check reduced-motion behaviour.
8. Refine typography, spacing, alignment, empty states and mobile details.
9. Re-test all core calculations after refactoring.

### Deliverables

- Production build.
- Performance/accessibility review notes.
- Final responsive QA result.

### Acceptance gate

The page is visibly polished, stable and usable. No optimization removes source traceability or changes financial results.

## Phase 10 — Deployment and submission preparation

**Goal:** Deliver a complete, reviewable submission.

### Agent tasks

1. Run lint, type-check, tests and production build.
2. Confirm no secret files or local-only paths are committed.
3. Confirm the public GitHub repository contains all application code and setup instructions.
4. Deploy using a free host such as Vercel, Netlify or GitHub Pages.
5. Open the deployed link in a private/incognito browser to confirm public access without sign-in.
6. Test desktop and mobile on the deployed build, not just localhost.
7. Confirm static JSON paths work under the deployed base path.
8. Create/update the README with product overview, architecture, setup, testing, data-handling rules and live URL.
9. Export every relevant AI conversation in full and unedited Markdown into `ai-chats/`.
10. Open each Markdown export and confirm it includes the user's prompts and AI responses in full.
11. Record a five-minute demonstration video (maximum ten minutes).
12. Verify the live link, public repository, AI chat exports and video are all ready before submission.

### Acceptance gate

The deployed page opens for anyone without login; repository is public; genuine AI chat Markdown exports are readable; the video clearly demonstrates the actual product.

---

# 10. Testing strategy and required test matrix

## 10.1 Testing layers

1. **Unit tests:** pure normalization, resolution, calculation and rule functions.
2. **Component tests:** charts, timeline, issue cards, tables and empty/error states.
3. **Integration tests:** actual JSON flows through processing into rendered output.
4. **End-to-end tests:** public page opens and key user flows work in a browser.
5. **Manual QA:** responsive layout, keyboard navigation, visual quality and narrative accuracy.
6. **Regression tests:** special cases in the supplied dataset remain correct after every change.

## 10.2 Required data test matrix

| Area | Test input | Expected behaviour |
|---|---|---|
| JSON | Empty file | Helpful empty/error state; no crash. |
| JSON | Invalid syntax | Clear parse error; no blank screen. |
| Structure | Missing top-level filings field | Explain unsupported structure. |
| Structure | One malformed record among valid records | Report record issue and safely retain valid records where possible. |
| Type | Revenue supplied as string | Parse only if an explicit, safe numeric format is supported; otherwise flag. |
| Unit | INR / lakh / crore | Normalize to the same base unit correctly. |
| Unit | Unknown or absent | Exclude from comparisons and show warning. |
| Money | Very large number | No overflow or unreadable display. |
| Money | Decimal amount | Preserve adequate calculation precision. |
| Money | Negative revenue | Preserve raw value and flag. |
| Profit | Negative profit | Display loss correctly. |
| Missing | Null revenue | Display unavailable, not zero. |
| Zero | Actual revenue is zero | Display zero; block percentage division by zero. |
| Duplicate | Same normalized record repeated | Do not double-count; disclose duplicate. |
| Conflict | Same ID, conflicting fields | Preserve and flag; do not silently select. |
| Revision | Explicit revised filing | Apply documented revision rule and show history. |
| Period | Missing financial year | Show a visible gap. |
| Comparison | Non-consecutive years | Do not label as YoY. |
| Comparison | Previous revenue is zero | Growth percentage unavailable with reason. |
| Date | Supported alternate formats | Normalize correctly. |
| Date | Invalid date | Flag; do not invent chronology. |
| Timeline | Two events on same date | Show both. |
| Filing type | Unknown type | Preserve as unclassified filing. |
| Story | Unusual movement | Describe change and limitation; do not invent cause. |
| UI | Long company name | Layout remains stable. |
| UI | Many filings/issues | Remains navigable and readable. |
| UI | No accounts filings | Show financial empty state, not fake chart data. |
| Mobile | 320 px viewport | No page-level horizontal overflow. |
| Accessibility | Keyboard-only use | All important controls are reachable and usable. |

## 10.3 Regression tests for the supplied example

After checking the exact JSON, create named regression tests for its verified special cases, including:

- duplicate accounts record with date-format variation;
- original and revised FY 2021–22 filings;
- no FY 2020–21 accounts record;
- financial data in different units;
- sharp FY 2023–24 reported revenue movement;
- later FY 2024–25 movement;
- loan filing-date ordering concern;
- same-day director departure and appointment.

Store fixtures in tests. Do not hard-code these special cases into production logic using filing IDs unless the rule genuinely depends on that identifier. Production rules should generalize to the class of issue.

---

# 11. AI steering protocol and reusable prompts

Use the prompts below one at a time. Do not send the entire plan as permission to rewrite the repository in one operation.

## Master instruction for the AI coding agent

```text
You are acting as a senior product engineer, data engineer, frontend architect,
UX designer and QA engineer for the FileSure “A company’s story” assignment.

Your goal is to build or improve a production-quality, responsive web report that
turns the supplied fictional company filings JSON into an accurate, evidence-backed
company story understandable in about one minute.

The assignment is assessed on AI steering (35), architecture (20), functionality
(20), presentation (15) and design (10). It requires a public no-login live page,
a public code repository, full unedited AI chat exports as Markdown in ai-chats/,
and a demonstration video of about five minutes (maximum ten).

NON-NEGOTIABLE RULES
- Audit the existing repository before changing it. Do not rebuild by default.
- Inspect the exact source JSON. Do not assume field names, units, dates or semantics.
- Preserve raw source records and filing identifiers.
- Separate parsing, validation, normalization, resolution, analytics, issue detection,
  storytelling and UI presentation.
- Normalize supported money units before comparison.
- Do not turn missing values into zero.
- Do not double-count duplicates.
- Resolve only explicitly supported revisions; preserve revision history.
- Do not call non-consecutive comparisons year-on-year.
- Do not invent causes for financial movements or make fraud, compliance or financial-health
  conclusions unsupported by the records.
- Every important metric and insight must be traceable to source filing IDs.
- Handle empty, invalid, partial, unknown and long data safely.
- Design mobile-first and verify desktop as well.
- Prioritize P0 requirements before optional polish.
- Avoid unnecessary backend, database, authentication, runtime LLM or infrastructure.
- Use small, reviewable changes. Do not overwrite large files without justification.
- Run relevant tests after each phase and report actual results.

WORKFLOW
1. Inspect the repository and report the current architecture and gaps.
2. Inspect and document the source JSON schema and data-quality findings.
3. Propose the minimum safe implementation plan.
4. Wait for the phase instruction and implement only that phase.
5. For every phase, state files changed, design decisions, tests run, results and risks.
6. Do not claim a test passed unless it was actually run.
7. Do not claim deployment or submission success until verified.

Use the existing stack when it is sound. If suggesting a technology change, justify
its value against the assignment's time and complexity constraints.
```

## Prompt 1 — Audit the existing project

```text
Perform Phase 0 only. Do not edit files yet.
Inspect the full repository, package scripts, dependencies, current UI, data flow,
existing tests and deployment configuration. Run the app, tests and production build
where possible. Map the implementation against the P0 and P1 requirements in the
FileSure development plan. Identify what already works, what is incorrect, what is
missing and what is unnecessarily complex. Return a prioritized gap analysis and the
smallest safe sequence of changes. Do not recommend a rewrite unless you can prove
that the current architecture blocks the requirements.
```

## Prompt 2 — Audit the real JSON

```text
Perform Phase 1 only. Inspect the exact filings.json used by the application.
Document its top-level shape, all filing categories, fields, optional properties,
financial units, date formats, financial-year representations, source identifiers,
revision markers, duplicates, conflicts, missing periods and unusual sequences.
Verify every dataset-specific audit probe in the plan against the actual file.
Produce a data dictionary and an evidence-based data-quality report with filing IDs.
Do not modify the JSON and do not write production code in this phase.
```

## Prompt 3 — Implement the safe data boundary

```text
Perform Phases 2 and 3 in small commits/diffs, using the verified schema.
Implement typed domain models, runtime validation, safe ingestion, date normalization,
financial unit normalization, duplicate handling, revision handling and typed timeline
normalization. Preserve raw source records and source IDs. Separate exact duplicates
from conflicting records. Do not silently select conflicting filings. Add unit tests
for normal and malformed inputs. Before finishing, show the normalized output for the
real sample dataset and explain every record-selection decision.
```

## Prompt 4 — Implement financial analytics

```text
Perform Phase 4 only. Build pure, independently testable financial calculation
functions using normalized and resolved records. Implement revenue, profit/loss,
profit margin, absolute changes and percentage changes with null, zero, negative,
unknown-unit and missing-year safeguards. Distinguish consecutive-year YoY from
previous-available-period comparisons. Attach formula, comparison periods and source
filing IDs to results. Add unit and regression tests. Independently verify key results
against the source JSON. Do not build UI in this phase.
```

## Prompt 5 — Implement data-quality and anomaly rules

```text
Perform Phase 5 only. Implement deterministic, configurable rules for structural,
record, financial and chronology issues. Distinguish invalid data from unusual but
potentially valid business movements. Each issue must include category, severity,
rule ID, evidence filing IDs, impact, resolution and limitations. Avoid fraud or legal
conclusions. Add positive and negative tests to control false positives. Show the
complete issue list for the real dataset and justify each finding.
```

## Prompt 6 — Build the company-story layer

```text
Perform Phase 6 only. Generate a short executive story, year-by-year summaries and
separate financial observations, corporate events and data-quality explanations.
Use validated facts only. Every material statement must carry source filing IDs and
period references. Do not invent business causes, interpolate missing years or claim
that an anomaly proves wrongdoing. Keep the language plain enough for a business
owner and precise enough for a CA or lawyer. Add tests for factual support and
missing-data language.
```

## Prompt 7 — Build or improve the interface

```text
Perform Phase 7 only. Use the existing component system and preserve working
functionality. Implement the single-page information hierarchy: company identity and
sample-data disclosure; executive story; latest available reported metrics; revenue
and profit charts; company timeline; categorized observations and data-quality issues;
filing/source history; methodology and limitations. Keep calculation logic outside UI
components. Make the experience responsive and accessible. Ensure charts show units,
negative values, missing-year gaps, tooltips and text/table alternatives. Prefer clear
visual hierarchy over decorative effects. Test mobile and desktop while implementing.
```

## Prompt 8 — Test and harden

```text
Perform Phases 8 and 9. Run unit, component/integration and browser smoke tests where
available. Test every case in the FileSure plan's test matrix. Verify the real sample
data from source through final UI: chart figures, timeline order, insight evidence and
filing details must agree. Test 320, 375, 768, 1024 and 1440 pixel widths. Inspect
keyboard access, focus, contrast, browser console, network requests and production
build. Measure performance rather than guessing. Fix P0 failures first, then P1
issues. Report any remaining limitation honestly.
```

## Prompt 9 — Release readiness

```text
Perform Phase 10. Run final type-check, lint, tests and production build. Inspect the
repository for secrets, temporary files and missing source assets. Update README with
product purpose, architecture, data rules, setup, testing and deployment instructions.
Deploy to a free public host and verify the exact URL in a private/incognito browser
without sign-in. Verify the deployed page on desktop and mobile. Create a submission
checklist for the live link, public repository, complete original AI chat Markdown
exports in ai-chats/ and demonstration video. Do not fabricate chat exports or claim
that any deliverable exists unless verified.
```

---

# 12. Three-hour execution strategy

The take-home brief estimates approximately three hours. A practical allocation is:

| Phase | Timebox | Main result |
|---|---:|---|
| Repository + data audit | 20 minutes | Know what exists and what the JSON contains. |
| Validation + normalization + resolution | 35 minutes | Reliable data pipeline. |
| Financial analytics + issue detection | 35 minutes | Correct figures and explainable warnings. |
| Story layer + core UI | 50 minutes | Complete user-facing company report. |
| Responsive polish + accessibility | 20 minutes | Mobile and visual quality. |
| Testing + deployment verification | 20 minutes | Working public build and evidence. |
| **Total** | **180 minutes** | **Core assignment** |

If the existing implementation already contains a phase, audit and test it instead of recreating it. Spend saved time on the highest-risk gaps.

**Time-protection rules:**
- Do not spend the first hour selecting libraries or changing frameworks.
- Do not build a backend or database without a demonstrated requirement.
- Do not polish animations before calculations and source traceability work.
- Do not add an LLM API for narratives when deterministic templates are sufficient.
- Stop optional enhancements when the release checklist is at risk.

---

# 13. Definition of done — release acceptance checklist

## Product and data

- [ ] The exact supplied JSON is loaded and its schema is documented.
- [ ] The sample company is clearly identified as fictional/sample data.
- [ ] Raw filings are preserved and source IDs remain traceable.
- [ ] Supported units and dates are normalized correctly.
- [ ] Duplicate and revised filing rules are implemented and disclosed.
- [ ] Missing data and missing financial years remain visible as missing.
- [ ] Financial calculations are independently verified.
- [ ] Non-consecutive periods are not mislabeled as YoY.
- [ ] Financial and corporate events are represented in the timeline.
- [ ] Data-quality issues explain detection, impact and resolution.
- [ ] Narratives contain no unsupported causes or conclusions.

## UX, accessibility and performance

- [ ] A first-time user understands the company story without instructions.
- [ ] Revenue and profit are separately readable.
- [ ] Negative values and missing-year gaps are clear.
- [ ] Important observations are prominent but not visually overwhelming.
- [ ] Filing details are traceable and easy to inspect.
- [ ] Mobile layout works at 320 px and above without page-level horizontal overflow.
- [ ] Tablet and desktop layouts are polished.
- [ ] Keyboard, focus, contrast and chart alternatives are checked.
- [ ] Browser console is free of material errors.
- [ ] Production build succeeds.
- [ ] Performance has been measured and major bottlenecks addressed.

## Testing and submission

- [ ] Unit tests cover normalization, resolution, analytics and issue rules.
- [ ] Empty, invalid, partial and long input cases are tested.
- [ ] Integration or end-to-end smoke tests cover the main user journey.
- [ ] Live URL is public and works without sign-in.
- [ ] Public GitHub repository contains the complete source code.
- [ ] README explains setup, architecture, tests and live URL.
- [ ] `ai-chats/` contains complete, unedited Markdown exports of every relevant AI conversation.
- [ ] Each AI Markdown export has been opened and checked for full user prompts and AI replies.
- [ ] Demonstration video is approximately five minutes and no longer than ten minutes.
- [ ] Submission links and files have been checked before sending.

---

# 14. Five-minute demonstration video outline

The video is a required product deliverable and part of the presentation score.

| Time | Demonstration |
|---|---|
| 0:00–0:30 | Introduce the problem: raw filings are hard to understand; explain the one-minute company-story goal. |
| 0:30–1:15 | Show the company overview and executive narrative. |
| 1:15–2:00 | Show revenue/profit trends and explain one important movement. |
| 2:00–2:45 | Show the company timeline and a few significant corporate events. |
| 2:45–3:45 | Demonstrate duplicate/revision/missing-year handling and the data-quality explanations. |
| 3:45–4:25 | Show the mobile layout and responsive behaviour. |
| 4:25–5:00 | Briefly explain architecture, testing and deployment. |

Show the real working project. Do not use slides to replace the product demonstration. Keep the narration focused on the problem, the decisions made and the evidence that the solution works.

---

# 15. Final engineering principles

1. **Correctness before decoration.** A beautiful but incorrect financial chart is a failed solution.
2. **Evidence before narrative.** Every important claim must be backed by a filing or calculation.
3. **Transparency before assumptions.** Missing and conflicting data must be disclosed, not guessed.
4. **Context before raw metrics.** Explain what changed and why it matters, without inventing causes.
5. **Simple architecture before infrastructure.** Use the minimum architecture that is reliable and testable.
6. **Mobile as a first-class experience.** Do not treat responsiveness as a final CSS patch.
7. **Tests before confidence.** Verify financial calculations and data-resolution rules independently.
8. **Small AI-guided iterations.** Inspect, prompt, implement, test, review and only then proceed.
9. **Preserve what already works.** Improve the existing codebase rather than rewriting without evidence.
10. **Honest delivery.** Verify the live site, repository, original AI exports and video before claiming completion.

## Final product definition

FileSure should deliver a reliable, responsive and evidence-backed company story that explains what happened over time, how reported revenue and profit changed, which corporate events matter, what data-quality problems were found, and exactly how those problems were handled. The user should be able to understand the broad story in about one minute and inspect the source evidence whenever they need more detail.

---

# 15. Mandatory AI Agent Skills and design-engineering workflow

This section extends the plan with the ten design/agent-skill repositories supplied by the project owner. The coding agent must not merely mention these repositories: it must inspect the relevant skill instructions, install or make them available where appropriate, apply them at the correct phase, and record what it used.

## 15.1 Skill-use policy

1. **Inspect before installing.** Check the repository's README, `SKILL.md`, install instructions, supported agents, license and recent maintenance. Do not run unknown install scripts blindly.
2. **Use the skill at the right time.** A visual-design skill belongs in UX/design phases; a logo skill is only relevant if a custom identity asset is genuinely needed; a motion skill is only relevant if motion improves comprehension.
3. **Do not activate every overlapping design philosophy at once.** Impeccable, Taste and Hallmark overlap. Use one as the primary design workflow, another as a critique/audit pass, and a third only for a clearly distinct contribution. Resolve conflicting advice in favour of the product requirements, accessibility, performance and the approved `DESIGN.md`.
4. **Do not let a skill override correctness.** No design or animation skill may change financial values, conceal data-quality issues, invent facts or weaken traceability.
5. **No dependency inflation.** A skill may provide guidance without requiring its runtime library. Do not add GSAP, a logo generator, animation packages or extra component libraries unless the implementation actually needs them.
6. **Keep an audit trail.** Record installed skill names, source URLs, versions/commit hashes where available, install command, relevant phase, and whether it was used. Do not commit private/global agent credentials or machine-specific skill folders.
7. **Respect licenses and attribution.** Follow each repository's license and asset terms. Do not copy a third-party brand's logo, proprietary assets or exact page design. Use design-system references as learning material, then create an original FileSure visual system.
8. **If installation fails.** Read the upstream `SKILL.md` from the repository and apply the relevant guidance manually; report the limitation. Do not claim a skill was installed when it was not.

## 15.2 The ten supplied repositories and how to use them

| # | Repository / skill | Primary value | FileSure phase and required use | Priority |
|---|---|---|---|---|
| 1 | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Design vocabulary, critique, audit, polish and anti-generic UI checks. | Phase 7 and 9. Install using `npx impeccable install`, restart/reload the coding agent, then run `/impeccable init`. Use its design setup and critique/audit workflow on the existing app. | Core design workflow |
| 2 | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Strong art direction, visual taste, coherent composition, imagery and browser-based review. | Phase 7. Read `design-taste-frontend` and use it to develop one distinctive visual direction for the financial-report experience. The source may redirect/mirror; verify the canonical upstream before install. | High |
| 3 | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Searchable UX/UI guidance: styles, palettes, typography, UX rules, charts, stacks and responsive patterns. | Phases 0, 7 and 9. Use it to inform the design brief, typography/color choices, data-dense chart patterns, accessibility and responsive review. | Core |
| 4 | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | Anti-AI-slop design skill, design themes, page audits and browser checks. | Phase 7 and 9. Use as a second-opinion design audit after the first coherent page exists. Do not blindly apply its theme if it conflicts with FileSure's audience or design system. | High |
| 5 | [emilkowalski/skills](https://github.com/emilkowalski/skills) | Interaction and motion judgement; polished interface details. | Phase 7 and 9. Apply selectively to hover, focus, transitions and feedback. Motion must be subtle, purposeful, performant and respect reduced-motion settings. | Medium |
| 6 | [anthropics/skills](https://github.com/anthropics/skills) | Official example skills, especially `frontend-design` and `webapp-testing`. | Phase 7: `frontend-design` for distinctive production UI. Phase 8: `webapp-testing` for Playwright browser verification, screenshots and browser-log checks. | Core |
| 7 | [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills) and [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | First is a curated skill directory; second is a library of real-world `DESIGN.md` design-system references. | Phase 0: use the skills directory to discover relevant specialist skills, not to install hundreds of skills. Phase 7: inspect a few suitable design-system references and author an original `DESIGN.md` for FileSure. | High; reference use |
| 8 | [kaankiziltug/logo-design-skill](https://github.com/kaankiziltug/logo-design-skill) | Professional logo/brand-mark concept and asset workflow. | Only if the existing FileSure identity is missing or demonstrably poor and time remains after P0. Create a restrained, legible mark/favicon; do not spend core-task time on a new logo. | Optional |
| 9 | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | Official GSAP API, React lifecycle, timelines, performance and accessibility guidance. | Only if a meaningful motion requirement is approved. Use `gsap-react` and `gsap-performance` guidance if GSAP is selected. Do not add scroll-jacking, heavy transitions or motion that slows financial reading. | Optional |
| 10 | [enesozturk/dimensional-drawing](https://github.com/enesozturk/dimensional-drawing) | Creates monochrome dimensional component drawings documenting padding, gaps, radii, layers and layout. | Phase 9 / documentation. Use on one or two stable, important components (e.g. metric panel or timeline item) if it helps audit component geometry or communicate design specs. It is not a substitute for UX design or browser QA. | Optional |

**Clarification about repository #7:** `VoltAgent/awesome-agent-skills` is a discovery catalogue; `VoltAgent/awesome-design-md` is the relevant brand/design-system reference collection. The coding agent must not treat the catalogue itself as one executable skill or install its entire contents.

## 15.3 Suggested Claude Code installation commands

Run from the project root. First inspect the README and skill instructions, then install only the relevant skills. The `skills` CLI may prompt for the target agent and scope; choose Claude Code and project scope where supported.

```bash
# Primary design/UX skills
npx impeccable install
npx skills add Leonxlnx/taste-skill --skill design-taste-frontend
npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max
npx skills add Nutlope/hallmark --skill hallmark
npx skills add emilkowalski/skills

# Official Anthropic skills: frontend design and browser testing
npx skills add anthropics/skills --skill frontend-design
npx skills add anthropics/skills --skill webapp-testing

# Optional, only when justified by the implementation
npx skills add kaankiziltug/logo-design-skill --skill logo-design
npx skills add greensock/gsap-skills
npx skills add enesozturk/dimensional-drawing --skill dimensional-drawing
```

For Claude Code, Anthropic also documents its marketplace installation route:

```text
/plugin marketplace add anthropics/skills
/plugin install example-skills@anthropic-agent-skills
```

After installation, restart/reload Claude Code if required and verify that the skills are discoverable. If the Taste repository URL redirects or the skill name differs, inspect its current README and use the canonical installation command shown upstream rather than guessing. The official repositories and install instructions can change; re-check before execution.

## 15.4 Required skill activation map

| Development stage | Skills to invoke | Expected output |
|---|---|---|
| Repository audit | Impeccable audit; UI/UX Pro Max review; Anthropic webapp-testing if app can run | Existing design and usability gap report, current screenshots and browser issues. |
| Product/design brief | UI/UX Pro Max; Taste; Impeccable init | User journey, art direction, chosen layout, typography, color roles, interaction principles and `DESIGN.md`. |
| First UI implementation | Anthropic frontend-design; primary choice of Impeccable/Taste/Hallmark | Distinctive report UI that follows the approved design system. |
| Interaction polish | Emilkowalski; GSAP skills only if GSAP is used | Purposeful transitions, interaction states, cleanup and reduced-motion handling. |
| Visual QA | Hallmark audit; Impeccable critique/audit; UI/UX Pro Max | Prioritized visual/UX defects with evidence and fixes. |
| Browser testing | Anthropic webapp-testing | Playwright checks, screenshots, console/network inspection and responsive verification. |
| Component documentation | Dimensional Drawing, only if useful | Measured component anatomy/spec sheet with unknown values marked TBD. |
| Brand asset work | Logo Design skill, only if needed | Original, tested mark and favicon variants with license/asset provenance. |

## 15.5 Mandatory design decision gate

Before implementing a major visual redesign:

1. Review the existing product and its users.
2. Produce at least two meaningfully different art-direction concepts internally or as skill-supported previews, if the skill requires a user selection.
3. Choose a direction appropriate for a trustworthy financial/company intelligence report: clear, editorial, precise, calm and data-dense without feeling like a generic admin template.
4. Document the decision in `DESIGN.md`.
5. Implement only after the direction is coherent.
6. Run a critique/audit after implementation and correct the highest-impact issues.

Do not copy Stripe, Linear, Vercel, Bloomberg or another brand. Use references for design principles, not imitation.

## 15.6 FileSure design-system deliverable

Create or update `DESIGN.md` in the project root. It must define:

- product design intent and target users;
- visual tone and anti-references (what the interface must not look like);
- color tokens and semantic roles (profit, loss, warning, informational, neutral);
- typography family, scale, weights and number formatting;
- spacing scale, content width, grid and breakpoints;
- surface, border, radius and elevation rules;
- chart color/axis/tooltip conventions;
- badges and issue severity treatments;
- timeline event treatments;
- button, link, focus, hover, selected, disabled and error states;
- responsive behaviour and touch-target rules;
- accessibility and reduced-motion rules;
- examples of approved and prohibited patterns.

Keep `CLAUDE.md` (or the repository's existing agent instruction file) focused on engineering workflow and tell Claude Code to read this development plan and `DESIGN.md` before making UI changes. Do not duplicate the entire plan into multiple instruction files; link to it and keep one source of truth.

---

# 16. Verified baseline for the supplied Tarangini Packaging JSON

The following facts come directly from the JSON supplied in the conversation. Treat this section as a regression baseline. If the repository's actual `filings.json` is different, stop and reconcile the mismatch before using these expected values.

## 16.1 Source facts and expected financial periods

The source identifies the company as **Tarangini Packaging Private Limited** and explicitly says the company and every figure are made up. The supplied array contains 19 raw filing objects. The application must show a visible fictional/sample-data disclosure.

All normalized financial values below are in **INR lakh**. Profit values are preserved as reported; a negative amount represents a loss.

| Financial year | Revenue (₹ lakh) | Profit (₹ lakh) | Source filing | Notes |
|---|---:|---:|---|---|
| 2016–17 | 18.40 | -3.10 | S1014 | Source unit is rupees; convert ₹1,840,000 and ₹-310,000 to lakh. |
| 2017–18 | 96.40 | 4.10 | S1042 | Source unit is lakh. |
| 2018–19 | 214.70 | 18.20 | S1081 | Two raw records share ID S1081 and equivalent normalized date/payload; detect and disclose duplicate. |
| 2019–20 | 198.30 | -22.60 | S1129 | Loss year. |
| 2020–21 | — | — | — | No accounts filing supplied. Display a reporting gap, not zero. |
| 2021–22 | 412.90 | 29.80 | S1171 | Explicitly revised filing; preserve S1166 (402.9 revenue, 31.5 profit) as prior version and disclose selection. |
| 2022–23 | 638.00 | 54.00 | S1204 | Source unit is crore: ₹6.38 crore revenue and ₹0.54 crore profit. |
| 2023–24 | 8.91 | 0.77 | S1239 | Source unit is lakh; unusual decline versus FY 2022–23. |
| 2024–25 | 1,124.60 | 102.30 | S1266 | Source unit is lakh; unusually large increase versus FY 2023–24. |

Do not reuse any illustrative figures from earlier mockups or assistant-generated examples. The table above is the baseline for the exact JSON supplied by the user.

## 16.2 Expected calculation checks

- FY 2016–17 revenue: ₹18.40 lakh; profit: -₹3.10 lakh; margin approximately -16.85% (where the source's profit measure is used as supplied).
- FY 2022–23 revenue: ₹638 lakh; profit: ₹54 lakh.
- FY 2023–24 revenue change versus FY 2022–23: approximately -98.60%.
- FY 2024–25 revenue change versus FY 2023–24: approximately +12,521.77%. Explain the unusually small preceding-year figure; do not present the percentage without context.
- FY 2020–21 is missing. Therefore FY 2021–22 compared with FY 2019–20 is a change versus the previous available reported year, not a consecutive-year YoY comparison.
- FY 2021–22 primary financial values use the explicitly revised S1171 record, while S1166 remains visible in revision history.

The application should compute these values from the input rather than hard-code them. These numbers are regression expectations only.

## 16.3 Non-financial event and data-quality probes

| Filing(s) | Source fact | Required treatment |
|---|---|---|
| S1001 | Incorporated 2016-07-11; directors Meera Joshi and Arvind Rao; capital ₹100,000. | Show incorporation and initial director/capital facts with source reference. |
| S1015, S1043, S1205 | Annual returns report shareholder counts 2, 2 and 5 for their respective financial years. | Show only reported counts at those periods; do not interpolate counts in between. |
| S1077 | 15,000 shares; ₹4,500,000 raised. | Normalize raised amount to ₹45 lakh and show share allotment event. Do not infer valuation or ownership percentage. |
| S1081 (two raw entries) | Same ID, same account values and date represented as `29/10/2019` and `2019-10-29`. | Normalize date; identify equivalent duplicate; do not double-count revenue/profit. Preserve raw entries for audit. |
| S1102 and S1190 | Loan registered 2020-01-20 and loan repaid filed 2019-06-30, same lender and amount. | Flag a filing-date sequence inconsistency for review. Do not conclude that the loan was actually repaid before it was borrowed; filing date may differ from effective/transaction date and source provides no effective date. |
| S1130 and S1131 | Arvind Rao left and Farah Khan joined, both filed 2020-12-02. | Show both same-day events separately. Do not infer a causal relationship. |
| S1166 and S1171 | FY 2021–22 original and revised accounts. | Select revised S1171 under the explicit `note: Revised` marker; retain S1166 and explain the change. |
| S1204 to S1239 | Revenue falls from ₹638 lakh to ₹8.91 lakh. | Flag an unusually large reported decline; do not invent a cause or label it an error. |
| S1239 to S1266 | Revenue rises from ₹8.91 lakh to ₹1,124.6 lakh. | Flag an unusually large reported increase and explain the low prior-year base. |

## 16.4 Expected timeline ordering

Use valid filing dates for chronology and keep financial year as a separate label. Important dates include incorporation (2016-07-11), share allotment (2019-02-15), loan repayment filing (2019-06-30), loan registration filing (2020-01-20), director changes (2020-12-02), and subsequent account/annual-return filings. The loan sequence must be explained cautiously as a **filing-date** inconsistency, not an established transaction chronology.

---

# 17. Additional AI-agent instructions: skills, self-review and quality gates

Append this instruction to the repository's `CLAUDE.md` or use it as the first Claude Code task after the plan is provided:

```text
Read FileSure_Complete_Development_Plan.md completely before making changes.
Read the supplied filings.json and treat it as the authoritative data source.
Read the existing repository's instructions, README, tests and architecture before editing.

SKILLS REQUIREMENT
- Inspect the ten skill repositories listed in Section 15.
- Verify each canonical repository, README, SKILL.md, license and install procedure.
- Install/enable the core applicable skills for UX, frontend design, critique and browser testing.
- Use optional logo, motion and dimensional-drawing skills only if the relevant work is justified.
- Do not install an entire skill catalogue or add dependencies merely because a skill mentions them.
- Keep a skill-use log in docs/skill-usage.md with repository, skill, install/verification status, phase used and concrete contribution.
- If any skill cannot be installed, read the available upstream instructions and report the limitation honestly.

DESIGN REQUIREMENT
- Audit the current UI before redesigning it.
- Use the chosen design skills to produce a distinctive, professional FileSure design direction.
- Create/update DESIGN.md before broad UI implementation.
- Avoid generic AI-generated dashboard patterns and avoid copying another brand.
- Prioritize financial readability, evidence traceability, responsive layout, accessibility and performance over decorative effects.
- Run a design critique/audit and browser-based visual checks after implementation.

DATA REQUIREMENT
- The source company and all values are fictional; disclose this in the UI.
- Normalize all financial values to INR lakh for analysis while preserving source amounts/units.
- Expected normalized periods and special cases are in Section 16.
- Do not invent FY 2020–21 values, do not turn missing into zero, do not mislabel a non-consecutive comparison as YoY, and do not invent causes for financial changes.
- Preserve both duplicate S1081 source objects and the S1166 original revision record for traceability.
- Use S1171 as the primary FY 2021–22 financial record because it is explicitly marked Revised.
- Treat S1102/S1190 as a filing-date sequence issue, not proof of actual loan chronology.

EXECUTION REQUIREMENT
- Follow the phases in order and stop at each acceptance gate.
- Before each phase, state the objective, planned files and tests.
- After each phase, state actual files changed, tests run and pass/fail results.
- Do not claim browser testing, skill installation, deployment or submission success unless verified.
- Keep diffs small and preserve working code.
- Complete P0 before P1 and P2.
```

---

# 18. Final priority order

When time or complexity forces trade-offs, follow this exact order:

1. Source-data understanding and correct financial normalization.
2. Duplicate/revision/missing-data handling and traceability.
3. Correct financial analytics and period comparisons.
4. Data-quality/anomaly detection with honest explanations.
5. Evidence-backed executive story and company timeline.
6. Clear, professional, responsive report UI.
7. Automated tests and real-browser verification.
8. Accessibility, performance and final visual polish.
9. Public deployment, repository, complete AI-chat exports and video.
10. Optional logo work, advanced motion, extra charts and decorative effects.

**Final product standard:** Build a trustworthy company intelligence report, not a generic dashboard. Every number must be correct, every important statement must be traceable, every anomaly must be explained without overclaiming, and the interface must help a business owner understand the story quickly while allowing a CA or lawyer to inspect the evidence.
