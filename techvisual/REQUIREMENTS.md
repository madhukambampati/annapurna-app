# TechVisual — Requirements

The owner-approved scope is the phased career-learning platform. The table below records the published baseline. [ROADMAP.md](ROADMAP.md) sequences the implementation and [PROGRESS.md](PROGRESS.md) records actual coverage.

## 1. Published lesson baseline

Exactly twelve lessons: the five MVP lessons, four programming basics lessons
the owner added on 2026-12-04, and three AI lessons the owner added on
2026-12-05.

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
| 10 | How an LLM writes a reply | AI & Agentic AI | `how-llms-work` |
| 11 | RAG: answers from your own documents | AI & Agentic AI | `rag` |
| 12 | The AI agent loop | AI & Agentic AI | `ai-agent-loop` |

Other categories (currently Cloud, Databases, Security) appear on the home page
as **"Coming soon"** until substantive lessons are available. The owner-approved
roadmap governs expansion.

## 2. Functional requirements

### FR-1 Retained six-part lesson structure

The expanded lesson standard is in [CONTENT_STANDARDS.md](CONTENT_STANDARDS.md).
1. Real-life analogy
2. Technical explanation
3. Animated diagram with **play, pause, step forward, step back, restart**, and a
   text description of each step
4. Interactive experiment: sliders/toggles change values; results update live
5. Break the system: trigger failures and observe recovery
6. Interview prep: **exactly 5** scenario questions with expandable answers
7. A visible **"Last reviewed"** date

### FR-2 Languages
- **Published now: English only** (owner decision, 2026-12-05). Telugu (`te`)
  stays in the repository and can be switched back on in
  `src/i18n/languages.ts` (`PUBLISHED_LANGUAGES`). Hindi is a later phase.
- While only one language is published there is no language switcher and no
  hreflang; old `/te/...` links redirect to the English page.
- All UI strings are translatable (no hard-coded user-facing text in components).
- Every Telugu file is marked `"machine-drafted, needs owner review"` until the
  owner approves it, and Telugu pages show a visible notice while it is a draft.
  Lessons added while Telugu is unpublished (the AI lessons) have no Telugu file
  yet; one is required before Telugu is published again.

### FR-3 Routing & SEO
- One static, indexable route per lesson per published language: `/en/<id>`.
- Each route has its own `<title>`, meta description, canonical, `hreflang`
  alternates and Open Graph tags including an OG image.
- `/` redirects to the remembered language, else a matching browser preference, else English
  (only published languages count).

### FR-4 Voice narration
- Diagram steps can be read aloud (speaker button in the diagram controls);
  while narration is on, autoplay waits for each step to finish being read.
- Analogy and explanation sections have a "Listen" button.
- Uses the browser's built-in speech synthesis (Web Speech API): free, on the
  device, no network calls. Nothing is spoken on page load. Where the browser
  has no voice for the page language, the controls are hidden.

### FR-5 Progress
- Store section completion, last visits, selected path and scenario completion locally.
- Provide bounded JSON backup, restore and reset without an account.
- All storage access wrapped in try/catch; the site works when storage is blocked.

## 3. Non-functional requirements

| Area | Requirement |
|------|-------------|
| Platform | React + TypeScript + Vite, static build only; no backend; no paid APIs |
| Hosting | Cloudflare Pages free tier (deploy only with owner approval) |
| Privacy | No mandatory accounts, cookies or custom telemetry. Production aggregate traffic measurement uses the approved Cloudflare Web Analytics integration. |
| Mobile | Every lesson fully usable at 375px width; touch targets ≥ 44px |
| Accessibility | WCAG 2.1 AA: keyboard navigation, ARIA labels on interactive controls, sufficient contrast, `prefers-reduced-motion`, text description of each animation step |
| Performance | Each lesson lazy-loaded; Lighthouse ≥ 90 Performance, Accessibility, SEO |
| Accuracy | Correct, conservative content; no invented statistics or vendor claims; simulations labelled as simplified models |
| Determinism | Simulation logic is plain TypeScript, deterministic (seeded randomness only) and unit-tested |

## 4. Testing requirements

- Vitest unit tests for all simulation and engine logic.
- Playwright E2E per lesson: loads in every published language; animation controls work;
  experiment changes output; failure scenario runs and recovers; works at 375px.
- axe accessibility checks (WCAG 2.1 A/AA) in Playwright.
- GitHub Actions CI: lint, type check, unit tests, E2E tests.

## 5. Hard rules

- Do not purchase domains, subscriptions, APIs or infrastructure.
- Keep sponsorship disabled until the owner approves actual placements.
- Complete and validate the first track before expanding parallel partial tracks.
- Prefer a small, accurate, polished product over a large one.

## 6. Career learning acceptance

Use the existing framework and shared diagram and simulation engine. Make
roadmaps explicit about prerequisites, working and planned content, deliverables,
and completion criteria. Prioritize QA Automation / SDET, DevOps, Cloud,
AI and Agentic AI. Finish the first track before broad catalogue expansion.

Provide stateful local labs, incident diagnosis and recovery, role-based
workplace assignments, curated interviews, rubric-based assessments and
portfolio-ready projects. Publish stable URLs only when the linked learning
experience is substantive. Use evidence-based completion and keep private
inputs out of URLs, metadata and analytics.

Maintain local progress, preferences and backup workflows without learner
registration. Evaluate optional on-device AI against device compatibility,
model size, commercial licensing, local-only inference and download consent.
