# TechVisual — Decisions

Architecture decision log. Newest last. Each entry: context, decision,
consequences. Reverse a decision only with a new entry.

## D-001 Keep React 19 + TypeScript + Vite (2026-12-06)
The existing stack meets every requirement in the platform brief.
**Decision:** keep it; no framework migration.

## D-002 Keep hand-written CSS with design tokens instead of Tailwind (2026-12-06)
The brief recommends Tailwind but also says "do not replace existing
frameworks unnecessarily". The site already has a token-based stylesheet
(`--bg`, `--surface`, `--accent`, …) that passes WCAG AA.
**Decision:** extend the token system (light and dark themes via
`[data-theme]`) and split styles into files per area. No Tailwind.
The original implementation inlined the stylesheet. D-029 replaces that delivery method without changing the CSS stack.

## D-003 Language-free URLs (2026-12-06)
The brief asks for URLs such as `/learn/kubernetes/self-healing` and
`/career-paths/devops`. English is the only published language.
**Decision:** all pages live at language-free paths. Old `/en/...` and
`/te/...` links redirect with 301 (Cloudflare `_redirects`) and on the
client. The i18n layer stays (UI strings in `en.json`); Telugu files are kept
but dormant. If more languages are published later, they get a prefix
(`/te/...`) and hreflang, without changing English URLs.

## D-004 Progress in localStorage, schema v2 (2026-12-06)
The brief recommends IndexedDB. Progress data (lesson sections, quiz scores,
labs, scenarios, project checklists, bookmarks, recent items, streak days) is
small (well under 100 KB) and needs synchronous reads for first render.
**Decision:** store one versioned JSON document (`techvisual.progress.v2`) via
`SafeStorage`, migrate v1 automatically, and provide export/import/reset.
Move to IndexedDB when large data (private notes, project files) is added.
XP, levels and achievements are *derived* from progress, never stored, so they
cannot drift or be edited into inconsistency.

## D-005 Platform content as typed TypeScript data (2026-12-06)
Career paths, topics, troubleshooting scenarios, comparisons, projects, quiz
banks and workplace assignments are structured data with cross references.
**Decision:** store them as typed modules under `src/data/`, validated by unit
tests (every reference resolves, no placeholders, required fields present).
Long lesson prose stays in `content/<lesson>/en.json`.

## D-006 2D SVG first, 3D later (2026-12-06)
The brief allows Three.js "where it improves learning" with 2D alternatives.
**Decision:** no Three.js yet. The existing SVG diagram engine gains zoom,
fullscreen and speed control. A 3D view will be added only for a lesson where
depth carries meaning, lazily loaded, with the 2D diagram as the default.

## D-007 Simulated terminal only (2026-12-06)
**Decision:** a pure-TS terminal engine parses commands and dispatches to
handlers registered by a simulation (Kubernetes cluster, scenario). Unknown
commands fail with "command not found"; invalid flags fail like the real tool
would. Output is clearly labelled as simulated. Nothing runs on a server or
the host.

## D-008 Cloudflare Web Analytics via Pages integration (2026-12-06)
**Decision:** prefer the Cloudflare Pages Web Analytics toggle (Cloudflare
injects its beacon at the edge), so no token lives in the repository. The CSP
allows `https://static.cloudflareinsights.com` (script) and
`https://cloudflareinsights.com` (beacon). Enabling it is an external account
change and needs owner approval; see `ANALYTICS_SETUP.md`.

## D-009 On-device AI deferred (2026-12-06)
Local models are tens to hundreds of MB and need WebGPU for usable speed.
**Decision:** no model ships with the site. Phase 14 evaluates WebLLM /
Transformers.js behind an explicit opt-in with size display. Core learning
never depends on it.

## D-010 Scope rule superseded (2026-12-06)
The earlier rule "only the 12 lessons in REQUIREMENTS.md" is replaced by the
owner's platform brief of 2026-12-06. New content is added phase by phase;
unfinished items are visible as "Planned" and not indexed.

## D-011 Assessments drawn only from published material (2026-12-06)
Assessment questions come from the quizzes of published lessons plus one
root-cause question per published incident (with its key evidence shown).
**Why:** a separate hand-written bank would drift from the lessons and could
test topics TechVisual does not teach yet. Planned topics are never assessed.

## D-012 Seeded answer order (2026-12-06)
Incident choices use a stable per-scenario order (`choiceOrder`, FNV-1a seed);
assessment options are shuffled per attempt with `shuffleOptions`.
**Why:** authors naturally write the correct answer first; without shuffling a
learner could pass by always picking the first option. Seeded so tests and
revisits are reproducible.

## D-013 Catalogue docs generated from data (2026-12-06)
CURRICULUM, CAREER_PATHS, PROJECT_CATALOGUE, TROUBLESHOOTING_SCENARIOS,
VIRTUAL_WORKPLACE and TECHNICAL_REFERENCES are generated by
`npm run docs:catalogue` (`src/docs/catalogueDocs.ts`) and a unit test fails if
the committed files differ. **Why:** hand-maintained lists of lessons, paths
and incidents would go stale and could overstate what is published.

## D-014 Keep content-heavy modules out of the main chunk (2026-12-06)
The search catalogue and assessment bank import every content module. Only lazy
route pages and the lazily loaded `ContinueLearning` home panel may import
them. **Why:** importing them from the shell grew the main chunk to 731 KB; the
split brings it to 338 KB (109 KB gzipped) so first load stays fast on phones.

## D-015 Checklists are self-reported (2026-12-06)
Projects, workplace tickets and interview rubrics are tracked as local
checklists the learner ticks. They are labelled as self-assessment.
*Changed 2026-12-07 (QA TV-014):* checklist ticks no longer earn XP, because
the site cannot check them; XP comes only from quiz answers, lab tasks,
incidents and assessments.
**Why:** grading free-form work would need a server or paid AI, both excluded
by the no-backend and zero-cost rules (AGENTS.md).

## D-016 Declarative panels for new lessons (2026-12-06)
New lessons describe their Experiment and Break-it panels as a list of
controls plus a pure `evaluate(inputs)` function (`src/lesson-kit/model.ts`),
rendered by one shared `ModelPanel`, instead of hand-written React panels.
**Why:** a hand-built lesson needed about 900 lines of code; a model lesson
needs about 200 plus its content file. One generic component means one set of
accessibility and layout fixes, and generic tests (key coverage, determinism,
at least two outcomes, an e2e check that each panel reacts) cover every new
lesson automatically. The trade-off: panels are less bespoke than the original
12 (metrics, a table and events rather than custom visuals); the animated
diagram remains bespoke per lesson.

## D-017 Audio narration disabled (2026-12-07) — replaced by D-020
Narration (browser speech for diagram steps, Listen buttons) is switched off.
The code is kept, isolated in `src/disabled/narration/`, and is not imported by
any page. `src/lib/legacyAudio.ts` removes old narration preferences from
storage on start-up and cancels any speech when the page changes, so an old
setting can never turn audio back on. Autoplay never waits for speech.
**Why:** browser voices differ by device and often sound robotic or mispronounce
technical terms; poor audio hurt learning more than it helped. Paid
text-to-speech is excluded by the zero-cost rule. Audio returns only when its
quality is acceptable and the owner approves.

## D-018 Simple-view and step-reason strings are English-only (2026-12-07)
Keys starting `b.`, `why.` and `tech.` (simple view, step reasons, redesigned
technical labels) are exempt from the Telugu completeness check
(`ENGLISH_ONLY` in `src/lessons/contentSuite.ts`).
**Why:** Telugu is not published (English-only since 2026-12-05), and machine drafts of
new teaching text would need review before publication. The dormant `te.json`
files fall back to English for these keys.

## D-019 Every diagram has a simple view and a technical view (2026-12-07)
Each lesson has `beginner.ts` (an everyday analogy with plain-language steps)
next to `diagram.ts` (real components and terms). The simple view opens first;
a toggle switches views. Every step in both views states what happens, why,
what moves, what changes and what comes next (`src/engine/explain.ts`).
`src/lessons/layout.test.ts` fails if any box overlaps another or an arrow
passes through a box it does not connect, in both the wide and phone layouts.
**Why:** beginners need the idea before the vocabulary, and professionals need
accuracy; one diagram could not do both. The name stays TechVisual: the visual
diagrams remain the core of the product after audio was removed.

## D-020 The diagram explains itself; Read aloud is optional (2026-12-07)
Replaces D-017. The owner pointed out that moving arrows alone teach nothing.
Every diagram now shows the current step's caption directly above the canvas
(step n of N, what happens, why), and Play waits long enough to read it:
about 160 words a minute plus 1.5 s, at least 2.2 s, divided by the speed
setting (`readingTimeMs` in `src/engine/react/useTimeline.ts`). A Read aloud
toggle uses the browser's own voice (`src/lib/speech.ts`). It is off by
default, shown only when the browser has an English voice, and remembered in
`techvisual.readAloud`. While it is on, Play waits for the sentence to finish
(at most 30 s). The old `techvisual.narration` setting is still deleted, so
it cannot turn audio on. Speech stops on every page change.
**Why:** text is the reliable explanation on every device; browser voices vary,
so audio is a choice the learner makes, not a default. Paid text-to-speech
stays excluded by the zero-cost rule.

## D-021 Answers must not be guessable from their shape (2026-12-07, QA TV-001, TV-002)
Quiz options are shown in a seeded shuffle per question (`optionOrder`), and
wrong options are written to the same length and detail as the right one.
`src/content/answerKeys.test.ts` fails when the right answer is clearly the
longest option, or when the longest option or one display position is right
too often (more than 40%). Incident root-cause choices stay locked until the
learner has run the commands that reveal the key evidence (`canDiagnose`).
**Why:** the audit showed a learner could pass by always picking the longest
answer and could solve incidents without investigating.

## D-022 Preview builds point canonical URLs at the preview (2026-12-07, QA TV-019)
`scripts/site-url.mjs` picks the site URL: on a Cloudflare Pages build of a
branch other than the production branch, `CF_PAGES_URL` (even if `SITE_URL` is
set, as it is for both environments today); otherwise `SITE_URL`; otherwise
the default production host. Canonical, Open Graph and sitemap URLs
therefore resolve on the preview instead of pointing at a host that is not
live yet.
**Why:** links to a 404 host break sharing and confuse crawlers.


## Guided roadmaps and optional local learning help

Career roadmaps put a first project-sized action before the full skill graph.
Milestones define a finish condition and use the existing progress schema
as self-reported checklists. The three reference paths are AI Engineering,
Networking, and Cloud Engineering.

Study notes are the default. Optional generation uses a single pinned
GGUF model through a CPU Wasm worker, so deployment uses static assets and
has no metered inference. The worker can fetch only the fixed model and
its CDN. Browser-native AI varies by browser and model availability.
Hosted inference would add per-user cost and would send questions off-device.
The UI identifies generated explanations and preserves the authored notes
where available.

## Visual workshops and optional local narration (2026-12-11)

Use the existing lesson, progress, terminal and simulation engines. Ten
foundation lessons have authored workshops with the sequence See, Predict,
Interact, Understand, Practise, Break, Fix and Validate. Other lessons use a
guide into their own existing diagram, experiment, failure and quiz. Keep
original sections and anchor links. Long explanations, commands and interview
questions are collapsed until opened.

The Python starter uses a bounded interpreter for the supported subset.
Never evaluate learner text as host JavaScript or shell commands. Workshop
narration starts only on learner action, follows the active step, supports
pause and resume, and uses local device voices when available. Captions work
without a voice. Diagram narration keeps its existing behaviour.

### Extend the workshop sequence to the full published catalogue

The additional guided lessons reuse the original diagrams, state transitions,
measurements and failure cases. The branch retains the ten featured workspaces.
A model-based workshop checks the simulated outcome. Custom panels check
lesson-specific evidence, such as a repaired linked list or a successful server
tick after a failure. The web-security workshop uses defensive release evidence.
Workshop results update existing section credit and the scored quiz remains
separate. The learner can return to the original lesson at any point.

## D-023 Keep one recommendation per study goal (2026-12-11)

A career path and a technology are independent entry points. Both reuse
published lessons and the same progress records. A learner can complete a
lesson by finishing all seven original sections or validating the guided
workshop and passing the scored quiz. Taking a prediction or reading a page
alone earns no completion. A checked milestone records self-assessment.
Sharing a badge link displays the public criteria without a name, progress,
proof of identity or qualification.

Use the existing CSS theme variables for navy navigation, teal actions and
amber progress. Choose deeper teal for light-theme button backgrounds and
text so the controls have sufficient contrast. Preserve educational signal
colours inside simulations.

## D-024 Separate resource coverage from mastery (2026-12-12)

The career coverage audit found that a related lesson could make an entire
skill appear taught. Report material availability only. Treat role tool lists
as industry examples and exclude them from catalogue search tags. Require a
direct lesson or lab for each listed skill in the expanded guided steps.

Use the existing lab routes and task records for the new activities. Keep
input, simulated storage and evidence in memory. Only completed task IDs and
the existing progress fields persist. Introductory provider tracks model one
workload and use its evidence for their own assessment questions.

## D-025 Load the current activity first (2026-12-13)

Roadmaps need titles, URLs and counts before learners choose an activity. The
catalogue generator now produces a small study link index for that purpose.
A consistency test compares it with the full catalogue. The build reads the
Vite manifest to preload each page's entry and its static dependencies. It
leaves the rest of the simulations and the home catalogue in separate chunks.

Learning Help prefers an authored note when one matches. An English
question can fall back to a passage from a relevant published lesson. This
keeps the basic interaction local and shows the learner where to read more.
The optional model remains opt-in.

## D-026 Tie visual feedback to learner actions (2026-12-13)

The homepage needs to show how a request travels before a learner knows
the names of the parts. An original compressed WebP provides depth. A
responsive SVG and three labelled buttons share its projection. The paths
follow the request state, with a text explanation for each transition.
A small image variant serves narrow screens. The fonts use local variable
subsets, with copyright and license information in public/font-licenses.txt.

Career maps derive their active and completed stops from existing checklist
data. A shared lesson player draws the resolved frame even after a seek.
Lab traces consume the same output as the check results. Each guided
experiment keeps at most two runs in component memory. Reviewing an earlier
run does not submit another check. These changes add no storage keys,
third-party requests, paid services or changes to learner records.

## D-027 Explain the concept before the example (2026-12-13)

Learners coming from a career path may be meeting the subject for the
first time. A definition in the fourth step or a closed glossary arrives
too late. Store the meaning, purpose, worked example and transfer question
together in the existing English lesson chunk. Require those fields in
content validation and use the same text in the browser and static HTML.

Keep all eight workshop stages and the existing completion evidence.
The introduction requires no click, account, storage migration or extra
network request. Learners can reveal the answer without affecting scores.
Retain deep links for returning learners who selected a specific section.

## D-028 Reuse the roadmap for subject courses (2026-12-13)

Data Structures, Algorithms and Quantum Computing each need a teaching
sequence without implying a job title. Flag these entries as courses and
give them a separate Computer Science group. Use the same study keys,
skill graph, quizzes, checklist, study banner and certificate rules.

Data Structures shares three lessons with Programming. Keep each canonical
URL and use the existing study topic to continue across the boundary.
The same activity counts once in local learning history. A visitor without
a selected course follows the canonical topic order.

Render array frames, graph links and probability bars directly from the
model outcome that supplies the text and tables. Larger exercises live
in lazy-loaded lab modules with bounded inputs. The circuit uses a local
complex state vector and reproducible measurements. No remote execution,
telemetry or new browser storage is required.

## D-029 Show a readable opening while loading the tools

A learner on a slow connection needs the first definition before the lesson
module arrives. Generate the opening from the same escaped sources as the
lesson. Retain the existing no-script article. Transfer control to the app
when the requested content or an error is available. Reuse the hashed CSS
asset on every route and discover responsive, lazy artwork from the manifest.

Keep spelling correction and nearest-topic matching local. Open a setup
guide only on request and offer a browser exercise without local installation.
Guided run credit uses the completion signal from the actual animations,
including reduced motion and cancellation, without a guessed timeout.

## D-030 Use the approved identity and preserve diagram semantics

The shared palette lives in `src/styles/global.css`. Deep Navy anchors the
header and diagrams, Teal identifies navigation and Amber marks the current
step and main entry actions. Teal text uses darker shades on paper and
lighter shades on navy to meet WCAG AA. Existing diagram colours, text
labels and icons continue to distinguish technical states. The opening
header, application and social card renderer use one local SVG.

## D-031 Separate sitemap eligibility from deployment visibility

Keep the route list stable for link testing across deployments. A preview
serves those URLs with `noindex` regardless of the configured canonical URL.
Use one build check for both HTML generation and the client bundle. Only
the official Cloudflare Pages production build may enable public indexing,
and the client also checks the address bar origin. The first public release
still requires separate approval. See [Deployment](DEPLOYMENT.md).

## D-032 Limit the Telugu home option to the material available

The homepage can explain the catalogue and demonstrate a web request in
Telugu while courses are still taught in English. This narrows D-003 for the
homepage only. State the language boundary next to the main actions. Keep
the same lesson URLs, progress keys, search and local Help. Opening Help
from the Telugu link selects Telugu answers without putting questions or a
language code in the URL. Do not publish draft lesson translations.

## D-033 Preserve earned scores independently of recent activity

A rolling window of 100 attempts previously decided whether a learner had
passed. Keep the best displaced result for each published assessment in
`assessmentBests`, an optional v2 field. Compute XP, badges and completion
from the better result across recent and older attempts. The recent list
stays bounded. Scores already lost before this change need an earlier backup.

Use a generated catalogue of accepted IDs, topics and counts for validation.
It keeps full lessons and question banks out of the initial bundle. Rebuild
it with `npm run docs:catalogue`. Preserve historical five-question cloud
and ETL results. Future content changes that retire keys or change scores
need a migration test using an actual earlier export.

## D-034 Keep search text in memory

Free text belongs in component state. The header hands its text to Search
through React context. Only published filters belong in a shareable URL.
Reopening or refreshing a search clears the words. A direct visit to an old
query URL may already have reached the host before the page can remove it.

## D-035 Share catalogue searches and resume Git locally

The owner's search QA request supersedes D-034. The catalogue query and
allowlisted filters belong in the address so refresh and Back reproduce
the same search. Keep query text out of the page title, local storage and
progress exports. Explain link exposure on Search and Privacy. Keep Help,
terminals, private answers and notes separate from catalogue navigation.

Use an independent, bounded Git snapshot. Replaying arbitrary stored text
would depend on command semantics and would recreate partial state after
history truncation. Validate the graph and restore the terminal as display
data. Keep v2 task credit portable. Deleting or importing progress clears
both workspaces. Incident review needs only the first solve and authored
evidence, so no incident command history is persisted.

## D-036 Derive earned progress and separate Follow from Continue

A manual step check records independent practice. Automatic completion uses
the current resource records, so clearing a lab also removes credit derived
from it. A full path requires both the steps and its published criteria.
The separate optional study path keeps Continue available without changing
the learner’s explicit Follow choice. No migration or external service is
required. Only published rubric point IDs are kept for interview self-review.

## D-037 Resume lesson practice separately from earned progress

A partially completed lesson retained its checklist but lost the active step,
editor and simulation on browser restart. Keep a bounded set of local
drafts, validated independently of the progress format. This preserves
earned credit on restart and avoids exporting source code, sample data or
unchecked answers. A resume link contains a catalogue URL and a section
anchor only. Restored diagrams and timers start paused. A learner can
discard a single draft or clear them all in My Learning. Timed assessments
keep their original attempt rules. The same browser profile and origin are
required, and a backup cannot recover a discarded draft.

## D-038 Separate language foundations from career paths

Learners can start a single language at /programming without selecting a job.
The five courses have independent checkpoints and direct links into related
career paths. Programming checkpoints use the existing local checklist schema.
They do not change lesson counts, career completion criteria or XP rules.
A checkpoint records a correct prediction, completed trace, successful input
challenge or verified repair. Temporary runs stay in memory.

The displayed examples are original, fixed programs with bounded inputs.
Their pure TypeScript simulations show line numbers, variable values and output.
Validate representative source examples against real language tools during QA.
Learners never need a compiler download or access to a remote execution service.

## D-039 Keep search text local and match the CSP to analytics consent

Supersedes D-035 for query text. Only approved filters are shareable.
A random history ID restores searches from bounded tab memory or the
current session entry. Old q links are scrubbed on arrival. The host may
already have received the first request. Analytics remains disabled and
the same flag gates disclosure and the optional CSP origins.

## D-040 Rehearse commands in separate browser simulations

Beginners can watch an action, type it with explanations, and apply it to a different task from memory. All three modes use the same parser and simulation as the corresponding full lab. Each mode gets its own state so watching an example cannot solve a task, modify a saved repository or expose a previous command as the answer to a challenge.

Only a successful simulated result that meets the current goal advances practice. Save finished manual modes as optional fields on the existing lab record. Keep practice transcripts and undo history in memory. These exercises are additional practice and do not change the XP formula, path requirements or full-lab completion criteria.

## D-041 Keep lab credit separate from the current workspace

Save a bounded, validated snapshot of each of the five Full labs with command practice. Restore data without executing its transcript. Use Undo for the most recent 20 inputs or actions during a visit. Show when a previous achievement is absent from the current working state. Resetting a simulator keeps the learner's history. Only confirmed start-over clears that lab's earned credit. A progress import clears separate workspaces after the replacement progress has been saved successfully.

Inserting a starter is a chance to review the command. Task evaluation starts when the learner runs it. For diagnostic tasks require the requested observation, including the query plan, file or image comparison.

## D-042 Resume all 15 full terminal labs without replaying commands

A completed serial benchmark could outlive the measurement required for the
next exercise. Validate and store each simulated world and its recent
transcript together on this device. Retain the earlier Terraform format for
reading. The next explicit command upgrades the record. Progress import
clears the entire workspace key group. Do not export transcripts, execute
stored inputs or award credit on load. Guided practice and Challenge keep
only completion in the progress file. Their Tab suggestions use vocabulary
independent of the current solution.

## D-043 Extend programming without replacing foundation progress

Retain the five published module IDs and all old checkpoints. Give each additional workshop a stable public ID. Keep authored traces separate from the small interpreter that runs learner instructions. Show the limits before execution. Use downloadable starters for full language features that require local toolchains. Preserve zero remote execution, no new dependencies and the existing CSP. The course check uses the shared quiz engine and saved assessment history. Course checklists do not earn XP.

## D-044 Separate guided completion and independent practice

A successful prediction or a matched repair is evidence of completing a guided task. Introduce writing before the first workshop and provide a beginner stopping point alongside the existing full-course measure. Run short programs in the bounded editor. Only compare reviewed repairs inside guided simulations. Use local downloads for full project tests and clearly mark the checklist as self-reported. Preserve assessment totals, checkpoint IDs, backup compatibility and the static deployment.

## D-045 Keep the footer counter independent of learning

The owner approved one production Pages Function and a separate D1 database
on the free plan for [visitor estimates](VISITORS.md). A random browser ID
lets tabs and refreshes share a count without IP addresses or cookies.
Keep only its digest and last activity time. Fetch totals without extending
activity. If the service is unavailable, hide counts and continue learning.
This approval excludes Cloudflare Web Analytics and all learning telemetry.

## D-046 Share engineering practice across paths without reopening completed courses

A learner may study a retry once and use it in a backend, quality or agent workflow. Store studio evidence against stable activity IDs in the optional progress v2 studio list. Reference the same experiment from related lessons, paths and specializations. Keep original requirements unchanged. Filter local backups against the activity manifest and keep typed explanations off the network.

Use a small search catalogue and lazy subject packs. Guided runs demonstrate a fixed example before showing adjustable controls. Only independent validation earns lab credit. Starter projects include local tests and an explicit self-review boundary. This keeps the application browser-first and avoids tool credentials, live model calls and real payment operations.

## D-047 Preserve programming checkpoints while introducing Python first steps

Start the four new first-* workshops in the existing Start here list using the same topic renderer. Keep the five original positional start-N identities for the interactive foundation exercises and select them by their original IDs. Place remaining workshops at the end of the corresponding level. The optional practice projects have individual filenames, tests, links and practice-* keys. The original project retains its existing keys and assessment link.

A learner meeting all original Python requirements still has credit for the original syllabus. A separate result reflects the expanded requirements. No new workshop is checked until its own phases have been attempted successfully. The original assessment size and v2 backup format stay intact. No runtime dependency is added.

## D-048 Keep saved milestones while presenting short study sessions

A roadmap milestone can expand into a long prerequisite chain. Split its existing ordered list into adjacent subject groups of up to three items for navigation. Only earned activities and existing milestone confirmations affect progress. Showing a different topic, writing a first line or visiting optional programming practice cannot award milestone credit. Practice links set the current study context without changing which path the learner follows.

The training lab explains its own final drift exercise. An entire deployment pipeline is unnecessary preparation for fitting a first model. Keep that deeper study later in both affected paths. Keep original milestone IDs, all unique resources and the original workshop IDs while allowing their presentation order to change.

## D-049 Check independent Python practice separately

On 2026-12-22 we added an optional checkout sequence to the Python course.
Record the first set of passing results and any earlier in-task help. Offer
a different problem a day later so copying a remembered answer is less useful.
Preserve earlier course credit and keep the draft out of backups. The separate
downloadable project can exercise SQLite persistence using real Python without
hosting a code execution service or processing anyone’s files on a server.

## D-050 Save new progress outside the v2 record

An open 9d5a511 tab removed Python checkout practice saved by 169a9a9, because
each build treated unknown v2 fields as damage. Released builds cannot be
changed. **Decision:** keep v2 for what they understand and save newer fields
under `techvisual.progress.more.v1`. From this release on, a build carries
unknown entries along instead of repairing them. An import still has to match
the current version in full, because it replaces existing work. Consequence: a
newer backup can be rejected by an older open tab until that tab is reloaded.

## D-051 Show numbered topics over the saved milestones

Most paths showed three broad milestones with up to 20 activities, so a
beginner could not see the order of topics. **Decision:** `src/data/pathTopics.ts`
splits each milestone into named runs of neighbouring activities, and pages
number those topics. Milestone ids, checklist keys, activity order, percentages
and time totals stay as they are, so saved progress needs no migration. The
last topic of a milestone holds its practice task, finish condition and tick
box. A topic is complete when its activities are, or when its milestone is.
Skill-map lessons and labs outside the milestones are listed as extras and
never change step progress. Old `#milestone-<id>` links open the matching
topic. Consequence: a new activity or skill needs a place in `pathTopics.ts`,
and its test fails until it has one. The per-step topic dropdown is removed.

## D-052 Number technology courses from their lesson order

The 21 `/learn/<topic>` pages showed a grid of lesson cards, a foundation link
and a first lesson link, so a beginner could not tell what came first.
**Decision:** `courseSteps()` in `src/data/journey.ts` numbers a topic's own
lessons in `LESSON_SEQUENCE` order and attaches the lessons from other courses
each step relies on. Those background lessons do not count toward the course's
steps. Levels may not drop within a course, or within a named part where a
course covers separate subjects (`parts` in `src/data/topicStart.ts`); a unit
test enforces this. Nothing new is saved: completion comes from existing lesson
progress. Consequence: "next lesson" suggestions follow the new order.

## D-053 Keep the offline download compressed

The offline files reached 7.95 MiB of an 8 MiB limit, so the next lessons would
have failed the build. Almost all of it is lesson text and code. **Decision:**
the service worker compresses each file with the browser's own gzip stream when
it is saved and unpacks it on use, which takes about 3 MiB. No lesson is left
out and no dependency is added. Browsers without compression streams store the
originals as before. The build now limits the compressed files to 5 MiB and the
originals to 12 MiB. Consequence: saved entries are not directly readable, so
every read must go through `saved()` in `scripts/offline-worker.js`.

## D-054 Recover lazy components interrupted by full navigation

WebKit can cancel a module after beforeunload and before the current document
receives pagehide. React would treat this as a failed component and paint an
error on the departing page. Use the shared lazy component loader during each
pending import. Only WebKit's module-download TypeError during that transition
qualifies for recovery. The original page gets a single retry if restored or
used again, with a bounded wait if the navigation never commits. Active-page
errors and failed retries still reach the existing error boundary. No global
error filtering, automatic reload or new stored state is needed.
