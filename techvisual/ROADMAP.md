# TechVisual — Roadmap

After each phase: summarise what was built, test results and open questions,
then **wait for owner approval** before starting the next phase.

## Phase 1 — Foundations ✅ (awaiting owner review)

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

## Phase 2 — Lesson 1: Load Balancing (reference implementation)

Acceptance criteria:
- [ ] `content/load-balancing/en.json` and `te.json` complete and valid
      (Telugu marked machine-drafted).
- [ ] All six sections + "Last reviewed" date render in both languages.
- [ ] Animated diagram: client → load balancer → servers, with step descriptions.
- [ ] Experiment: e.g. number of servers, algorithm (round robin / least
      connections), request rate; live per-server load output.
- [ ] Break it: take a server down; health checks remove it; traffic shifts; recovery.
- [ ] Simulation in `src/lessons/load-balancing/sim.ts`, deterministic, unit-tested.
- [ ] E2E: both languages, controls, experiment output changes, failure and
      recovery, 375px, axe clean.
- [ ] **Stop and ask the owner to review** before Phase 3.

## Phase 3 — Lessons 2–5 on the same engine

Same acceptance criteria as Phase 2 for each of: open-a-website (incl. DNS),
docker-image-vs-container, kubernetes-node-failure, api-testing. Any engine
change needed is generic (benefits all lessons), with tests.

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
