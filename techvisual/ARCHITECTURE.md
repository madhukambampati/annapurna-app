# TechVisual — Architecture

## Overview

A static single-page app (React 19 + TypeScript + Vite), deployable to
Cloudflare Pages. The application requires no backend or cookies. Cloudflare Pages analytics is an owner-configured deployment option.

```
techvisual/
├── content/<lesson-id>/{en,te}.json   # every word a learner reads
├── src/
│   ├── engine/                        # lesson engine — pure TS, no React
│   │   ├── types.ts                   # Scene, DiagramNode, Connector, Packet, TimelineStep
│   │   ├── timeline.ts                # play/pause/next/prev/restart state machine
│   │   ├── frame.ts                   # resolve what the diagram shows at step N
│   │   ├── layout.ts                  # wide vs compact (phone) layout
│   │   ├── geometry.ts                # connector/packet positions
│   │   ├── validate.ts                # structural checks for diagram configs
│   │   ├── random.ts                  # seeded PRNG for deterministic simulations
│   │   └── react/                     # thin React renderers for the engine
│   │       ├── AnimatedDiagram.tsx    # canvas + controls + live step description
│   │       ├── DiagramCanvas.tsx      # SVG rendering of one frame
│   │       ├── TimelineControls.tsx
│   │       └── useTimeline.ts
│   ├── lesson-kit/                    # reusable lesson UI: sections, sliders,
│   │                                  # toggles, action buttons, interview prep,
│   │                                  # simulation note, last-reviewed date
│   ├── lessons/registry.ts            # the 12 lessons + coming-soon categories
│   ├── lessons/modules.ts             # lazy import of each published lesson's code
│   ├── lessons/<lesson-id>/           # diagram.ts, sim.ts, Experiment.tsx, BreakIt.tsx, Lesson.tsx
│   ├── content/                       # content schema, validator, lazy loader
│   ├── i18n/                          # languages, UI strings, provider, preference
│   ├── lib/                           # safe storage, progress, head tags, media queries
│   ├── pages/                         # route components
│   └── styles/global.css
├── e2e/                               # Playwright specs (+ axe)
└── public/                            # static assets, Cloudflare _redirects
```

## Layers and rules

| Layer | May import | Must not |
|-------|-----------|----------|
| `engine/*.ts` | nothing app-specific | React, DOM, i18n, Math.random |
| `lessons/<id>/sim.ts` | `engine` | React, DOM, Math.random |
| `engine/react`, `lesson-kit` | engine, i18n, lib | lesson-specific code |
| `lessons/<id>/Lesson.tsx` | everything above | hard-coded user-facing text |
| `pages` | everything | — |

**Simulation logic is separate from UI.** A lesson's experiment and failure
behaviour live in `sim.ts` as pure functions of their inputs (plus a seed). The
UI only renders results. This makes simulations deterministic and unit-testable.

## Lesson engine

A diagram is configuration:

```ts
const diagram: DiagramConfig = {
  scene: {
    width: 720, height: 220,
    nodes: [{ id: 'lb', kind: 'loadBalancer', x: 360, y: 110, labelKey: 'node.lb' }, ...],
    connectors: [{ id: 'client-lb', from: 'client', to: 'lb' }, ...],
    compact: { width: 300, height: 480, positions: { lb: { x: 150, y: 160 }, ... } },
  },
  steps: [
    { id: 'send', descriptionKey: 'step.send', activeConnectors: ['client-lb'],
      packets: [{ id: 'r1', connectorId: 'client-lb', direction: 'forward', tone: 'request' }] },
    { id: 'fail', descriptionKey: 'step.fail', nodeStates: { s2: 'down' } },
  ],
};
```

- **Nodes** have a kind (icon), position, label key and state.
- **Node states** (`healthy | degraded | down`) set in a step persist to later
  steps, so stepping backwards restores earlier states correctly (`resolveFrame`).
- **Packets** travel along a connector during one step (`forward` or `reverse`,
  tone `request | response | error`). CSS animates them; with reduced motion
  they are drawn statically at the midpoint.
- **Timeline**: a pure reducer (`timelineReducer`) driven by buttons and a timer.
- **Accessibility**: the SVG is a labelled image; each step's description is
  rendered as text in an `aria-live="polite"` region; all controls are native
  buttons with labels; node state is shown as text, not only colour.
- **Phones**: below 600px the compact layout is used so text stays readable.
- **Validation**: `validateDiagram` + `diagramContentKeys` are run in unit tests
  for every lesson, so a broken reference or missing translation fails CI.

## Lesson composition

`lesson-kit/StandardLesson.tsx` renders the fixed six-part structure (analogy,
explanation, animated diagram, experiment, break it, interview prep), the
"Last reviewed" date, a section menu, simulation notes and progress tracking.
A lesson supplies only its content file, `diagram.ts`, and two panels
(`Experiment`, `BreakIt`) that receive `{ text, onInteract }`. Panels render the
output of pure functions in `sim.ts`. `lessons/load-balancing` is the reference
implementation for lessons 2–5.

## i18n

- UI strings: `src/i18n/ui/{en,te}.json`, flat keys, `{placeholder}` interpolation.
  Unit tests enforce identical key sets and placeholders across languages.
- Lesson text: `content/<lesson-id>/{en,te}.json`, loaded lazily per lesson and
  language via `import.meta.glob`.
- The URL is the source of truth for language (`/en/...`, `/te/...`); the last
  choice is stored in `localStorage` (`techvisual.lang`) and used for `/`.
- `PUBLISHED_LANGUAGES` (in `src/i18n/languages.ts`) decides which languages are
  served. It is `['en']` for now: the prerender, sitemap, OG images, hreflang and
  language switcher only cover published languages, `LangLayout` redirects a
  known but unpublished language to the English page, and `public/_redirects`
  does the same at the Cloudflare edge for old `/te/...` links.
- Telugu font: Noto Sans Telugu, self-hosted via `@fontsource` (no third-party
  font CDN). `unicode-range` means it is only downloaded when Telugu text is shown.

## Voice narration

`src/lib/narration.ts` wraps the Web Speech API (`speechSynthesis`):

- `useVoice(lang)` picks a voice for the page language (on-device voices only)
  and re-reads the list on `voiceschanged`; `null` means narration is hidden.
- One speaker at a time across the page (`speak`, `stopSpeaking`, `useSpeaker`).
- `AnimatedDiagram` speaks the current step's description once the learner has
  used the diagram, and passes the index of the last finished step to
  `useTimeline`, which holds autoplay until the current step has been read
  (with a time-based fallback if a browser never reports the end).
- `ListenButton` reads the analogy and explanation sections.
- E2E tests replace `speechSynthesis` with a fake (`e2e/narration.spec.ts`), so
  they do not depend on the voices installed on a machine.

## Routing

`react-router` with `BrowserRouter`:

- `/` → redirect to preferred language
- `/:lang` → home
- `/:lang/:slug` → lesson (lazy chunk)
- `/:lang/engine-preview` → internal engine QA page (noindex)
- anything else → not found

## Prerendering, SEO and social previews

`npm run build` = `tsc -b && vite build && node scripts/prerender.mjs`.

- `src/seo/meta.ts` holds the shared head rules (title format, canonical,
  hreflang, OG/Twitter tags). `useDocumentHead` uses them at runtime and the
  prerender uses them at build time, so the two cannot drift.
- `src/seo/pages.ts` lists every indexable page (both home pages and each
  published lesson in both languages) and renders: head tags, a `<noscript>`
  fallback with the lesson's title, analogy and explanation, `sitemap.xml`
  (with hreflang alternates) and `robots.txt`. It is unit-tested.
- `scripts/prerender.mjs` bundles `src/seo/pages.ts` for Node with Vite, then
  writes `dist/en.html`, `dist/en/<id>.html`, `dist/te.html`, … It also inlines
  the (≈20 KB) stylesheet into each page to avoid a render-blocking request.
  `dist/index.html` stays the SPA fallback and is marked `noindex,follow`.
- Cloudflare Pages serves `/en/load-balancing` from `en/load-balancing.html`
  and falls back to `index.html` for unknown paths because there is no top-level
  `404.html`. `public/_redirects` only sends unpublished-language paths
  (`/te/...`) to English. `vite preview` behaves the same
  way, which the e2e tests rely on.
- Prerendered tags carry `data-managed`; the client replaces them on navigation
  instead of duplicating them.
- **`SITE_URL`** (build-time environment variable, an https origin) is used for
  canonical, hreflang, `og:url`, `og:image` and the sitemap, both in the
  prerender and in the client (`__SITE_URL__`, defined in `vite.config.ts` from
  `scripts/site-url.mjs`). The default `https://techvisual.pages.dev` is a
  placeholder: set the real origin in the Cloudflare build settings.
- **OG images** (`public/og/<id|home>-<lang>.jpg`, 1200×630) are generated
  from lesson and UI text by `npm run og-images` (Playwright Chromium, Noto Sans
  Telugu) and committed. Re-run after changing a title or summary.

## Storage & privacy

Only three `localStorage` keys (see `src/lib/storage.ts`): `techvisual.lang`,
`techvisual.progress.v1` and `techvisual.narration` (on/off). All access goes through `SafeStorage`, which never
throws. No cookies are set.

## Testing

| Kind | Tool | Location |
|------|------|----------|
| Unit (engine, sims, i18n, content) | Vitest + jsdom | `src/**/*.test.ts(x)` |
| Component | Testing Library | `src/**/*.test.tsx` |
| E2E (desktop + 375px) | Playwright | `e2e/*.spec.ts` |
| Accessibility | axe-core via Playwright | `e2e/helpers.ts` |

CI: `.github/workflows/techvisual-ci.yml` (repo root) runs lint, type check,
unit and E2E tests on every push/PR touching `techvisual/`.

## Career learning

`src/learning/catalogue.ts` defines the public career and scenario paths and the
QA lesson sequence. The language-prefixed lesson URLs remain canonical.
Career, incident, and dashboard code is lazy-loaded. Public career, incident and project
pages use the same static metadata and sitemap pipeline as the lesson library.
The dashboard is excluded from the sitemap and marked noindex.

`qaRelease.ts` reuses the API lesson's deterministic test suite for diagnosis,
candidate changes and release validation. `learningProgress.ts` uses the shared
safe-storage wrapper with key `techvisual.learning.v1`; the existing lesson progress
key keeps its schema. A bounded versioned backup covers both records. No account,
network requests or simulation infrastructure are required by these features.

The checkout project applies the same pricing model to bounded learner-authored
fixtures and checks that the control passes and the regression is detected.
The downloadable starter is an optional standalone Node.js test file.
Private test case inputs remain in page memory.

## Workforce modules and offline snapshots

The public catalogue now includes the QA browser automation lab and workplace
assessment, four introductory career modules, a simulated Kubernetes incident,
and sourced comparisons. Track outcomes are deterministic functions of
bounded inputs and reuse the existing fixture engines. The mock terminal maps
three read-only strings to simulated Kubernetes state. The browser can never
invoke a real shell, cluster, service or external tool through it.

Local backup schema version 1 accepts the original properties as well as
allowlisted selected track, scenario completion, QA activity flags and
bookmarked lesson slugs. It validates and normalizes values before writing.

The offline build emits a content-addressed precache list of same-origin
public routes and bundled assets under a 5 MiB cap. The dashboard registers
the worker only when asked. Navigations prefer the network and fall back to
the public snapshot. The worker ignores non-GET and cross-origin requests,
and does not store learner inputs. Removing the offline snapshot leaves
progress available locally.

## Release reliability exercises

The checkout model shares the existing cents-based pricing fixture. It models
one-time and readiness-aware assertions with bounded repeatable timings.
A timer-driven UI fixture is separate from the model and lets the same
scenario be tested with actual Playwright assertions. Portfolio evaluation
requires profile coverage, correct-candidate checks and seeded-defect
detection before accepting release evidence.

Canary state stores the selected candidate, traffic weight and observation
history. Promotion requires a fresh candidate-specific result at each
stage. The exercise uses static synthetic counts and makes no network,
cluster or deployment calls. Both modules store only activity completion
flags through the existing validated progress backup.

## Production troubleshooting

The troubleshooting catalogue indexes the existing QA and DevOps scenarios
and the five rollout incidents. The home page, catalogue and comparison
library share a small case-insensitive matcher over public text.

The rollout fixture checks scheduling capacity, image availability, application
startup, probe readiness and Service label selection. Intervention changes
a modeled configuration. Verification produces the next evidence snapshot.
The allowed command buttons render that snapshot from fixed TypeScript
functions. Rollback changes the workload revision and preserves the separate
Service selector. The optional list of completed scenario IDs is validated
and deduplicated in the existing version-one local progress backup.
