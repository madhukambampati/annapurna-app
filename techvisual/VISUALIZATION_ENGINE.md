# TechVisual — Visualization engine

Animated, step-by-step SVG diagrams used by every lesson. Pure logic lives in
`src/engine/` (no React, no DOM); rendering lives in `src/engine/react/`.

## Model (`src/engine/types.ts`)

- **Scene**: `width`/`height` (viewBox units), `nodes`, `connectors`, an
  optional `compact` layout for phones, and `tallNodes` for nodes with a note line.
- **DiagramNode**: id, kind (icon: user, server, load balancer, database, DNS,
  container, pod, model, tool…), position, label key.
- **Connector**: from/to node ids, optional label key, optional arrowhead.
- **TimelineStep**: `descriptionKey` (a full sentence, shown and announced),
  `activeNodes`, `activeConnectors`, `packets` (request / response / error,
  forward or reverse), and *persistent* changes: `nodeStates`
  (healthy / degraded / down), `nodeNotes`, `connectorVisibility`,
  `nodeVisibility`.
- **DiagramConfig** = scene + steps.

## Pure functions

| Module | Purpose |
|---|---|
| `frame.ts` | `resolveFrame(config, index)` folds persistent changes from step 0 to `index`, so stepping back restores earlier state exactly. |
| `timeline.ts` | Reducer for play, pause, next, previous, restart, end-of-timeline. |
| `layout.ts` | `sceneForLayout(scene, compact)` swaps in the compact (phone) positions. |
| `geometry.ts` | Connector paths, packet positions along a path. |
| `validate.ts` | `validateDiagram` (unknown ids, duplicate ids, missing steps) and `diagramContentKeys` (every key the content file must define). |
| `random.ts` | `createRng(seed)`: seeded PRNG for simulations (never `Math.random`). |

All are unit-tested (`src/engine/*.test.ts`).

## React layer

- `AnimatedDiagram` renders the caption strip above the canvas (step n of N
  and the step description in an `aria-live="polite"` region), the scene, and
  `TimelineControls` (play/pause, previous, next, restart and a step slider). `ViewControls`
  holds speed, zoom, full screen and the optional Read aloud toggle (D-020).
- `useTimeline(total, stepMs, hold)` drives autoplay. Each step lasts its
  caption's reading time (`readingTimeMs`), divided by the speed. When Read
  aloud is on, `hold` keeps the step until the sentence ends (30 s at most).
  `prefers-reduced-motion` disables packet movement; the caption still changes
  per step. Pausing preserves the fraction of caption time already elapsed.
  Restart resets that fraction even on step one. Visiting every frame in
  the current player triggers the completion callback. Seeking straight to
  the final frame of a longer sequence does not.
- The homepage uses a smaller independent model with four states. SVG
  paths align to the projection of the local three-layer illustration.
  Inspecting a tier changes the explanation without advancing the request.
  The offline state stops the request at the server. Motion can be paused,
  and the scene stops animating when off screen.

## Accessibility contract

The step description is the text alternative: every step must make sense
without the picture. Controls are native buttons with labels and 44px targets.
Colour is never the only signal (node state labels are drawn as text).

## View controls (`ViewControls.tsx`, `viewZoom.ts`)

- **Speed**: 0.5×, 1×, 1.5×, 2× (`ctrl-speed`). Autoplay waits
  `readingTimeMs(caption, speed)` per step, subject to the voice hold.
- **Zoom**: 1×, 1.5×, 2×, 3× (`ctrl-zoom-in`, `ctrl-zoom-out`, `ctrl-zoom-reset`).
  The diagram is drawn wider inside a labelled, focusable viewport at zoom
  levels above 1×. Pan by dragging with a mouse or pen, scrolling with touch,
  or focusing the viewport and pressing the arrow keys. Reset returns to 1×
  and restores the starting position.
- **Full screen**: shown only where the Fullscreen API is available
  (`ctrl-fullscreen`); Escape leaves it.
- Unit tests: `viewZoom.test.ts`; end-to-end: `e2e/diagram-controls.spec.ts`.

## Simple and technical views (`DiagramViews`, `explain.ts`)

- A lesson passes `diagram` (technical) and `beginner` (simple) configs.
  `DiagramViews` shows the simple view first and a toggle
  (`view-beginner`, `view-technical`).
- `introKey` gives a view a one-line framing; a step's `whyKey` gives its reason.
- `stepFacts` derives "what moves" (packets), "what changes" (one line per
  node, state and note combined) and "next" (the next step) from the config, so
  captions cannot drift from the drawing (`step-facts`, `step-moving`,
  `step-changes`, `step-why`, `step-next`).
- Nodes may be `quiet` (no state text while healthy) to keep simple views calm.
- `src/lessons/layout.test.ts` checks every simple and technical layout, wide
  and phone, for overlapping boxes and arrows that cross boxes.
