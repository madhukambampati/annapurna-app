# TechVisual roadmap

The phases below carry forward the published visual-learning platform. Run the
relevant tests in each phase and update PROGRESS.md before moving on. Public
deployment and expenditure require owner approval.

| Phase | Scope and acceptance |
| --- | --- |
| 0–1 | Audit branch and deployment, reproduce baseline, preserve existing routes, add career navigation and local progress compatibility. |
| 2–4 | Finish a QA module from prerequisite to incident and validation. Extend to original Playwright projects, test data, CI, workplace and assessment rubrics before opening more incomplete paths. |
| 5–6 | Build DevOps, Cloud, AI and Agentic AI tracks with prerequisite foundations, deterministic labs and technically accurate behavior. |
| 7–9 | Publish production incidents, simulated workplace roles and state-aware command sets, then portfolio projects with measurable verification. |
| 10–12 | Publish interview banks, assessments, comparisons and local dashboard and completion features. |
| 13–14 | Expand remaining tracks after initial-track QA. Benchmark optional local models with device and privacy gates. |
| 15–16 | Validate deployment-specific analytics, SEO, sponsor and companion links. Add offline functionality and verify mobile resource budgets. |
| 17–18 | Perform release QA and prepare the existing static deployment for owner approval. |

## Historical visual lesson phases

The phase numbers below refer to the original visual lessons programme.

## Phase 1 — Foundations ✅ (approved)

Repo setup, docs, lesson engine, i18n, layout, CI.

Acceptance criteria:
- [x] Vite + React + TypeScript project builds to static files (`npm run build`).
- [x] Docs: AGENTS, PRODUCT_VISION, REQUIREMENTS, ARCHITECTURE, ROADMAP, CONTENT_GUIDE.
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
- [x] `_headers` generated at build time: strict CSP (hash-allowed inline CSS,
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
- [x] Voice narration with the browser's built-in voices: diagram steps read
      aloud (autoplay waits for each step), Listen buttons on text sections.
- [x] New "AI & Agentic AI" category and node icons (model, tool).
- [x] **how-llms-work**: tokens, next-token probabilities, sampling loop;
      temperature experiment; context-window overflow and summarising.
- [x] **rag**: index, embed, retrieve, generate with citations; top-k
      experiment; no retrieval, stale index, missing document, strict mode.
- [x] **ai-agent-loop**: think, tool call, observe; tools and step budget
      experiment; runaway loop and prompt injection with their guardrails.
- [ ] Owner review of the three AI lessons.
- [ ] Telugu drafts for the AI lessons (only if Telugu is published again).

## Later (not in MVP, needs owner approval)

Hindi; more lessons and categories; dark theme; offline support.
