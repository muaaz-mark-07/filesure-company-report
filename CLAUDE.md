# Working on this project

Before any major change, read all four:

1. `docs/product-brief.md`: who the page is for and what it must do
2. `docs/FileSure_Complete_Development_Plan.md`: scope and data rules
3. `docs/mobile-first-ux-audit.md`: what was hard on a phone, and why the page is arranged as it is (`docs/usability-audit.md` has the earlier review)
4. `DESIGN.md`: colours, type, layout and components. Update it when the design changes.

Rules:

- `src/domain` is pure TypeScript with no React. Calculations and rules go there, never in components.
- `public/filings.json` is the source of truth. Do not edit it to make a result look better.
- Never turn a missing value into zero, guess a unit, or give a reason the filings do not give.
- Never link filings by similar amounts or names, and never read order or dates from filing IDs. Never generate a date.
- Convert money only through `toMoney`. Report rounding, and refuse amounts that do not fit.
- “Nothing found” may only be said when there was something to check.
- Use neutral wording. No claims about fraud, compliance or the company’s health.
- Every claim on the page needs the keys of the filings behind it.
- To add a check, write a `Rule` in `src/domain/quality.ts`, add it to `rules`, give it a one-sentence `summary`, set its kind, category and effect in `src/domain/ruleInfo.ts`, and test that it fires and that it stays quiet.
- A finding’s category (what to do) and effect (what it does to the figures) are separate. Never show a severity as a verdict.
- Design for 320 to 430px first, then wider. Check 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 and 1920px, and look at the screenshots in `test-results/shots`.
- Colours come from the tokens in `src/styles.css`. Purple is for things to press or chosen, amber only for “needs verification”, red only for losses and errors. No section colours. Keep `tests/contrast.test.ts` passing.
- A new section uses `Section` in `src/components/Section.tsx`, so all six open the same way. Rows that slide use `Strip`.
- Never commit secrets or edited AI chats.
- Before finishing: `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`, then `npm run test:speed` on its own.
