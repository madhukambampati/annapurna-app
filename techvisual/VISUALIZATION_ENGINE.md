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

- `AnimatedDiagram` renders the scene, the current step description in an
  `aria-live="polite"` region, and `TimelineControls` (play/pause, previous,
  next, restart, narration toggle).
- `useTimeline` drives autoplay; with narration on, autoplay waits for the
  step to be spoken. `prefers-reduced-motion` disables packet movement; the
  text description still changes per step.

## Accessibility contract

The step description is the text alternative: every step must make sense
without the picture. Controls are native buttons with labels and 44px targets.
Colour is never the only signal (node state labels are drawn as text).

## View controls (`ViewControls.tsx`, `viewZoom.ts`)

- **Speed**: 0.5×, 1×, 1.5×, 2× (`ctrl-speed`). Autoplay waits
  `DEFAULT_STEP_MS / speed` per step; with narration on, the next step waits
  for the speech to finish, whatever the speed.
- **Zoom**: 1×, 1.5×, 2×, 3× (`ctrl-zoom-in`, `ctrl-zoom-out`, `ctrl-zoom-reset`).
  The diagram is drawn wider inside a scrollable viewport (`diagram-viewport`,
  `data-zoom`), so it pans with normal scrolling, touch and keyboard.
- **Full screen**: shown only where the Fullscreen API is available
  (`ctrl-fullscreen`); Escape leaves it.
- Unit tests: `viewZoom.test.ts`; end-to-end: `e2e/diagram-controls.spec.ts`.
