# TechVisual — Roadmap

Phases 1–7 built the original lesson site. Since the platform brief of
2026-12-06, routine phases continue without waiting for approval (AGENTS.md);
spending, public deployment, external account changes, major architecture
changes and destructive Git operations still need the owner.

## Programming practice · in testing

Test all five courses with first-time learners. Have each learner write a new program without seeing the solution, explain one failing input and rerun a project test. Track assisted and independent attempts separately during the session. Keep answers and code local. Check spoken feedback on physical devices.

## Programming courses · released 2026-12-17

- Retain the five original modules in each language and build from the first example to a tested portfolio assignment. See [the generated syllabus](CURRICULUM.md#programming-courses) for the exact coverage and references.
- Require a prediction, two traced inputs and a checked repair per workshop. Keep full-language projects separate from the supported subset that runs in the browser.
- Validate with the real toolchain when changing an example. Gate release on saved progress compatibility, keyboard and phone navigation, offline access and the normal release checks.
- Follow up with independent learner trials and technical review before expanding the scope of the interpreter or adding framework-specific courses.

## Phase 1 — Foundations ✅ (approved)

Repo setup, docs, lesson engine, i18n, layout, CI.

Acceptance criteria:
- [x] Vite + React + TypeScript project builds to static files (`npm run build`).
- [x] Docs: AGENTS, PRODUCT_VISION, REQUIREMENTS, ARCHITECTURE, ROADMAP, CONTENT_GUIDE (now CONTENT_STANDARDS).
- [x] Lesson engine: nodes, connectors, moving packets, node states
      (healthy/degraded/down), timeline steps; play/pause/next/prev/restart;
      text description per step; compact layout for phones; reduced motion.
- [x] Engine logic is pure TypeScript with unit tests; diagram configs are validated.
- [x] i18n: English + Telugu UI strings, key-parity tests, switcher remembered in
      localStorage, `<html lang>` follows the route, Telugu draft notice.
- [x] Layout: header, skip link, language switcher, footer; home page lists the
      5 lessons and "Coming soon" categories; lesson routes lazy-loaded.
- [x] Progress tracking helpers (localStorage, try/catch, corrupt-data safe).
- [x] CI workflow: lint, type check, unit tests, Playwright E2E + axe.
- [x] Engine preview page (`/en/engine-preview`, noindex) passes E2E + axe at desktop and 375px.

## Phase 2 — Lesson 1: Load Balancing (reference implementation) ✅ approved

Acceptance criteria:
- [x] `content/load-balancing/en.json` and `te.json` complete and valid
      (Telugu marked machine-drafted).
- [x] All six sections + "Last reviewed" date render in both languages.
- [x] Animated diagram: users → load balancer → 3 servers, 12 described steps
      including crash, detection by health checks, rerouting and recovery.
- [x] Experiment: servers (1–6), traffic (20–400 req/s), algorithm (round robin /
      least connections), slow-requests toggle; live per-server load and status.
- [x] Break it: crash/restart any server, health checks on/off, step or run
      second by second; failed requests, rotation changes and an event log.
- [x] Simulation in `src/lessons/load-balancing/sim.ts`, deterministic, unit-tested.
- [x] E2E: both languages, controls, experiment output changes, failure and
      recovery (with and without health checks), 375px, axe clean.
- [x] Progress recorded per section in localStorage.
- [x] **Owner review** before Phase 3.

## Phase 3 — Lessons 2–5 on the same engine ✅ (awaiting owner review)

Same acceptance criteria as Phase 2 for each lesson. Any engine change needed
is generic (benefits all lessons), with tests.

- [x] **open-a-website** — DNS lookup (cached / resolver / full), TCP, TLS 1.2 vs 1.3,
      HTTP; experiment on round trips; break DNS, resolver, certificate, server.
- [x] **docker-image-vs-container** — build/push/pull/run; disk sharing and layer
      cache experiment; crash, remove, volume and restart-policy break panel.
- [x] **kubernetes-node-failure** — heartbeats, NotReady, eviction wait, rescheduling;
      pod placement / spread experiment; fail and repair nodes, tuned eviction wait.
- [x] **api-testing** — arrange/act/assert; assertion-vs-bug matrix with false
      alarms; orders test suite with faults and a deploy gate.
- [x] Generic engine additions: tall nodes with persisting notes, per-node state
      labels, shared `EventLog`/`Pill`, `lessonContentSuite` for content tests.
- [x] Telugu content for every lesson, marked machine-drafted.
- [x] Owner approved continuing to Phase 4 and 5 without waiting (Telugu drafts still need review).

## Phase 4 — Home page, SEO routes, accessibility and performance pass ✅

- [x] Final home page with progress per lesson (not started / x of 6 / completed),
      read from `localStorage` defensively.
- [x] Build-time prerendering: static HTML for all 12 `/en/*` and `/te/*` routes
      with title, description, canonical, hreflang, OG/Twitter tags, an OG image
      and a no-JavaScript fallback.
- [x] `sitemap.xml` (with hreflang alternates) and `robots.txt`.
- [x] Lighthouse ≥ 90 on home + each lesson in both languages (see below).
- [x] Keyboard pass: every page tabbed through end to end, no traps, visible
      focus on every stop; 44px targets for the back link and toggle labels.
- [ ] Screen-reader pass with a real screen reader (NVDA/VoiceOver/TalkBack):
      needs a person. Automated axe checks pass on every page.

Lighthouse 12, default mobile emulation, local `vite preview`
(Performance / Accessibility / Best practices / SEO):

| Page | en | te |
|---|---|---|
| Home | 99 / 100 / 100 / 100 | 98 / 100 / 100 / 100 |
| Load balancing | 98 / 100 / 100 / 100 | 96 / 100 / 100 / 100 |
| Opening a website | 98 / 100 / 100 / 100 | 96 / 100 / 100 / 100 |
| Docker image vs container | 97 / 100 / 100 / 100 | 96 / 100 / 100 / 100 |
| Kubernetes node failure | 98 / 100 / 100 / 100 | 96 / 100 / 100 / 100 |
| API testing | 97 / 100 / 100 / 100 | 96 / 100 / 100 / 100 |

CLS is 0 on every page; LCP 1.7–2.5 s on simulated slow 4G.

## Phase 5 — Cloudflare Pages deployment config ✅ (not deployed)

- [x] Build settings documented in `DEPLOYMENT.md` (root `techvisual`,
      `npm ci && npm run build`, output `dist`, `SITE_URL`, Node 22 / `.nvmrc`).
- [x] `_headers` generated at build time: strict CSP (same-origin CSS,
      no inline scripts), framing, referrer, permissions, COOP, HSTS; one-year
      immutable caching for hashed assets. Verified by an e2e test.
- [x] Routing: prerendered `.html` files plus Cloudflare's SPA fallback; no
      `_redirects` needed.
- [ ] Optional cookieless analytics: documented, **not enabled** (needs owner approval).
- [ ] **No deployment without owner approval.**

## Phase 6 — Programming basics ✅ (owner-requested, 2026-12-04)

The owner asked for the core programming topics. Same acceptance criteria as
Phase 2 for each lesson, in a new "Programming basics" category.

- [x] **classes-and-objects** — class as blueprint, objects, shared references vs
      copies; encapsulation protects an invariant; inheritance and polymorphism.
- [x] **hashing** — hash to bucket, collisions with chaining, load factor and
      resizing; good vs weak hash functions; a key mutated after insertion is lost.
- [x] **stack-and-queue** — call stack push/pop, FIFO print queue; same items into a
      stack and a queue; recursion without a base case overflows the stack.
- [x] **linked-list** — head, next pointers, insert and delete by relinking; array vs
      linked list step counts with a tail pointer; wrong insert order, cycles, Floyd.
- [x] Generic engine additions: directed connectors (arrowheads) and nodes and
      connectors that start hidden and appear or disappear in a step.
- [x] Telugu content for every lesson, marked machine-drafted.
- [x] Lighthouse ≥ 90 on the four new pages in both languages (Performance 93–97,
      Accessibility / Best practices / SEO 100). Automated axe checks pass.
- [ ] Owner review of the four lessons and their Telugu drafts.

## Phase 7 — AI lessons, voice narration, English-only ✅ (owner-requested, 2026-12-05)

- [x] Site served in English only; Telugu kept in the repository behind
      `PUBLISHED_LANGUAGES`, old `/te` links redirect to English.
- [x] Voice narration with the browser's built-in voices (disabled on
      2026-12-07, D-017).
- [x] New "AI & Agentic AI" category and node icons (model, tool).
- [x] **how-llms-work**: tokens, next-token probabilities, sampling loop;
      temperature experiment; context-window overflow and summarising.
- [x] **rag**: index, embed, retrieve, generate with citations; top-k
      experiment; no retrieval, stale index, missing document, strict mode.
- [x] **ai-agent-loop**: think, tool call, observe; tools and step budget
      experiment; runaway loop and prompt injection with their guardrails.
- [ ] Owner review of the three AI lessons.
- [ ] Telugu drafts for the AI lessons (only if Telugu is published again).

## Platform build (owner brief, 2026-12-06)

### P1 — Shell, catalogue and progress ✅
- [x] Language-free URLs with 301s from old paths (D-003); navigation with all 14 brief sections plus Privacy;
      dark/light/system theme; search; bookmarks.
- [x] Topic catalogue with published and planned lessons; progress v2 with
      migration, XP, levels, streaks and badges (no leaderboard).

### P2 — Career paths and roadmaps ✅ (5 focus paths)
- [x] 22 career paths with skill graphs (roadmap engine, validated, acyclic).
- [x] Focus paths: QA Automation, DevOps, Cloud, AI Engineer, Agentic AI.
- [ ] Remaining 17 paths: move from draft to focus as their lessons ship.

### P3 — Lesson upgrade ✅
- [x] All lessons follow the 20-part structure (LESSON_SCHEMA.md), enforced by tests.
- [x] ModelLesson kit; 21 focus-path lessons built on it (33 published).
- [ ] More lessons: 63 planned (CURRICULUM.md), prioritised by the focus paths.

### P4 — Terminal and labs ✅
- [x] Terminal engine; Kubernetes cluster lab.
- [x] Networking, Kafka, database, API testing and AI evaluation labs.
- [x] Add Watch, Guided practice and Challenge to Linux, Git, Docker, Kubernetes
      and SQL. Check typed commands against simulator results and keep existing
      full-lab credit separate.

### P5 — Troubleshooting ✅
- [x] Scenario engine and 32 incidents across Kubernetes, Docker, Linux,
      networking, platform, databases, Kafka, QA and AI.

### P6 — Practice and career preparation ✅
- [x] 10 comparisons; interview sets with rubrics for the 5 focus paths;
      6 assessments with weak-area analysis; 10 projects; 8 workplace tickets.
- [x] My Learning dashboard with export, import and delete-all.
- [x] About, privacy and sponsors pages (no sponsors).

### P7 — Docs, SEO and release preparation (in progress)
- [x] Prerendered pages, sitemap and 301s for every route; 28 required docs.
- [ ] Owner: enable Cloudflare Web Analytics (ANALYTICS_SETUP.md).
- [x] Preview redeployed with the platform build (66d8c0a, owner request).
- [ ] Lighthouse pass on the new page types; manual screen-reader pass.

### Next
- [x] Planned labs.
- [x] Diagram speed control, zoom and fullscreen.
- [ ] Remaining focus-path lessons, then the other 17 paths' lessons.
- [ ] Verify AppDoctor and CareerKit URLs with the owner before linking them.

## Visual learning redesign ✅ (owner brief, 2026-12-07)

- [x] Audio narration disabled and isolated; old preferences cleared; speech
      cancelled on navigation; autoplay never waits for speech (D-017).
- [x] Step facts on every step: what moves, what changes, why, what is next.
- [x] Simple and technical views with a toggle, on all 33 lessons (D-019).
- [x] Reference lessons redesigned: Kubernetes self-healing, RAG, API testing
      (in-browser request builder against a mock API).
- [x] Layout test for every diagram (no overlaps, no arrows through boxes).
- [ ] Owner review of the simple-view analogies.
- [ ] Owner: enable Cloudflare Web Analytics (still off).
- [ ] Preview redeploy with this build (needs owner go-ahead).

## Later (not in MVP, needs owner approval)

Hindi; Telugu re-publication after review; offline support; optional on-device AI (D-009).

## Fresher-first roadmap and Learning Help

- Put a saved, ordered checklist ahead of the detailed prerequisites on every
  career path. State what to learn, what to practise, and how to verify that
  the learner is ready for the next step.
- Use AI Engineering, Networking and Cloud Engineering as the reference
  implementations for detailed beginner roadmaps. Keep first steps actionable,
  link to existing TechVisual content, and cite original sources.
- Keep multilingual study notes available without setup. Offer optional local
  generation on compatible devices only after download confirmation. Review
  answer quality and latency in English, Telugu, Hindi and Tenglish before
  making a production quality claim for generated answers.
