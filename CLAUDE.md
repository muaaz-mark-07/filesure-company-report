# Working on this project

Before any major change, read all three:

1. `docs/product-brief.md`: who the page is for and what it must do
2. `docs/FileSure_Complete_Development_Plan.md`: scope and data rules
3. `DESIGN.md`: colours, type, layout and components. Update it when the design changes.

Rules:

- `src/domain` is pure TypeScript with no React. Calculations and rules go there, never in components.
- `public/filings.json` is the source of truth. Do not edit it to make a result look better.
- Never turn a missing value into zero, guess a unit, or give a reason the filings do not give.
- Use neutral wording. No claims about fraud, compliance or the company’s health.
- Every claim on the page needs the keys of the filings behind it.
- To add a check, write a `Rule` in `src/domain/quality.ts`, add it to `rules`, describe it in `src/domain/ruleInfo.ts`, and test that it fires and that it stays quiet.
- Check 320, 375, 768, 1024 and 1440px, and look at the screenshots in `test-results/shots`.
- Never commit secrets or edited AI chats.
- Before finishing: `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`.
