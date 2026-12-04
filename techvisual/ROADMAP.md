# TechVisual — Roadmap

After each phase: summarise what was built, test results and open questions,
then **wait for owner approval** before starting the next phase.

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
- [ ] **Owner review** before Phase 4 (including the Telugu drafts).

## Phase 4 — Home page, SEO routes, accessibility and performance pass

- [ ] Final home page (progress indicators per lesson).
- [ ] Build-time prerendering: static HTML for every `/en/*` and `/te/*` route
      with title, description, canonical, hreflang, OG tags and an OG image.
- [ ] `sitemap.xml` and `robots.txt`.
- [ ] Lighthouse ≥ 90 Performance, Accessibility, SEO on home + each lesson
      (both languages), recorded in the phase summary.
- [ ] Manual keyboard and screen-reader pass.

## Phase 5 — Cloudflare Pages deployment config

- [ ] Build settings, headers (security headers, caching), redirects documented.
- [ ] Optional cookieless analytics snippet behind owner approval.
- [ ] **No deployment without owner approval.**

## Later (not in MVP, needs owner approval)

Hindi; more lessons and categories; dark theme; offline support.
