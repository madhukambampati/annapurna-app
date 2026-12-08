# TechVisual — Progress

Updated at the end of every task. Test results here are real outputs only.

## Current phase
QA audit fixes (rounds 1 and 2, TV-001 to TV-028) and catalogue growth.
Branch `claude/techvisual-master-build-4ulm8o`; the preview
(https://claude-techvisual-master-bui.techvisual.pages.dev) is redeployed from
this branch after each round. Production deployment still needs the owner's go-ahead.

## Visual learning redesign (2026-12-07)
- Audio: narration controls removed; code isolated in `src/disabled/narration/`;
  old preferences removed and speech cancelled on start-up and every route change (D-017).
- Every step shows what moves, what changes (one line per component), why it
  happens and what comes next (`src/engine/explain.ts`).
- Simple view ("Explain like I am new") and technical view with a toggle on all
  33 lessons (D-019); simple view opens first.
- Reference lessons: Kubernetes self-healing (restaurant analogy, desired vs
  actual state, break-it controls with restart counts), RAG (open-book exam,
  indexing vs query time, stale index and no-retrieval steps, synthetic data
  labelled), API testing (in-browser request builder sending real requests to
  an in-page mock API with auth, validation and status codes).
- Layout test for every simple and technical diagram, wide and phone; ten
  technical diagrams were re-laid out to pass it.

## Existing functionality retained
- Diagram/animation engine, lesson kit, 12 lesson simulations (narration kept but disabled).
- Prerendered HTML, sitemap, robots, OG images, strict CSP via `_headers`.
- Safe storage; v1 progress migrates to v2 automatically.
- Old `/en/...` and `/te/...` URLs 301 to the new paths.

## Changes implemented (platform build)
- Shell: language-free routes, 15-item navigation, theme, search, bookmarks.
- Progress v2: sections, quiz scores, lab tasks, incidents, checklists,
  assessment attempts, bookmarks, recents, activity days; derived XP, levels,
  streaks, badges; export, import (validated) and delete-all.
- 22 career paths with roadmap engine; 5 focus paths with interviews and assessments.
- Lessons upgraded to the 20-part structure (LESSON_SCHEMA.md).
- Terminal engine; 6 labs on a shared lab framework.
- Diagram speed (0.5–2×), zoom (1–3×) with panning, and full screen.
- Declarative ModelLesson kit; 12 new lessons built on it.
- Scenario engine and 32 incidents.
- 10 comparisons; 5 interview sets (6 questions each, rubrics);
  6 assessments with weak-area analysis; 10 projects; 8 workplace tickets.
- My Learning dashboard; About, Privacy and Sponsors pages.
- 28 required docs; 6 catalogue docs generated from data and tested.

## Completed lessons
41 (all with the full 20-part structure). The 33 listed in CURRICULUM.md
before the QA rounds, plus eight lessons added for the audits:
variables-types-memory, pods-deployments (QA TV-026, TV-027), and two
lessons each for Linux, Git and SQL: linux-filesystem-paths,
linux-users-permissions, git-commits-history, git-branches-merging,
sql-tables-joins, sql-indexes-query-plans (QA TV-006). 55 more are planned (CURRICULUM.md). Technical
review by a person: pending.

## Completed labs
6: Kubernetes cluster, networking, Kafka, database, API testing, AI evaluation. None planned.

## Completed projects
10 project briefs published (PROJECT_CATALOGUE.md). These are briefs with
checklists for learners; TechVisual does not grade submissions.

## Test results (real runs, 2026-12-08, 38 lessons)
- `npm run lint`: clean. `npm run typecheck`: clean.
- `npx vitest run`: 867 passed (867), 114 files.
- `npx playwright test --trace off` (desktop + 375px mobile, axe), full run:
  759 passed, 0 failed, 61 skipped by design (11.5 min).

## Earlier test results (2026-12-07, visual learning redesign)
- `npm run lint`: clean. `npm run typecheck`: clean.
- `npx vitest run`: 769 passed (769), 100 files (includes 67 layout checks).
- `npx playwright test --trace off` (desktop + 375px mobile, axe), full run:
  654 passed, 0 failed, 56 skipped by design (8.4 min).
- Width check (scripted, Chromium): home, 6 lessons and My Learning at 320,
  375, 390, 768, 1024 and 1440 px: 48 of 48 with no horizontal scroll and no
  page errors.

## Earlier test results (2026-12-06, 33 lessons)
- `npm run lint`: clean. `npm run typecheck`: clean.
- `npx vitest run`: 652 passed (652), 96 files, including the catalogue-docs checks.
- `npx playwright test --trace off` (desktop + 375px mobile, axe), full run:
  573 passed, 7 failed, 56 skipped by design. Six failures were SEO checks for
  OG images generated after that build started; one was a real 13px mobile
  overflow (long code in quiz options). Fixed with quiz wrapping CSS, then
  re-ran `e2e/seo.spec.ts` and `e2e/model-lessons.spec.ts`: 302 passed, 0 failed.

## Pending tasks
- 55 planned lessons (CURRICULUM.md). Next candidates: Linux processes and
  signals; Git merge conflicts and pull request workflows; SQL transactions
  and ACID; control flow and functions; testing LLM and RAG
  applications; authentication (API keys, OAuth, JWT).
- Lighthouse pass on new page types; manual screen-reader pass.

## Known defects
None open. See KNOWN_LIMITATIONS.md for scope limits.

## Current blockers (owner decisions)
- Enable Cloudflare Web Analytics (external account change; ANALYTICS_SETUP.md).
- Production deployment (the preview is live; production needs approval).
- Confirm AppDoctor and CareerKit URLs before they are linked.

## Next implementation task
"Users, groups and permissions" (Linux), then "Branches and merging" (Git), on
the ModelLesson kit, each with a simple and technical view.
