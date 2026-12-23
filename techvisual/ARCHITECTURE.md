# TechVisual — Architecture

## Overview

A static single-page app (React 19 + TypeScript + Vite) on Cloudflare Pages.
Lessons and progress work entirely in the browser. Only the production
visitor counter uses a Pages Function and a dedicated D1 database.
No cookies or third-party scripts.

```
techvisual/
├── functions/                         # /api/visitors only
├── content/<lesson-id>/en.json        # every word a lesson's learner reads (te.json dormant)
├── src/
│   ├── engine/                        # diagram/animation engine — pure TS (VISUALIZATION_ENGINE.md)
│   │   └── react/                     # AnimatedDiagram, DiagramCanvas, TimelineControls, useTimeline
│   ├── platform/                      # shared engines — pure TS, unit-tested (SIMULATION_ENGINE.md)
│   │   ├── progress/                  # model (v2 state, parser, export/import), store, gamification
│   │   ├── terminal/                  # command parser, runLine, history
│   │   ├── scenario/                  # incident state machine, validation, choice order
│   │   ├── quiz/                      # grading, validation, seeded shuffle
│   │   ├── roadmap/                   # skill graph order, statuses, next step
│   │   └── search/                    # tokenise, rank, filter
│   ├── lesson-kit/                    # StandardLesson (20 parts), sliders, toggles, event log…
│   ├── lessons/registry.ts            # published lessons
│   ├── lessons/<lesson-id>/           # diagram.ts, sim.ts, Experiment.tsx, BreakIt.tsx, Lesson.tsx
│   ├── data/                          # typed catalogue: topics, careers, skills, labs, scenarios/,
│   │                                  # comparisons, interviews, assessments(+Bank), projects,
│   │                                  # workplace, site (about/privacy/sponsors/analytics flag),
│   │                                  # catalog.ts (search docs — lazy pages only)
│   ├── components/                    # AppShell, Terminal, Quiz, Checklist, ContinueLearning…
│   ├── pages/<section>/               # route components, all lazy-loaded
│   ├── seo/                           # head tags, prerendered page list, CSP, sitemap
│   ├── docs/                          # generators for the catalogue docs (npm run docs:catalogue)
│   ├── content/                       # lesson content schema, validator, loader
│   ├── i18n/                          # UI strings (English published)
│   ├── lib/                           # safe storage, theme, narration, head hook
│   └── styles/
├── scripts/                           # prerender, OG images, catalogue doc generator
├── e2e/                               # Playwright specs (+ axe), desktop and 375px
└── public/                            # static assets
```

## Layers and rules

| Layer | May import | Must not |
|-------|-----------|----------|
| `engine/*.ts`, `platform/*` | nothing app-specific (platform may use `engine/random`) | React, DOM, i18n, Math.random, Date.now in logic |
| `data/*` | platform types | React, DOM |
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

- Home defaults to English. The learner can select Telugu on `/`. The local
  preference `techvisual.lang` selects the static opening in `theme-init.js`
  and the interactive page in `RootLayout`. With storage blocked the choice
  lasts for the current home visit. Delete all data clears the saved choice.
- Shared UI and simulation controls use `src/i18n/ui/{en,te}.json`. Tests check
  placeholder parity. The lazy catalogue loads `src/data/homeTelugu.ts` for
  translated summaries. Career titles retain their English names for the
  transition to the roadmap. Telugu fonts are served locally via Fontsource.
- Lessons load English content on demand. `PUBLISHED_LANGUAGES` stays at
  `['en']`. Legacy language links resolve to the English lesson. Home has
  one canonical URL. The language selector creates no additional routes.
- The Telugu Help link passes a language code in navigation state. Help answers
  have their own language selector. Suggestions distinguish matches to the
  question, links related to the current lesson and general beginner topics.
  Questions stay in memory.

## Voice narration

`src/lib/narration.ts` wraps the Web Speech API (`speechSynthesis`):

- `useVoice(lang)` picks a voice for the page language (on-device voices first)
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

`react-router` with `BrowserRouter`; every page is a lazy chunk (`src/App.tsx`).

| Path | Page |
|---|---|
| `/` | home (Continue Learning panel loads lazily once there is history) |
| `/learn`, `/learn/:topic`, `/learn/:topic/:lesson` | catalogue, topic, lesson |
| `/career-paths`, `/career-paths/:id` | 22 paths, roadmap per path |
| `/visual-learning` | diagram index |
| `/labs`, `/labs/:id` | labs (simulated terminal) |
| `/troubleshooting`, `/troubleshooting/:id` | incidents |
| `/compare`, `/compare/:id` | comparisons |
| `/interviews`, `/interviews/:path` | interview sets with rubrics |
| `/assessments`, `/assessments/:id` | assessments |
| `/projects`, `/projects/:id` | portfolio projects |
| `/workplace`, `/workplace/:id` | virtual workplace tickets |
| `/my-learning` | dashboard, export/import/delete |
| `/search` | search |
| `/about`, `/privacy`, `/sponsors` | site pages |
| `/engine-preview` | internal engine QA page (noindex) |

Old `/en/...` and `/te/...` lesson URLs redirect to the new ones (`pages/legacy.ts`).

## Bundle discipline

The main chunk holds only the shell, router, home page and progress store
(338 KB, 109 KB gzipped on 2026-12-06). The search catalogue
(`data/catalog.ts`) and the assessment bank (`data/assessmentBank.ts`) pull in
every content module, so only lazy pages and the lazy `ContinueLearning`
component may import them.

## Prerendering, SEO and social previews

`npm run build` = `tsc -b && vite build && node scripts/prerender.mjs`.

- `src/seo/meta.ts` builds shared title, canonical, robots and social tags for
  both the prerenderer and `useDocumentHead` at runtime.
- `src/seo/sitePages.ts` and `src/seo/extraPages.ts` list 376 routes.
  `src/seo/pages.ts` renders the head, a `<noscript>` fallback, the 372 public
  sitemap entries and `robots.txt`. The route's eligibility for the sitemap
  is independent of whether the deployment permits indexing.
- `scripts/prerender.mjs` bundles `src/seo/pages.ts` for Node with Vite, then
  writes one HTML file per route (for example `dist/learn/system-design/load-balancing.html`).
  All routes reuse Vite's cacheable, content-hashed stylesheet. The generated
  HTML includes the first explanation and the full no-JavaScript fallback.
  The HTML and client both use `noindex` for local builds and previews,
  matching Cloudflare's preview header. Only the official production build
  can opt in to indexing. The client also verifies the serving origin.
- Cloudflare Pages serves `/learn/system-design/load-balancing` from its `.html`
  file. Unknown paths get the prerendered `404.html` (noindex). The generated
  `_redirects` sends old `/en/...` and `/te/...` URLs (D-003) to the new paths
  with 301s; `pages/legacy.ts` does the same in the client.
- Prerendered tags carry `data-managed`; the client replaces them on navigation
  instead of duplicating them.
- **`SITE_URL`** (build-time environment variable, an https origin) is used for
  canonical, `og:url`, `og:image` and the sitemap. Both Vite and prerendering
  read `scripts/site-url.mjs`. A Pages preview uses its deployment URL.
  Manual preview builds use the branch alias as `SITE_URL`. The production
  default and origin checks are described in [Deployment](DEPLOYMENT.md).
- **OG images** (`public/og/<id|home>-<lang>.jpg`, 1200×630) are generated
  from lesson and UI text by `npm run og-images` (Playwright Chromium, Noto Sans
  Telugu) and committed. Re-run after changing a title or summary.

## Python checkout practice

`/programming/python?unit=build` lazy-loads a sequence of small shop tasks.
A fixed task key selects a case set. A second set uses a different business
rule and opens 24 hours after the first pass. Each run uses the course's
bounded interpreter with a fresh environment and supplied input. A pass
requires every case to finish without error with the right output and line
count. The custom receipt is a separate experiment. A manual explanation
and a downloadable Python/SQLite assignment remain ungraded.

Optional `pythonBuild` data preserves first-pass evidence for each base
and review task. It is saved in `techvisual.progress.more.v1` (see
[Adding progress fields](#adding-progress-fields)). The progress parser admits only known IDs,
a bounded count, a help flag and valid times. Import rejects a malformed
backup. The existing course and roadmap completion formulas are unchanged.
Only explicit local saves of shop code enter `techvisual.python-drafts.v1`.
Restoring a backup clears these drafts alongside other local workspaces.

## Offline download (opt-in)

`scripts/write-offline.mjs` runs at the end of prerender and writes
`dist/techvisual-offline.js` from `scripts/offline-worker.js`, prepending a
content-hashed cache name and the list of files to cache: the app shell
(`/`), learning assets, `favicon.svg`, `theme-init.js` and `starters/`.
The two home illustration sizes share one offline copy. The worker falls
back to the compact image if it cannot reach the full-resolution URL.
The opt-in AI runtime and model are handled separately. The worker stores each
file gzip-compressed and unpacks it when a page asks for it (D-053). A saved
file that cannot be unpacked is fetched again. The build fails if the
compressed files exceed 5 MiB, or the originals exceed 12 MiB, which is what
browsers without compression streams store. Nothing is registered
until the learner presses "Download offline lessons" on My Learning
(`src/platform/offline/OfflinePanel.tsx`). Online, navigations still go to the
network; offline, any page falls back to the cached shell, which renders the
route in the browser (the app mounts with `createRoot`). "Remove offline
download" unregisters the worker and deletes every `techvisual-offline-*`
cache. Progress in localStorage is never read or written by the worker.
`_headers` serves the worker with `Cache-Control: no-cache` so updates are
picked up. Ported from the Codex branch (merged 2026-12-08).

## Scenario repair stage

A scenario may define `repair` (`src/platform/scenario/repair.ts`): a small
state, actions that change it and a verification check. After the correct
fix choice the attempt moves to the `repair` stage; any action clears the last
check, and only a check run after the last change that reports `healthy`
calls `finishRepair` and then `solveScenario`. Rollbacks and removed safety
settings report `mitigated`. The six Kubernetes scenarios use one deployment
model in `src/data/scenarios/kubernetesRepair.ts`.

## Runnable practice projects

A project may set `workbench` and `starters` (`src/data/projects.ts`). The
workbench (`src/practice/CheckoutWorkbench.tsx`) runs synthetic checkout
fixtures in the page and ticks the project's `workbench` checklist step
through `markChecklistItem`. Starter files live in `public/starters/`. The
canary lesson adds a guided rollout through the optional `practice` slot of
`StandardLesson`/`ModelLesson` (`src/lessons/canary-releases/GuidedRollout.tsx`).

## Storage & privacy

All browser storage goes through `SafeStorage` (`src/lib/storage.ts`), which
never throws. Keys are listed in `STORAGE_KEYS` and in PRIVACY.md. No cookies.

The [counter](VISITORS.md) reports browser activity separately from learning.
A same-origin POST updates the last activity for one hashed browser ID.
Read-only GET refreshes near the footer cannot extend the five-minute window.
The API stays outside the offline cache. Missing counts never block rendering.

Earned progress (`techvisual.progress.v2`) and local practice drafts
(`techvisual.lesson-drafts.v1`) have different lifetimes. `LessonDraftScope`
and `DraftGroup` separate each lesson, section and nested panel. On mount,
`useDraftState` validates the stored field using that control's decoder. It
saves subsequent edits synchronously after React commits the change, so
closing a tab needs no unload handler. A quiz checks the question set and
option order before restoring choices. Submission clears the choices.
A stored Python frame is a display snapshot. Code only runs on learner action.

The last edited section maps to a trusted hash in `draftPosition`. Home
and My Learning resolve the public lesson URL from the catalogue. The
resume action uses route state to target the saved stage. Ordinary shared
workshop links retain the introduction. Opening a draft never awards XP.
Drafts are limited to 24 lessons, 320 Ki characters overall, 96 Ki per
lesson, and 24 Ki per field (64 Ki for an editor). The least recently
edited lessons expire first. An unsaved change raises a local warning.
Backups omit drafts. Confirmed replacement, deletion or a per-lesson
restart clears the corresponding drafts.

## Testing

| Kind | Tool | Location |
|------|------|----------|
| Unit (engine, sims, i18n, content) | Vitest + jsdom | `src/**/*.test.ts(x)` |
| Component | Testing Library | `src/**/*.test.tsx` |
| E2E (desktop + 375px) | Playwright | `e2e/*.spec.ts` |
| Accessibility | axe-core via Playwright | `e2e/helpers.ts` |

CI: `.github/workflows/techvisual-ci.yml` (repo root) runs lint, type check,
unit and E2E tests on every push/PR touching `techvisual/`.


## Guided career roadmaps and Learning Help

The first section of each career page uses typed, ordered milestones with a
task, a finish condition, and links to existing material. `pathTopics.ts`
divides them into the numbered topic steps learners see (D-051), and
`journey()` returns both. Progress belongs to milestones. Topics only present
it. Other details sit in one closed section below the steps. The skill graph
remains the detailed prerequisites view. Milestone completion is
self-reported and uses the existing version-two checklist model and backup.

Learning Help answers supported questions from authored study notes with
source links. Programming Help takes the course from the question first,
then from the optional course selector. The course shortcut passes only
its ID via React Router state. The answer language is independent of the
course. Unqualified questions in Auto keep the original subject matching
and Python defaults. The course indexes are scoped to Learning Help.
Matched coding answers use local text and an existing unit link, even if
a local model is enabled. No question, code or course preference is added
to a URL or progress backup.

In optional AI mode, the page sends a bounded question and a
short extract of published material to a same-origin worker. The worker
loads the pinned model, runs the CPU WebAssembly runtime, and returns plain
text. It has no tools or inference API. The site does not fetch the worker,
runtime, or model until the learner confirms setup. The model CDN allowlist
and WebAssembly permission are limited to the worker asset's response policy.


## Learning prerequisites

The career checklist links beginners to their preparation and keeps the older
skill-map links available. The QA Automation checklist can derive its first
step from completion of the Software QA manual checklist. It uses the same
browser-local data and retains existing milestone IDs.

The 17 technology pages use the shared lesson sequence to order their cards
and display introductory links. Coverage tests require every published lesson
to appear and every first-lesson prerequisite to be linked.

## Beginner lesson entry

`StandardLesson` renders one `LessonIntro` before the lesson guide or
workshop. Each route reads its own validated JSON chunk. The initial
history entry distinguishes a direct workshop visit from an in-page
start action. Direct visits show the introduction. Starting a workshop
from the lesson focuses the first step. Other fragment links retain
their specific destinations. Introductory examples and the answer
disclosure use only component or browser state. None writes progress.

The static fallback and the English Learning Help prompt reuse this
content. The Help route uses a small generated question index to match a
published English heading to its lesson. Only the matching lesson is
loaded for the answer. If a question is more specific, such as a question
about Terraform variables, normal study note and catalogue matching apply.
The local narrator speaks the introduction only on request and leaves
the answer for the learner to reveal.

## First load and practice guides

`LessonPage` requests the selected JSON and the matching lazy Vite module
together and drops stale results on navigation. During prerendering, the
head lists the compiled stylesheet, local fonts and static route dependencies.
The theme script checks the URL before showing an opening, so a cached
home shell cannot display the wrong lesson offline. A one-time observer
removes the opening once React renders the content or a load error. Cards
and the responsive homepage illustration use native lazy image loading.
The route still loads one lesson. The lesson and career routes only
need a slim lab index from `npm run docs:catalogue`. Its tests compare every
entry to the actual lab definitions, including task IDs and prerequisites.

The glossary uses the same per-lesson JSON in React and the static fallback.
The shared SetupPanel offers browser practice first on lessons and projects.
Opening it loads the optional local steps from src/data/setup. These may
explain a small related model when a full installation is impractical.
`#setup` links to a native disclosure in the same lesson. Local guide ticks
and OS selection have no saved progress or telemetry. Displayed commands
are plain text. Opening a guide never executes them or starts a download.

The lesson footer and the completion card use the same forward sequence.
A lesson opened in a followed milestone looks ahead from its position.
Resume actions on the roadmap or dashboard can still lead to earlier gaps.

## Guided study

The catalogue stays the source of resource IDs. `src/data/journey.ts` expands
the prerequisites of lessons and labs in stable order. It preserves deliberate
repeat practice. Topic recommendations include the background specified in
`topicStart.ts`. The path checklist remains the learner's own record.
Each milestone has equal weight. Completed resources, partial lessons and
lab tasks count even when studied out of order. A step finishes automatically
when all its linked work is complete, except for the AI Python ticket counter
which requires a highlighted confirmation. Independent manual checks still
count. Derived completions never write checkmarks, so clearing earned tasks
or replacing progress recalculates every view. The path card, study banner,
roadmap and dashboard consume the same rounded percentage. Only a finished
checklist reaches 100%.

The full path additionally requires the evidence in `src/data/pathCriteria.ts`.
Its groups correspond in order to the descriptions in `careers.ts`. Each group
links to the activities the learner still needs. Keep the generated activity
index current and run the all-path criteria tests whenever these lists change.
A project or workplace entry uses its own checklist. Lesson quiz thresholds
and path assessment thresholds apply to saved best scores.

The route boundary is keyed by pathname to retire stale content during lazy
navigation. Pending and loaded views update the tab title before paint.
Search parameters and fragments preserve the mounted page and its inputs.

`src/data/nextStudy.ts` resolves the first unfinished resource, followed by
the milestone check. Choosing a topic takes precedence until the learner
returns to their career plan. Only the Follow button changes `careerPath`.
Opening work from a roadmap updates the independent `studyPath` resume
target. Interview rubric points are validated by path and question. These
fields and the topic choice are optional in version 2 progress. Old records remain
readable. No additional storage key or remote service is needed.

## Guided skill practice

`src/data/stepPractice.ts` adds exercises to stable milestone IDs before
`journey` expands prerequisites. `skillLabs.ts` contains the catalogue,
task goals and sources. The lazy `src/sims/guided` module binds React controls
to deterministic models. Small decision exercises return evidence, verified
task numbers and optional numerical state for the next trial. Other exercises
handle the browser form, request lifecycle, SQL subset and trace samples.
All use the existing lab reset, bookmark, progress and next-study APIs.

`specialistPractice.ts` supplies the three introductory paths with separate
interview rubrics and scored questions. Each has a dedicated lab ID in the
assessment pool so AWS and Azure questions stay with their source.

### Catalogue validation and local recovery

The catalogue generator writes `src/data/progressIndex.json` alongside
the study and lab indexes. The progress parser imports these identifiers
and counts synchronously, without the question bank. v2 includes a bounded
optional archive of assessment bests. A fresh read can recover intact
entries from a corrupt local record. A user-selected replacement must pass
validation in full. Restore writes and verifies progress before clearing
all simulated lab workspaces and lesson drafts. Cleanup failure is a separate result. Closing a pending
restore or starting deletion invalidates outstanding file reads.

### Adding progress fields

An older build can still be running in an open tab, an offline download or
after a rollback. Releases up to 169a9a9 remove v2 fields and IDs they do not
know, so the format of `techvisual.progress.v2` is fixed.

1. Save a new kind of progress as a top-level field of the second record,
   `techvisual.progress.more.v1`. `savedRecords` puts every field outside
   `MAIN_FIELDS` there. Never add to `MAIN_FIELDS`. Keep its version at 1.
2. Parse the field in `parseProgress` and list its known parts in `setAside`
   (`later.ts`). Backups contain both records in one `progress` object.
3. Two tabs can save at once. Give the field a merge that does not depend on
   order, as `mergeBuild` does, and use it in `joinProgress` and `update`.
4. New lessons, labs, checklists and other catalogue IDs stay in v2. Builds
   after 169a9a9 carry unknown IDs and fields along without credit or a repair.
   Keep IDs and question totals stable. A changed total still reads as damage.
5. Extend `e2e/old-tabs.spec.ts`. It runs the released stores of 9d5a511 and
   169a9a9 beside the current site.

A second record without a v2 record means that an older build deleted the
learner's progress, so the second record is deleted too. Practice removed by
9d5a511 is read back once from the damaged-progress copy.

The storage adapter checks write and removal results. A failed ordinary
edit stays available in memory for export. At startup, an unreadable v2 save
is rebuilt with valid records and compatible older lessons where available.
The store checks for intervening writes before replacing the record. My
Learning shows the outcome for that visit, including any failure to save.

Git resumes from a separate validated snapshot of its commit graph, working
files, index, conflict state, task events and recent terminal transcript.
The other terminal labs except Kubernetes use the shared session adapter with
per-simulator validators. Terraform accepts earlier state-only records until the
next save. Inference serving checks saved synthetic measurements against the
deterministic benchmark for the recorded configuration before comparing runs. Kubernetes also retains its simulation clock, play state and
evidence. Each stores inert terminal history with the simulated world.
Mounting never runs saved input. Reset removes that lab’s snapshot.
Confirmed start-over also clears lab credit. Full lab Undo keeps up to
20 recent frames in memory. An earlier completion stays credited when
its simulated result has been undone. Reset or import can also leave a
fresh workspace with previously earned credit, which the lab identifies.
Solved incidents reconstruct the debrief from the first result and published
evidence. A retry starts with an empty terminal and fresh evidence checks.

Search reads validated filters from the URL. The header clears submitted
drafts. Search text stays in tab memory and sessionStorage with an opaque
history ID. The early theme script strips old q parameters before React
loads. Legacy topic links map to tech (D-039).

Assessment introductions use the generated progress catalogue for counts
and topic coverage. Starting an attempt loads the pooled quiz fields in a
separate chunk. Review links load only when a learner needs them.

## Programming foundations

`src/programming/catalogue.ts` keeps language metadata small. The directory, search and progress UI do not need the five exercise payloads. Each language loads on demand in `ProgrammingPage.tsx`. The static renderer imports all five at build time for accessible HTML.

`Studio.tsx` steps through pure, bounded trace functions. One-based line numbers map to the displayed program. A frame contains named values, an explanation and any cumulative output or simplified diagnostic. Never run displayed strings or imported code. A correct prediction, trace, changed-input run and verified repair each save one idempotent checkpoint. The keys are stable per course and module position, so preserve order or migrate the keys when editing. Catalogue generation registers them with the existing v2 backup validator. No new storage keys, account, telemetry or server required.

### Topic workshops and coding practice

The programming route uses the existing language slug plus a public `?unit=` identifier. The course outline offers prerequisites, four levels, the practice editor, project and assessment. `src/programming/courses` contains small deterministic models of the displayed snippets. Each has one-based trace steps and two or more input cases. The build imports all tracks for catalogue validation and fallback HTML. The client fetches only the requested language. The interpreter is a separate chunk, loaded when a learner opens the editor.

`progression.ts` separates the original 20 checkpoints per language from `course-<language>` checklists and `coding-<language>` assessments. The beginner goal counts the five foundation modules and all beginner workshops. Full completion still requires every workshop, four saved writing tasks, project checks and an assessment pass. Bonus writing tasks are optional and transient. Public `practice` and `from` parameters select only known tasks and return destinations. All code drafts stay in memory.

The foundation examples offered in the editor are listed in `editableModules` and replayed across all slider values. The interpreter steps through flat collections, loops and conditional branches. Non-Python courses retain one block level and numeric helper calls. In Python a loop may contain a conditional guard. Tests use Python truth values and short-circuit logic. The interpreter parses both operands but reads only the operands needed. It distinguishes a stored None from a missing dictionary key. A break leaves the surrounding loop. Python helper inputs and return values may be numbers, text, booleans or None. It bounds source length, collection size, values, output and steps. It has no system, file or network primitives. The separate workshop matcher in `courses/repairs.ts` compares approved variants and tokens. It preserves string contents and operators. The trace always uses the authored model. Only the learner runs downloaded projects and test files. The checklist remains self-reported.

The eight-question check includes two foundation questions, a rotating example from each workshop level and two applications in new settings. It stores the same single programming topic breakdown. Changing assessment size or published keys requires migration and a backup round-trip test.

## Command practice in terminal labs

`src/data/commandLabs.ts` declares the five participating labs and maps ten relevant lessons to guided practice. The existing lab path accepts `#watch`, `#guided`, `#challenge` and `#full`. The unqualified route and unfamiliar fragments keep the full lab. Search terms, command text and scores have no place in URLs.

Each participating lab loads its own `commandPlan.ts` and `CommandScene.tsx` through the existing lazy route. The plan supplies plain-language goals and predicates over the simulated operation. The shared player, terminal and visual state are driven by one transition. React Activity suspends the full lab's effects, including the cluster timer, while keeping its state intact. The two manual sessions survive switching modes in the same lab. The full lab's confirmed start-over clears both.

`LabRecord.practice` is an optional, validated list of completed manual modes. The dashboard reads those flags. No new storage keys, services or package dependencies are required.

## Engineering studio

The studio uses shared React routes under /engineering and /specializations. Five subject packs export deterministic Experiment definitions. Controls select immutable run inputs. The existing timeline reducer displays an ordered sequence of snapshots, so moving backwards never replays side effects. Instruments and term explanations load on the relevant route only. The build-only inventory combines audited source mappings, experiment definitions and the shared prerequisite graph. Run npm run docs:studio to update the search, lesson and activity projections, then npm run docs:catalogue for the original lessons. Inventory tests compare the checked-in projections against the definitions.

Progress v2 accepts an optional studio list of validated activity keys. Old backups need no rewriting. Completed labs, assessments, cases and project reviews use separate keys and share credit across specializations. Only known IDs are accepted. The site never persists private explanations or transmits project submissions. No new worker, service, D1 table, telemetry or external model was introduced.
