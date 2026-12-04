# TechVisual — Architecture

## Overview

A static single-page app (React 19 + TypeScript + Vite), deployable to
Cloudflare Pages. No backend, no cookies, no third-party scripts.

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
│   ├── lessons/registry.ts            # the 5 MVP lessons + coming-soon categories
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
- Telugu font: Noto Sans Telugu, self-hosted via `@fontsource` (no third-party
  font CDN). `unicode-range` means it is only downloaded when Telugu text is shown.

## Routing

`react-router` with `BrowserRouter`:

- `/` → redirect to preferred language
- `/:lang` → home
- `/:lang/:slug` → lesson (lazy chunk)
- `/:lang/engine-preview` → internal engine QA page (noindex)
- anything else → not found

Phase 4 adds build-time prerendering so each route ships static HTML with its
own head tags; until then `public/_redirects` serves `index.html` for all routes.

## Storage & privacy

Only two `localStorage` keys (see `src/lib/storage.ts`): `techvisual.lang` and
`techvisual.progress.v1`. All access goes through `SafeStorage`, which never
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
