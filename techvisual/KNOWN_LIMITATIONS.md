# TechVisual — Known limitations

## Python checkout trial

The shop exercises check printed results on finite cases. They cannot prove
how the learner solved a problem, whether they relied on outside help or
whether their code works for every input. “Without hints” counts only
the in-task hint and worked-example controls before the first pass. A device
clock controls the 24-hour delay. Written explanations are for self-review.
The local SQLite project requires Python 3.12+ and reports results only in
the learner’s terminal. Its fictional tax and rounding rules are for practice.
The independent exercises are currently in Python only. See
[the evaluation protocol](INDEPENDENT_LEARNING_REVIEW.md) before extending
the approach to other subjects. No study with first-time learners has run.

## First-page and command exercises

Frontend Step 1 accepts a heading, a plain-text paragraph and one font-weight rule.
It previews the allowed values as text. It never injects the submitted HTML or CSS.
The joins exercise supplies SELECT and FROM, and checks a join between two fixed tables.
The Git exercise uses the simulated repository with one pre-edited file. Resetting these
short exercises does not reset a full lab. HTML practice and extra LLM evaluation
preparation are optional and do not change the number of required activities.

## First-time programming study

Python practice accepts division results such as `7 / 2` and displays `4 / 2` as
`2.0`. It still starts from whole-number literals, limits intermediate magnitudes,
and supports Python `//` and `%` with whole-number operands only. JavaScript and
TypeScript model division on ordinary numbers. These are bounded teaching interpreters.

Learning Help provides curated examples in English, Telugu, Hindi and
Tenglish. The practice editor gives diagnostics in English and supports a
subset of each language. Help does not inspect the editor or run a
compiler. A practice link opens the closest relevant existing unit. For
example, Java and Rust removal notes link to collection exercises on adding
items. The TypeScript break example links to a loop exercise. Some other
operations require a local development environment. Choose the programming
course for ambiguous questions or name it in the question.

The early editor supports the browser interpreter’s documented subset. Its opening one-line experiment is ungraded. The updated Python beginner goal includes five more activities than the earlier goal. Saved work and original course completion credit remain valid. The displayed beginner fraction can change, as can partial roadmap percentages when activities move between milestones. Optional language course time is extra. This design still needs observation with unaided first-time learners.

Help matches common question forms to local study notes. It cannot inspect a learner’s traceback or diagnose arbitrary code. Indentation links to the Python condition exercise. The frontend checkout lab supplies a JavaScript preview before the learner writes their own logic. Long steps use groups of two to five activities. Later lets a learner defer work, but the full step still counts every activity, including all 20 for security controls, 17 for DevOps delivery and 16 for the AI portfolio. The activity order was checked against declared prerequisites and selected practical dependencies. These checks cannot establish how much prior knowledge each learner brings.

## Engineering curriculum preview

The [coverage matrix](CURRICULUM_COVERAGE.json) rates 124 entries as partial. These have decision practice and a changed situation to explain. Additional independent implementation exercises and novice observation are needed to judge transfer. The 21 support tickets and their traces use fictional fixtures. An exercise cannot predict a production model’s reliability. Project checks cover selected cases. Learners run their own implementation locally.

The assessment index occasionally exceeded the 2.5 s synthetic LCP budget on both builds. Six pages triggered an automated tap target warning after programmatic scrolling put controls behind the sticky header. The warnings cleared when focused and visible. Device testing and screen reader checks remain open. See TEST_RESULTS.md for details.

## Visitor estimates

The [visitor counter](VISITORS.md) counts participating browsers from 20 December 2026 onward. It does not count exact people. Private windows, different devices or storage deletion can split one visitor into several. Shared browsers and opt-outs can lower the total. Offline activity is excluded. The displayed number can lag the five-minute cutoff by one 30-second refresh interval. If the database or free quota is unavailable, the footer hides the card and learning continues.

## Programming course scope

The syllabus covers selected beginner through professional skills in five languages. The full standard libraries, toolchains and frameworks are outside this release. For example, the Java course teaches dependency injection and testing principles without a full Spring Boot or JUnit build.

Guided workshops illustrate specific snippets. Repairs accept reviewed alternatives and limited changes in formatting. A valid solution outside this set can still be unrecognised. The trace uses the course example. The editor runs short programs with whole numbers, strings, flat collections and simple functions. The Python editor also handles True, False, None, conditional chains, an if inside a loop and f-strings. Braces in an f-string accept the same values and calculations as other lines, plus width, alignment, sign, separator and fixed decimal formats. Conversions such as `!r`, the `=` shortcut, nested formats, triple quotes, method calls and print with several values are not supported. Nested loops, general function bodies and full Python conversions remain outside its scope. A spelling hint needs one unambiguous name at most one edit away, with at least three characters in both names. It gives simplified errors and cannot replace a full compiler or type checker. The supported syntax panel describes the limits for each language.

The beginner milestone records guided work. It does not certify independent coding ability. The four required writing tasks save a pass. Three optional challenges, typed drafts and unsubmitted assessments do not survive navigation. Project tests need the appropriate local tools and run on the learner’s machine. TechVisual cannot inspect that machine or confirm the self-reported checklist. The eight-question assessment samples the curriculum and does not test every workshop in one sitting.

## Full lab controls

All 15 full terminal labs resume in the same browser. Older versions did not store every workspace. Prior task credit is kept, but lost work cannot be reconstructed. Simultaneous edits in two tabs can overwrite each other. Guided practice and Challenge preserve completed activities only. A Full lab undo stack lasts one visit. Browser-reserved shortcuts such as Ctrl+W and Ctrl+L may be handled by the browser. Use sample input only on shared devices.

## Command practice

- Linux, Git, Docker, Kubernetes and SQL each have a worked example and one transfer challenge. The supported commands and SQL grammar are bounded. A valid command on a real system may be outside the simulation.
- Guided practice accepts alternative results when the simulator and step support them. A completed exercise demonstrates those checks only. Clipboard use is allowed, so completion does not prove unaided recall.
- Changing modes preserves submitted work on the page. Reloading or leaving the lab clears unfinished Guided practice and Challenge attempts. Finished exercises remain in My Learning where local writes are available.
- The Linux exercise assumes an approved backup of a simulated debug log. Its cleanup would destroy file contents on a real server. The Git editor command, Kubernetes clock and SQL times are teaching models.

## Local recovery limits

- My Learning counts saved assessment attempts. History retains the latest 100 attempts across subjects plus an earlier best per assessment where available. A lifetime count cannot be recovered from these records.
- Path completion reflects saved learning activities and self-reported project or workplace checks. The site cannot verify a publication, a job qualification or independent work on another device.

- Scores already removed from an older 100-attempt history require an earlier backup. Only future displacements can be archived automatically.
- Tabs opened before a release that added activities can remove credit for those new activities while they stay open. This affects builds up to 169a9a9, for example a tab older than 236253a and the Python steps added there. The removed record stays in the damaged-progress download. Python checkout practice is saved separately and is not affected. Later builds keep entries they do not know.
- A device that denies local storage cannot save across reloads. Export the current copy before closing the tab. Backups exclude lesson drafts, preferences, offline downloads, optional AI files and all simulated lab workspaces and their terminal histories.
- Git saves up to 32 branches, 64 additional commits, 8,192 characters per file, 100 recent commands and 400 output lines within a 65,536-character transcript budget. Workspaces lost before this change cannot be reconstructed from task credit.
- A solved incident shows its original result and published evidence. Reloading a retry returns to review. Unfinished attempts and private terminal input are not saved for incidents.
- Import checks published activity keys and attainable score totals. It cannot authenticate the person who earned a result. A future catalogue change may require a migration.
- Sharing a search link shares filters only. The first request for a legacy link with q can still reach the host. With tab storage disabled, reloading clears search text.


Honest list of what TechVisual does not do yet, or does only in simplified
form. Updated for Round 10.

## Round 10 validation scope

- Telugu covers homepage navigation, introductions and the web request demo.
  Job names and returning learners’ resource titles retain the names used in
  English courses. Telugu lesson files remain unpublished. Native-language
  editorial review of the homepage is pending.
- The solo pull request uses a simulated teammate and an exact file check.
  Hosted reviews and branch policies depend on repository settings. The local
  Git rehearsal is separate from the optional hosted example.
- Docker, kind and kubectl installation guidance assumes a supported system
  and local permissions. Links and guide selection were checked. Installers
  and the optional hosted workflow were not executed in this round.

## Round 8 validation scope

- Preview URLs remain accessible to people with the link. `noindex` asks search engines to exclude pages and provides no access control. A private test site would require separate access controls. Production crawling and inclusion remain unverified until after an approved launch.
- Performance checks simulate a throttled Chromium phone on a local gzip server. Actual network speeds, field experience, physical phones and screen readers require separate evaluation.
- Spelling suggestions prefer exact matches, skip very short acronyms and limit edit distance to two. A wholly unrecognizable Help question gets three clearly identified starter links. No guessed answer is graded.
- Review dates refer to internal editing. Independent technical review remains pending. No analytics or production release change was made.

## Computer Science courses

- These are subject courses. Roadmap checkmarks are self-reported. Passing an assessment records a score for the taught material. Neither demonstrates professional qualification.
- The Data Structures and Algorithms labs use small, bounded sets of integers. Comparison counts describe the selected algorithm on the given input. Timing the animation cannot benchmark a real system.
- The circuit lab simulates up to two qubits and eight gates, with repeatable samples and independent readout errors. It omits device noise during gates, drift and hardware constraints. Correlation in one measurement basis alone cannot demonstrate entanglement.
- The three portfolio starter scripts run locally with Python 3. The browser activities work without installing Python or connecting to a quantum service.

## Beginner walkthrough and device checks

- Every lesson and project offers browser practice plus an optional local guide. Some guides model one concept. Other snippets can require an existing local project. Independent setup depends on the tool version, operating system and available storage. The in-browser learning route stays free.
- The glossary covers selected terms in each lesson. Automated checks establish presence, order and accessibility on sampled pages. Independent comprehension across all careers needs observation with first-time learners.
- Download cancellation is exercised using simulated responses. No large model was downloaded for this retest. Physical phones, assistive hardware, Jenkins and Power BI Desktop require separate validation.

## Visual interactions

- The homepage illustrates one dynamic course website in a browser simulation. It uses an isometric illustration and SVG overlays. TechVisual itself still serves static files.
- Eight highlighted careers have custom cover illustrations. Other careers use icons. All career checklists use the same interactive map. Catalogue illustrations reuse motifs for related concepts.
- Comparing two runs is limited to the current session of a guided experiment. Resetting or leaving the lab clears the comparison. Saved task completion still follows the normal local progress rules. The 15 dedicated simulation labs retain their own controls.
- Responsive browser emulation cannot establish experience with a real touch screen, a screen reader or a low-memory phone.



## Guided study
- English Help recognises lesson headings and selected beginner questions.
  Catalogue matching can still miss misspellings and unfamiliar phrasing.
  Relevant suggestions for unanswered questions remain open work.
- The introductory questions are ungraded self-checks. The site shows a worked
  answer and does not evaluate spoken explanations. Passing automated checks
  establishes coverage and interaction behaviour. First-time learner comprehension
  still needs observation with actual beginners. English narration requires a
  compatible local voice.
- Reading and lab times are estimates. Guided projects use a 90-minute allowance, other untimed activities 30 minutes. They exclude independent portfolio work.
- A shared badge URL shows public criteria. Each browser calculates its own checklist status.
- The ticket counter runs a bounded teaching subset of Python. Lesson drafts resume on the same site, device and browser profile. Up to 24 recent drafts fit within a 320 Ki-character budget. Save a separate copy of important code. Private mode, clearing site data, replacing progress or exceeding storage limits can lose drafts. A saved step restores its controls, not arbitrary scroll position, timers, separate lab sessions or timed assessments.

## Content coverage
- The Data Scientist path uses a small synthetic sample and precomputed
  customer scores. The checkout lab uses simulated outcomes and an approximate
  interval. Its decision rule applies to the teaching scenario. It cannot
  establish that a real checkout will improve. The Python examples can be
  run locally. Browser practice needs no package installation.
- **137 published lessons**. Selenium, Cypress, Jenkins, Spark and Power BI
  each have an introductory lesson, a browser simulation and an assessment.
  See CURRICULUM.md. Lessons built on the ModelLesson kit use
  declarative models for their panels: their experiments compute outcomes
  from simple formulas and fixed rates, described in each lesson's
  "Simplified vs real" section.
- **27 career paths have guidance** alongside **3 subject courses** (what the job is, a typical week,
  completion criteria, portfolio ideas), an interview set and a path
  assessment. Every skill on every roadmap now has at least one TechVisual
  lesson or lab. Link coverage alone cannot establish skill depth.
- **46 labs published** including the checkout experiment, the three Computer Science labs, 27 guided exercises and the original 15 (Kubernetes cluster, networking, Kafka, database, API
  testing, AI evaluation, Linux server, Docker, Git, web security, Terraform,
  incident response, UI test automation, machine learning, inference serving). Every career path
  has at least one lab. Their worlds are small, fixed models: for example a
  20,000-row seeded table, six Kafka partitions, eight evaluation cases, four
  Terraform resources, and model scores from fixed formulas. Each lab lists
  what it simplifies.
- **No technical expert review yet.** Content is written from official
  documentation and checked automatically for structure; accuracy review by a
  person is pending (status `draft` in content files).
- **English lessons.** Telugu drafts are kept in the repository but not served.

## Simulation fidelity
- AWS and Azure start with one private storage workload apiece. ETL Testing uses one small sales batch. These are introductory routes. Provider certifications, full policy evaluation, vendor tool courses and live infrastructure are outside these exercises.
- New guided labs combine short teaching sequences with bounded controls and checked outcomes. They supplement the 137 published lessons. No automated test establishes full curriculum coverage or professional competence.
- The sales exercise accepts the displayed join and grouping with COUNT(*) or SUM(amount). The database terminal retains its own SQL subset. Service storage survives the simulated restart only. The checkout shows illustrative source code and fixed controls. The monitoring panel uses synthetic samples. Fourteen other short cases model a limited set of configuration decisions. External technical review is pending.
- **Inference engineering** uses a deterministic single-device model. Its fixed
  scheduler rounds and memory estimates teach how to make a comparison.
  Real kernel performance, output quality and GPU capacity need measurement on
  the selected hardware and model. A learner-owned Ollama or vLLM server is
  optional and runs separately from TechVisual.
- Terminals accept only the commands each lab or incident implements; no real
  shell, no pipes or redirects. Output is modelled, not captured from real
  clusters, and simplified (for example fewer columns and fixed names).
- Incidents have one intended root cause and fix; real incidents often have
  several contributing causes.
- Lesson simulations are simplified models (listed per lesson in
  "Simplified vs real").

## Platform
- **Progress lives in one browser.** Clearing site data, private windows or
  another device lose it; export/import is the only transfer method. There is
  no sync and no account, by design.
- **XP and badges are local**; they prove nothing to an employer. Checklists
  (projects, workplace, interview rubrics) are self-reported and earn no XP.
  "Mark section done" on lessons is also self-reported and still earns a
  small amount.
- **Full screen** is offered only where the browser supports the Fullscreen API
  (not on iPhone Safari); zoom and speed work everywhere.
- **Offline is opt-in.** Without the download from My Learning, opening a page
  offline that was not loaded yet shows "This page could not load" with a Try
  again button. With it, pages open offline from the cached app shell; social
  preview images are not cached, and the browser may evict the download when
  storage is low.
- **Search** is a local keyword index over published items, not full text of
  every lesson section.
- **Read aloud uses the browser's voice** (D-020). Quality varies by device and
  some technical terms are mispronounced; it is off by default and hidden when
  the browser has no English voice.
- **Simple views are English-only** (D-018) and their analogies have not yet
  been reviewed by the owner.
- **In-browser execution** is real only where it is safe and free: the API
  testing request builder sends real requests to an in-page mock API. Other
  panels are deterministic simulations and say so. Lab terminals reject flags
  they do not model and list the ones they support.
- **Analytics is off** until the owner enables Cloudflare Web Analytics.
- **Not deployed to production.** Only a preview deployment exists.

## Testing
- No manual screen-reader pass yet (automated axe checks pass on every page
  visited by e2e).
- Lighthouse scores were measured for the original lesson pages, not yet for
  every new platform page.
- The automated regression suite uses desktop Chromium and a 375px mobile viewport. Firefox and Linux WebKit smoke tests covered workshop discovery, prediction feedback, assignment persistence, keyboard diagram panning, Terraform drift credit and Telugu study notes. Safari on Apple devices and physical mobile devices still need testing.


## Learning Help

- The no-download helper matches questions to linked notes in four languages.
  It can also show relevant English excerpts from published lessons. An uncached
  excerpt needs a connection. It cannot answer every question.
- Optional local AI uses a small model to fit a browser. It can make factual
  mistakes, omit details, or answer in the wrong language. Telugu, Hindi and
  Tenglish need native-speaker quality review before making a production
  quality claim.
- The first download is about 650 MB including the runtime, so the AI mode
  may fail on slow connections or devices with limited memory or storage.
  Roadmaps, lessons and study notes remain available without it.
- The help chat is separate from site localization. The lessons and the
  site's navigation remain in English.
