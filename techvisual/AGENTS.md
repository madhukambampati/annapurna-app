# AGENTS.md — working on TechVisual

Permanent instructions for AI agents and human contributors. These rules
override convenience. If a session is interrupted or compacted, read this file,
then `ROADMAP.md`, `ARCHITECTURE.md` and `PROGRESS.md`, and resume from the
"Next implementation task" in `PROGRESS.md`. Do not regenerate work that is
already done.

**TechVisual — Learn. Visualize. Practice. Grow Your Career.** A free, static,
privacy-first technical learning platform for students, graduates,
career switchers and working IT professionals.

## Read first
- `REQUIREMENTS.md` — scope and functional requirements (source of truth)
- `ARCHITECTURE.md` — code layout, engines and layering rules
- `CONTENT_STANDARDS.md` and `LESSON_SCHEMA.md` — how to write lessons
- `ROADMAP.md` — phases and acceptance criteria
- `PROGRESS.md` — current state, real test results, next task
- `DECISIONS.md` — architectural decisions and why

## Commands (run from `techvisual/`)

```bash
npm ci                 # install
npm run dev            # dev server
npm run lint           # ESLint (incl. jsx-a11y, react-hooks)
npm run typecheck      # tsc
npm test               # Vitest unit/component tests
npm run test:e2e       # Playwright E2E + axe (builds and serves on :4173)
npm run build          # static build + prerendered routes into dist/ (set SITE_URL)
```

All four checks (lint, typecheck, test, test:e2e) must pass before a change is
done. Record the real results in `PROGRESS.md`. Never fabricate test results.

## Product philosophy (permanent)
- **Free core learning.** No registration, paywalls, credits or subscriptions.
- **Zero recurring cost target.** Learning runs in the browser on free static
  hosting. No remote learning database, server-side execution of learner code
  or paid AI APIs. The only approved server feature is the production footer
  counter at `/api/visitors` with its own Cloudflare Free D1 database
  ([VISITORS.md](VISITORS.md)). If unavailable, hide counts and keep learning
  working. Never upgrade a service automatically.
  If a feature seems to need paid infrastructure, find a local/free
  alternative; if none exists, document it and ask the owner first.
- **Privacy first.** Learning progress, quiz answers, notes, imported files and
  code stay in the browser. Counter reports may contain only a random site ID
  for this browser and idle duration. Honour Do Not Track and Global Privacy
  Control. Cloudflare Web Analytics remains off pending separate approval.
  No cookies for tracking, no fingerprinting, no session
  recording, no third-party ad trackers, no custom telemetry without owner
  approval.
- **Honesty.** Simulations are labelled as simulations. Never present
  precomputed output as live model inference. Never fabricate visitor counts,
  sponsors, reviews, rankings, community activity, expert validation or
  test results. Certificates describe completed TechVisual activities only and
  never imply accreditation. Virtual workplace work is not real employment.
- **Original content.** Edufly.dev and other platforms are product research
  references only: never copy their code, branding, layout, lessons or images.
- **Fresher roadmaps.** Start with a concrete first step. Each milestone needs
  learning material, a practical task, a finish condition and source links.
  Existing skills and prerequisites stay available for deeper study.
- **Sponsorship-ready, not ad-driven.** Sponsors are static, clearly labelled,
  never influence technical content or assessments. Never invent sponsors.

## Permanent product decisions (owner, 2026-12-07)
- **Narration is optional and off initially.** Keep diagram Read aloud (D-020)
  and opt-in workshop step narration. Workshops use local device voices, retain
  written captions, and must never download voice assets or use paid speech APIs.
  Ignore and clear the retired narration preference.
- **Visual learning is the core.** Every lesson has an animated diagram with a
  simple view and a technical view (D-019); diagrams must never overlap or draw
  arrows through boxes (`src/lessons/layout.test.ts`).
- **Beginner-friendly explanations and technical accuracy are both mandatory.**
  Use a professional visual tone for adult learners. Choose realistic work
  scenarios and meaningful technical visuals. Avoid childlike illustrations.
  Explain the main idea in everyday language before the first example,
  command, diagram, prediction or exercise. Apply this rule to topic pages,
  roadmap steps, labs and lessons, including direct workshop links. For
  lessons, write all six introduction fields in LESSON_SCHEMA.md. Keep the
  definition and purpose visible without a click. The self-check is optional,
  unscored and independent of completion. Test all entry routes and narration.
  Each step says what happens, who acts, why, what moves, what changes and what
  comes next.
- **Interactives must teach something.** No decorative widgets; every control
  changes an outcome the learner can see and explain.
- **Practical learning stays core:** execution in the browser where feasible,
  experimentation, debugging ("break it") and projects.
- **Free, private and accessible.** No paid infrastructure without owner approval.
- Use Deep Navy `#0f2040`, Teal `#0ea5a4` and Amber `#f59e0b` for the
  site identity. Use the accessible text and control pairs from
  `src/styles/global.css` on light and dark surfaces.
- **Diagram colours:** blue normal, green success, red failure, amber warning, purple
  AI, grey inactive, and never colour alone (always a text label too).

## Owner approval required for
Spending or paid services; public production deployment; major architectural
deviations; destructive Git operations; external account changes; genuine
blockers. Routine development phases do not need approval: continue to the
next incomplete task.

## Engineering rules
- **Engines are pure TypeScript** (`src/engine`, `src/platform/*`,
  `src/lessons/<id>/sim.ts`): deterministic (seeded RNG, no `Math.random`,
  no `Date.now()` inside logic — pass time in), no React, no DOM, unit-tested.
- **Reuse shared engines** (diagram/animation, simulation, terminal, scenario,
  quiz, assessment, roadmap, progress, search, gamification) instead
  of writing per-lesson implementations.
- **Simulated terminals** only accept commands they implement; unknown
  commands fail with a clear message. Never execute real shell commands.
- **Storage:** only via `src/lib/storage.ts` (never throws). Every key is listed
  in `STORAGE_KEYS` and in `PRIVACY.md`.
- **Content** is typed data (`src/data/**`) or validated JSON (`content/**`),
  checked by unit tests (references resolve, no placeholders, required
  sections present, references listed, last-reviewed date set).
- Previews and local builds must keep `noindex` in initial HTML and after
  navigation. Follow `DEPLOYMENT.md` for the production-only search policy.
  Never override Cloudflare's preview header.
- **Unfinished work is labelled** "Planned" and is not indexed. Never claim a
  career path, lab or lesson is complete because its navigation page exists.
- **Languages**. Keep the optional Telugu homepage, translated web request
  controls and English defaults in sync in `src/i18n/ui/{en,te}.json`. Clearly
  identify the English lessons and labs. Keep unpublished Telugu lesson files
  disabled pending review. Test both home views, including navigation back to
  English material, blocked storage and keyboard use. Help supports English,
  Telugu, Hindi and Tenglish answers independently of the homepage choice.
- TypeScript strict; no `any`; small pure functions.
- Accessibility: native elements first, visible focus, 44px touch targets, text
  alternatives for every diagram step, `prefers-reduced-motion` honoured,
  colour contrast WCAG AA in light and dark themes.
- Mobile-first CSS in `src/styles/*.css`; test at 375px. Lazy-load routes,
  labs and heavy engines.
- E2E selectors: `data-testid` for controls, roles/labels where stable.
- Security: strict CSP (`src/seo/pages.ts`), no `dangerouslySetInnerHTML` with
  untrusted input, imported files validated and size-limited, external links
  `rel="noopener noreferrer"`, no secrets in the bundle.

## Content quality
- Technical accuracy is mandatory. Use official documentation; list sources in
  every lesson's references; record a last-reviewed date.
- Separate simplifications from real production behaviour.
- Explain why a technology exists, how it works, when to use it, and what
  happens when it fails. No shallow filler, no placeholder text in published
  content.
- Never label content as expert-reviewed unless the owner confirms a review.

## Documentation upkeep
- After changing topics, lessons, labs, career paths, incidents, projects or
  workplace tickets, run `npm run docs:catalogue` and commit the regenerated
  docs (a unit test fails if they are stale). Never hand-edit those six files.
- Record architecture choices in `DECISIONS.md`, user-visible changes in
  `CHANGELOG.md`, scope gaps in `KNOWN_LIMITATIONS.md`, and real test results
  and the next task in `PROGRESS.md`.
- Release steps: `RELEASE_CHECKLIST.md`. Test strategy: `QA_MASTER_PLAN.md`.
