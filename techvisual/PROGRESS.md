# TechVisual — Progress

Updated at the end of every task. Test results here are real outputs only.

## Current phase
Platform build P7 — docs, SEO and release preparation (2026-12-06).
Branch `claude/techvisual-master-build-4ulm8o`. The preview
(https://claude-techvisual-master-bui.techvisual.pages.dev) was redeployed with
the platform build (`66d8c0a`) on 2026-12-06 at the owner's request.

## Existing functionality retained
- Diagram/animation engine, narration, lesson kit, 12 lesson simulations.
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
- Terminal engine and Kubernetes cluster lab.
- Scenario engine and 32 incidents.
- 10 comparisons; 5 interview sets (6 questions each, rubrics);
  6 assessments with weak-area analysis; 10 projects; 8 workplace tickets.
- My Learning dashboard; About, Privacy and Sponsors pages.
- 28 required docs; 6 catalogue docs generated from data and tested.

## Completed lessons
12 (all with the full 20-part structure): classes-and-objects, hashing,
stack-and-queue, linked-list, load-balancing, open-a-website,
docker-image-vs-container, kubernetes-node-failure, api-testing,
how-llms-work, rag, ai-agent-loop. 84 more are planned (CURRICULUM.md).
Technical review by a person: pending.

## Completed labs
1: Kubernetes cluster lab. Planned: networking, Kafka, database, API testing, AI evaluation.

## Completed projects
10 project briefs published (PROJECT_CATALOGUE.md). These are briefs with
checklists for learners; TechVisual does not grade submissions.

## Test results (real runs, 2026-12-06, at commit 78815f6 plus docs)
- `npm run lint`: clean. `npm run typecheck`: clean.
- `npx vitest run`: 391 passed (391), including the 6 catalogue-docs checks.
- `npx playwright test --trace off` (desktop + 375px mobile, axe): 293 passed,
  0 failed (some tests are skipped by design on one viewport).
- Main JS chunk: 338 KB (109 KB gzipped). Prerender: 139 pages, 110 indexable.

## Pending tasks
- Planned labs (networking first) and lessons for focus-path skills.
- Diagram speed, zoom and fullscreen.
- Lighthouse pass on new page types; manual screen-reader pass.

## Known defects
None open. See KNOWN_LIMITATIONS.md for scope limits.

## Current blockers (owner decisions)
- Enable Cloudflare Web Analytics (external account change; ANALYTICS_SETUP.md).
- Production deployment (the preview is live; production needs approval).
- Confirm AppDoctor and CareerKit URLs before they are linked.

## Next implementation task
Networking lab (simulated `dig`, `curl`, `traceroute`, `ss`) using the
terminal engine, with tasks, e2e and unit tests; then move it out of `PLANNED_LABS`.
