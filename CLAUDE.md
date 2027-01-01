# Working on this project

Read `docs/FileSure_Complete_Development_Plan.md` for scope and `DESIGN.md` before changing the page.

- `src/domain` is pure TypeScript with no React. Calculations and rules go there, never in components.
- `public/filings.json` is the source of truth. Do not edit it to make a result look better.
- Never turn a missing value into zero, guess a unit, or give a reason the filings do not give.
- Every claim on the page needs the keys of the filings behind it.
- To add a check, write a `Rule` in `src/domain/quality.ts`, add it to `rules`, and test that it fires and that it stays quiet.
- Before finishing: `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`.
