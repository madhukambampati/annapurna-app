# TechVisual — Progress

Updated at the end of every task. Test results here are real outputs only.

## Current phase
Phase 1 — platform architecture (started 2026-12-06).

## Phase 0 audit (2026-12-06)

### Existing functionality retained
- React 19 + TS + Vite static SPA, prerendered HTML per page, sitemap, robots,
  OG images, strict CSP via generated `_headers`.
- Diagram/animation engine (`src/engine`): scenes, nodes, connectors, packets,
  pure timeline reducer, step captions in an `aria-live` region, compact phone
  layout, reduced motion, validation. Controls: play, pause, next, previous,
  restart, narration toggle.
- Narration engine (`src/lib/narration.ts`, Web Speech API, on-device voices).
- Lesson kit: StandardLesson (analogy, explanation, diagram, experiment,
  break-it, interview prep), sliders/toggles/radio groups, event log,
  simulation notes, last-reviewed date, section progress.
- 12 published lessons with deterministic, unit-tested simulations:
  how-llms-work, rag, ai-agent-loop, classes-and-objects, hashing,
  stack-and-queue, linked-list, load-balancing, open-a-website,
  docker-image-vs-container, kubernetes-node-failure, api-testing.
- Safe storage wrapper; local progress (v1: sections per lesson).
- Tests: Vitest (255 at last run), Playwright desktop + 375px with axe
  (235 pass, 23 skipped at last run), GitHub Actions CI.

### Gaps against the platform brief
- No career paths, topic catalogue, search, bookmarks, dashboard, XP,
  achievements, export/import, dark theme, global navigation.
- Lessons lack objectives, prerequisites, real-world problem, config examples,
  common mistakes, troubleshooting, quiz, assignment, summary, references,
  next lesson.
- No terminal, labs, troubleshooting scenarios, workplace, projects,
  comparisons, assessments, sponsors/about/privacy pages.
- Diagram engine lacks speed control, zoom/pan and fullscreen.
- URLs are `/en/<lesson>`; brief requires `/learn/<topic>/<lesson>` etc.
- No analytics (CSP blocks third-party scripts).

## Changes implemented
(see sections below as phases complete)

## Completed lessons
12 (original six-part structure; upgrade to full structure in progress).

## Completed labs
None yet.

## Completed projects
None yet.

## Test results
Not yet run in this phase.

## Pending tasks
See ROADMAP.md phases 1–18.

## Known defects
None recorded.

## Current blockers
- Cloudflare Web Analytics activation needs owner approval (external account change).
- Public production deployment needs owner approval.

## Next implementation task
Phase 1: language-free routes, new navigation shell, theme, catalogue data
model, search, progress engine v2.
