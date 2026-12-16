# TechVisual — QA master plan

## Test layers

| Layer | Tool | Scope | Where |
|---|---|---|---|
| Static | ESLint (incl. jsx-a11y, react-hooks), `tsc` strict | all code | `npm run lint`, `npm run typecheck` |
| Unit | Vitest | engines, simulations, progress model, gamification, search, roadmap, quiz, scenario engine, SEO helpers | `src/**/*.test.ts` |
| Content | Vitest | every lesson file (20-part schema), scenarios, career/skill graph, interviews, assessments, projects, workplace, comparisons, generated docs in sync | `content.test.ts`, `src/data/*.test.ts`, `src/docs/catalogueDocs.test.ts` |
| Reference links | Node, GitHub Actions | published lesson URLs, including redirects. Repeated 404 and 410 responses fail the check. Rate limits, access blocks and connection errors are reported for review. | `npm run check:lesson-links` |
| Component | Vitest + Testing Library | diagram rendering and controls | `src/engine/react/*.test.tsx` |
| End-to-end | Playwright, desktop and 375px mobile projects | every lesson, labs, incidents, interviews, assessments, compare, projects, workplace, My Learning, navigation, search, narration | `e2e/*.spec.ts` |
| Accessibility | axe-core in Playwright | every page visited in e2e | `e2e/helpers.ts` |
| Security | Playwright | pages load under the production CSP with no violations | `e2e/security-headers.spec.ts` |
| SEO | Vitest + Playwright | prerendered head tags, sitemap, robots | `src/seo/seo.test.ts`, `e2e/seo.spec.ts` |
| Manual | people | screen reader pass, technical review of content | ROADMAP |

## Rules

- All four commands pass before a change is done: `npm run lint`,
  `npm run typecheck`, `npm test`, `npm run test:e2e`.
- Real results only: record counts in PROGRESS.md from actual runs.
- Never skip, disable or loosen a test to get green; fix the cause.
- New engine → unit tests. New content type → validation function + test.
  New page → e2e spec with axe at both viewports.
- Deterministic tests: seeded randomness, no sleeps on timing (wait for state).

## Command practice regression checks

Run `e2e/command-practice.spec.ts` on both projects and the offline case in `e2e/integration.spec.ts`. Verify the ten exercise paths, incorrect input, undo, keyboard history, mobile editing, accessibility, storage failure, privacy and separation from full-lab credit. For simulator changes also run the command plans and engine tests, plus the existing terminal, Git resume and Linux reset suites.

## Risk areas and what covers them

- *Progress data loss or corruption* → defensive parser tests, import
  validation, two-step delete (`e2e/my-learning.spec.ts`).
- *Wrong technical content* → structure checks are automated; accuracy needs
  human review (status `draft` until the owner approves).
- *Incident unsolvable or ambiguous* → `scenarioProblems`, plus e2e that solves
  a scenario end to end.
- *Bundle growth* → watch the main chunk size in `npm run build` output.

## Rechecking the 418716dd preview findings

Build first. With Playwright Chromium installed, run `node scripts/phone-budget.mjs`
on an idle machine. The script serves gzip-compressed dist files on loopback,
reports requests (including the document) and encoded resource bytes (excluding the document),
uses a fresh 360 × 640 context per route, 6× CPU slowdown, 150 ms latency and
1.6 Mbps download. It fails for a missing largest contentful paint or a reading
above 2,500 ms. Compare repeated runs on the same host. This profile cannot
establish field performance or replace testing on a low-memory phone.

Run the interview, learning-help, assessments and skill-practice Playwright
specs in both viewport projects. Check each new lab with a wrong input, a
successful fix, reload, example reset and confirmed start-over. Keep the
career landmark rule explicit even when general accessibility checks pass.
