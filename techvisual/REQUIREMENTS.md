# TechVisual — Requirements

Source of truth for scope. Changes need owner approval.

## 1. MVP scope (do not expand)

Exactly nine lessons: the five MVP lessons, plus four programming basics
lessons the owner added on 2026-12-04.

| # | Lesson | Category | Route id |
|---|--------|----------|----------|
| 1 | How does load balancing work? | System Design | `load-balancing` |
| 2 | What happens when you open a website? (incl. DNS) | Networking | `open-a-website` |
| 3 | Docker image vs container | DevOps | `docker-image-vs-container` |
| 4 | What happens when a Kubernetes node fails? | Kubernetes | `kubernetes-node-failure` |
| 5 | How does API testing work? | Software Testing | `api-testing` |
| 6 | Classes, objects and OOP | Programming basics | `classes-and-objects` |
| 7 | Hashing and hash tables | Programming basics | `hashing` |
| 8 | Stacks and queues | Programming basics | `stack-and-queue` |
| 9 | Linked lists | Programming basics | `linked-list` |

Other categories (currently Cloud, Databases, Security) appear on the home page
as **"Coming soon" only** — no links, no lesson pages. No lesson outside this
list is built without owner approval.

## 2. Functional requirements

### FR-1 Lesson structure (every lesson, both languages)
1. Real-life analogy
2. Technical explanation
3. Animated diagram with **play, pause, step forward, step back, restart**, and a
   text description of each step
4. Interactive experiment: sliders/toggles change values; results update live
5. Break the system: trigger failures and observe recovery
6. Interview prep: **exactly 5** scenario questions with expandable answers
7. A visible **"Last reviewed"** date

### FR-2 Languages
- English (`en`) and Telugu (`te`). Hindi is a later phase.
- Language switcher on every page; the choice is remembered in `localStorage`.
- All UI strings are translatable (no hard-coded user-facing text in components).
- Every Telugu file is marked `"machine-drafted, needs owner review"` until the
  owner approves it, and Telugu pages show a visible notice while it is a draft.

### FR-3 Routing & SEO
- One static, indexable route per lesson per language: `/en/<id>`, `/te/<id>`.
- Each route has its own `<title>`, meta description, canonical, `hreflang`
  alternates and Open Graph tags including an OG image.
- `/` redirects to the remembered language, else a Telugu browser preference, else English.

### FR-4 Progress
- Section completion and last visit per lesson, stored in `localStorage` only.
- All storage access wrapped in try/catch; the site works when storage is blocked.

## 3. Non-functional requirements

| Area | Requirement |
|------|-------------|
| Platform | React + TypeScript + Vite, static build only; no backend; no paid APIs |
| Hosting | Cloudflare Pages free tier (deploy only with owner approval) |
| Privacy | No accounts, no cookies, no third-party scripts. Cookieless aggregate analytics (e.g. Cloudflare Web Analytics) only after owner approval |
| Mobile | Every lesson fully usable at 375px width; touch targets ≥ 44px |
| Accessibility | WCAG 2.1 AA: keyboard navigation, ARIA labels on interactive controls, sufficient contrast, `prefers-reduced-motion`, text description of each animation step |
| Performance | Each lesson lazy-loaded; Lighthouse ≥ 90 Performance, Accessibility, SEO |
| Accuracy | Correct, conservative content; no invented statistics or vendor claims; simulations labelled as simplified models |
| Determinism | Simulation logic is plain TypeScript, deterministic (seeded randomness only) and unit-tested |

## 4. Testing requirements

- Vitest unit tests for all simulation and engine logic.
- Playwright E2E per lesson: loads in both languages; animation controls work;
  experiment changes output; failure scenario runs and recovers; works at 375px.
- axe accessibility checks (WCAG 2.1 A/AA) in Playwright.
- GitHub Actions CI: lint, type check, unit tests, E2E tests.

## 5. Hard rules

- Do not purchase domains, subscriptions, APIs or infrastructure.
- No sponsor logos, ads or affiliate links in the MVP.
- Do not expand scope beyond the nine lessons above.
- Prefer a small, accurate, polished product over a large one.
