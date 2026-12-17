# TechVisual — Simulation engines

Everything a learner "runs" in TechVisual is a deterministic simulation in the
browser. Nothing executes on a server and no real shell command runs. Every
simulated screen is labelled as a simulation.

## Rules

1. Pure TypeScript: no React, DOM, timers, `Math.random` or `Date.now()` in
   logic. Time and randomness are passed in (`createRng(seed)`).
2. Same inputs → same outputs, so behaviour is unit-testable.
3. Models are simplified on purpose; each lesson lists its simplifications.

## Lesson simulations (`src/lessons/<id>/sim.ts`)

One per lesson, driving the Experiment and Break-it panels (for example: load
balancer algorithms and health checks; DNS/TCP/TLS round trips; Docker layer
cache; Kubernetes eviction and rescheduling; API test assertions vs seeded
bugs; hash-table resizing; LLM sampling temperature; RAG retrieval failures;
agent step budgets and prompt injection). Each has `sim.test.ts` covering
normal behaviour, slider edges, every failure mode and recovery.

## Declarative model lessons (`src/lesson-kit/model.ts`)

Newer lessons describe their Experiment and Break-it panels as data: a list of
controls (slider, choice, toggle) and a pure `evaluate(inputs)` that returns a
status, metrics, an optional table and an optional event list. Every label is
a content key; values starting with `@` are content keys too. `ModelPanel`
renders any model; `ModelLesson` wraps `StandardLesson`.

Checks applied automatically:
- `lessonContentSuite({ models })` requires every key a model can produce,
  for sampled inputs (sliders at min/initial/max, every choice, both toggle
  states), and runs `modelProblems`: unique ids, valid initial values,
  deterministic output, and at least two different statuses.
- `e2e/model-lessons.spec.ts` runs the standard lesson checks for every model
  lesson and, for each panel, finds a single control change that alters the
  status and verifies it in the browser.

## Terminal engine (`src/platform/terminal/terminal.ts`)

- `parseCommandLine` tokenises one line with quotes; refuses pipes, redirects,
  `;`, `&`, backticks and `$` (so the simulator never pretends to run a shell
  pipeline). Limits: 300 characters per line, 100 history entries, 400 output lines.
- `parseArgs` for flags; `table` formats aligned output.
- `runLine(state, line, handler)` appends the prompt, the handler's output or
  a clear "command not found" error; `historyStep` implements ↑/↓.
- Handlers are plain functions. Labs (`src/data/labs.ts`) use a stateful
  cluster model (Kubernetes lab: get/describe pods and nodes, cordon, drain,
  delete pod, scale, fail and repair a node); incidents use `scenarioHandler`.
- The shared lab framework (`src/sims/shared/labSim.ts`, `TerminalLab.tsx`)
  runs the networking, Kafka, database (raw SQL mode), API testing and AI
  evaluation labs: each is an `initial()` world, a `run(world, argv)` step and
  task checks over the world and the command history.

### Full lab sessions and grading

A terminal starter inserts a reviewable draft. Submitting it runs the simulator.
Tab can complete a matching suggestion once. A second Tab moves focus.
Guided practice and Challenge offer command names without supplying task-specific values.
Ctrl+A and Ctrl+E move to the beginning and end of a terminal line when the browser allows it.
The editor rejects multiline and oversized pastes with feedback. The display
wraps tables by default and offers a column view.

Full lab Undo can restore up to 20 recent worlds in memory. All 15
terminal labs keep a validated snapshot on the device, including recent history.
Commands and outputs stay out of progress exports. A command is never
replayed to reconstruct a world.

Check the evidence a task requests. A SQL result alone cannot demonstrate
a plan. The Linux task needs a file-level listing and a filesystem check.
Comparing Docker images requires an image listing after the build.
A reset can move the current branch behind a successful merge. Keep earned
credit and flag the difference on the workspace.

## Scenario engine (`src/platform/scenario/scenario.ts`)

An incident is data (`src/data/scenarios/*.ts`): alert, context, evidence
(command → output), root-cause choices, fix choices, hints, explanation,
prevention, related lessons. The engine provides:

- `scenarioHandler` — answers only the scenario's evidence commands (matched
  by `canonical()`, so spacing and quoting do not matter); `availableCommands`
  lists them.
- `newAttempt`, `choose`, `showHint` — the root cause → fix → solved state
  machine, counting wrong answers and hints (XP depends on them).
- `choiceOrder(s, stage)` — a stable, seeded order per scenario so the correct
  answer is not always first (seed = FNV-1a `hashString` of the id).
- `scenarioProblems` — validation used by tests: exactly one correct choice per
  stage, every wrong choice explained, evidence commands typeable, related
  lessons and topics exist.

## Quiz and assessment engine

- `src/platform/quiz/quiz.ts`: `gradeQuiz`, single/multi select,
  `questionProblems`, `seededShuffle`.
- `src/data/assessmentBank.ts`: builds the question bank from published
  material only (lesson quizzes + one root-cause question per incident with its
  key evidence), `drawQuestions(assessment, seed)` and `shuffleOptions`.

## Roadmap engine (`src/platform/roadmap/roadmap.ts`)

Skill graphs per career path: `graphProblems` (cycles, unknown prerequisites),
`learningOrder` (topological), `skillStatuses` (done / in progress /
available / locked / planned from local progress) and `recommendNext`.

## Progress and gamification (`src/platform/progress/`)

`model.ts` (versioned state, defensive parser, export/import), `store.ts`
(localStorage-backed store with subscribe), `gamification.ts` (XP derived from
progress, levels, streaks, achievements). XP is always derived, never stored,
so it cannot drift from what the learner actually did. No leaderboard.

## From observation to independent command entry

Open one of these labs and choose Watch, Guided practice or Challenge. The Full lab tab returns to its existing simulator and task list.

| Lab | Demonstration and guided goal | Independent goal | Evidence |
|---|---|---|---|
| Linux server | Explain why the shop stopped, reclaim space from an archived log and restart the service | Respond to a disk alert and verify the start event | File sizes, free space, service status and journal |
| Git | Edit a README on a branch, stage, inspect and commit | Save an approved change while leaving newer draft text in the editor | Working copy, staging area and commit contents |
| Docker | Publish a web service on 8080 and restart it | Serve a different container on 9090 after a maintenance stop | Container state, ports and simulated HTTP response |
| Kubernetes | Increase web from three copies to five | Reduce a fresh deployment to two and verify readiness | Desired count, placement and ready pods |
| SQL | Measure customer 42's order lookup and add an index | Measure paid orders for customer 33 with two conditions | Parsed predicates, query mode, index columns and examined rows |

Use the pure functions in `src/sims/commands/engine.ts` to test exercises. Rehearsals send examples through the simulator. Successful user operations receive the previous and next state, arguments and output for evaluation. A valid command can still miss the goal. The scene reflects the actual result and Undo can reverse a detour. Parse failures, command errors, help and clearing the terminal cannot advance a step. Commands have a 300-character limit. One run retains up to 12 undo frames and permits 100 commands before a restart.

Use existing official learning references alongside these labs, including the [GNU Coreutils manual](https://www.gnu.org/software/coreutils/manual/coreutils.html), [systemctl](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html), [Git commit](https://git-scm.com/docs/git-commit), [Docker port publishing](https://docs.docker.com/engine/network/port-publishing/), [Kubernetes Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) and [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html).
