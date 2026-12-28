# TechVisual — Progress

Updated at the end of every task. Test results here are real outputs only.

## Current phase

### Console output and missing-page search · based on 5485302 · 2026-12-28

- The local JavaScript and TypeScript interpreters evaluate each console argument in order and keep one output line per call. The 404 page uses the existing private search handoff and keeps all three roadmap cards.
- Passed 181 focused editor tests, 35 search and SEO tests, lint on the changed TypeScript files, and 8 Chromium checks on the development server across desktop and a 375px phone viewport. Both editors printed `hi 5` and `1 2 3`. Search worked with Enter and the button. The 404 accessibility and width checks passed.
- The production build of 0cdba14 passed the 471-URL static check and 16 focused browser checks. Its first CI run caught an old Python regression test that expected JavaScript to reject multiple arguments. Updated it to check both web editors for one line of text followed by a blank line. All 985 programming tests in 25 files then passed locally.
- Next, verify full CI and the release build for the follow-up commit and repeat both flows on Cloudflare. These local checks do not include a physical phone.

### WebKit navigation during a pending import · based on 13c925f · 2026-12-27

- Held the catalogue or workshop module while starting a full navigation. WebKit showed an import error on the outgoing page in all three baseline attempts. On the candidate, none of the three showed an error. Active-page failures still offered Try again. A cancelled navigation can retry once (D-054).
- Lint, type checking, preview build, and 5,397 unit tests in 444 files passed. The local project driver ran five Chrome checks but could not start the installed WebKit version. Using its matching Playwright driver, the first cross-browser run exposed a separate WebKit resource timing entry for a zero-byte artwork cache hit. The artwork check now requires one URL and one transfer. The final focused run passed all 10 initial-content and offline checks across Chrome and 375px WebKit.
- Next, verify the full CI browser suite and the deployed assets. These checks do not cover physical Safari devices.

### Discovery and LLM Evaluation · based on 966eba7 · 2026-12-27

- The live site already returned one noindex directive on each of /help, /search and /my-learning. All three are absent from the 471 public sitemap URLs. Preserved that policy and added tests. The interactive and static 404 pages now offer three starting paths. Five required LLM Evaluation lessons precede the 14 labs. The two extra prerequisites are available for review. Saved work still counts.
- Local checks passed for lint, type checking, catalogue regeneration with no generated changes, the static build (475 pages and 471 sitemap entries), and 5,392 unit tests across 443 files in one shared thread.
- The selected browser suites covered discovery, engineering tracks, the site shell and SEO. All 189 desktop checks passed. The mobile worker stalled before starting when macOS offloaded project files. A separate run on the same build passed 37 mobile checks and reported 152 configured skips, including desktop-only HTTP checks.
- Visual inspection caught cramped mobile card labels. After stacking them and adding a layout assertion, the final build, TypeScript, targeted lint and all 10 affected desktop and mobile browser checks passed. Four separate Chrome and WebKit combinations covered desktop and 375 px layouts, the three robots directives, five foundation rows, 404 links with and without JavaScript, and horizontal fit. The wider unit and browser totals above precede this CSS refinement.
- Next implementation task is owner review before deployment. No production or preview release was made. Physical phones and native review of the Telugu additions remain outstanding.

### Beginner QA follow-up · local worktree on ce76b37 · 2026-12-27

- Branch `techvisual/fresher-qa` starts at the reviewed release. No push, hosted deployment, settings change, new account or storage migration. See [CHANGELOG.md](CHANGELOG.md) for the learner-facing changes and [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md) for practice boundaries.
- The six medium findings now have a local fix. These cover Python division, JavaScript and TypeScript number results, a clear next step on programming lessons, SQL joins, Git staging and an HTML/CSS writing exercise before browser rendering. Python Step 2 keeps its deeper explanation available on demand.
- Other fixes include SQL and indentation hints, a task chooser, QA vocabulary, light preparation for LLM Evaluation, case guidance, behavioural practice, difficulty filters, the mobile editor shortcut, keyboard focus, empty search feedback, mobile breadcrumbs, missing-page links, directory shortcuts and a web app manifest. Lesson introductions and setup panels use different React keys. The no-voice explanation appears once.
- The sitemap intentionally excludes personal progress, search and Help. Local builds stay noindex. The 471 sitemap URLs and those three additional pages returned HTTP 200 with 474 distinct page titles. The prerendered links had 468 distinct local target paths, all accounted for.
- Local checks passed for `npm run build` (including TypeScript), 475 prerendered pages and the 528-file download (3.1 MiB compressed, 8.0 MiB unpacked). Full lint had one Fast Refresh warning. Moving the notice parser to its own module resolved it. A strict lint rerun on the affected files passed.
- Vitest passed 5,392 tests in 443 files with a single shared thread. The initial three worker failures involved jsdom's missing Blob stream, so the worker harness now uses the native Node Blob. A separate isolated run passed all 15 tests for the worker, HTML/CSS, command exercises and case guidance. All eight Python division examples matched Python 3 and five JavaScript expressions matched Node.
- Local Playwright regression on the final build passed 68 checks with 0 failures and 2 intentional skips. The desktop-only header and browser-level download were tested on desktop only. Tests covered programming guidance, the first tasks in four paths, interviews, SQL, Git, navigation, the HTML/CSS exercise, case coaching, read-aloud and offline recovery. The earlier browser run caught a duplicate introduction and a selector that also matched the source textarea. Both were fixed. All 528 saved files matched the originals, and progress survived offline access and cache removal.
- A separate Chromium check on 19 pages at 320, 360, 390, 430, 768, 1024, 1440 and 1920 pixels found no horizontal overflow, page or console errors, cookies or off-site requests. The check included the SQL missing-column hint, the three QA terms and jumping to the editor in all five languages.
- Next implementation task is to validate installation and real speech output on physical phones and review the learning flow with first-time learners. No hosted CI, production checks or live updates in this local round.

### Smaller offline download · preview candidate · 2026-12-23

- The opt-in offline download takes about 3 MiB of browser storage instead of 8 MiB. All 518 files are still included.
- Each file is stored compressed and unpacked when a page needs it. Browsers without compression support keep the originals.
- The build limit is now 5 MiB compressed and 12 MiB unpacked, so there is room for new lessons.
- A browser test compares every saved file with the file the site serves. Local lint, typecheck, unit tests and build passed. Full regression results are in [TechVisual CI](https://github.com/madhukambampati/annapurna-app/actions/workflows/techvisual-ci.yml?query=branch%3Atechvisual%2Ffresher-roadmaps). Production needs separate approval.

### Numbered steps on all 21 technology courses · in production (`e72fc5a`) · 2026-12-23

- Every `/learn/<topic>` page is now one numbered list with total time, "0 of N steps complete" and a single Start or Continue button. Lessons from other courses appear just before the step that needs them.
- Lessons run from easier to harder in AI, Git, Testing, System design, Kubernetes, Cloud and CI/CD. AI starts with "How an LLM writes a reply". AI, Testing and Programming foundations have named parts.
- JavaScript teaches DOM events before event bubbling, and the call stack before the event loop. The TypeScript page sends newcomers to JavaScript first.
- Lesson text, URLs, ids and saved progress are unchanged.
- Local lint, typecheck, unit tests and build passed. Full regression results are in [TechVisual CI](https://github.com/madhukambampati/annapurna-app/actions/workflows/techvisual-ci.yml?query=branch%3Atechvisual%2Ffresher-roadmaps). Production needs separate approval.

### Several values in Python print · in production (`33cf8d3`) · 2026-12-23

- The Python practice editor called `print("Total", total)` a mistake. It now accepts any number of values, a trailing comma and an empty `print()`.
- Compared 30,000 generated programs with Python 3.13. Output matched for 22,711 and both stopped with an error for 7,289. None differed.
- `sep=`, `end=`, joined text and method calls inside `print` are valid Python that the editor cannot run. It now says so. A missing comma gets its own hint.
- Local lint, typecheck and unit tests passed. Full regression results are in [TechVisual CI](https://github.com/madhukambampati/annapurna-app/actions/workflows/techvisual-ci.yml?query=branch%3Atechvisual%2Ffresher-roadmaps). Production needs separate approval.

### Numbered topic steps on all 30 paths · in production (`324c9e0`) · 2026-12-22

- Compared path clarity with a public roadmap site at the owner's request. Used the idea of one topic per step only. No text, design or code was copied.
- All 30 career paths now show 4 to 12 numbered topic steps (239 in total) with a one-line summary, activity count and time. Before this, 21 paths showed three broad steps. Saved step ids, activity order, percentages and total time are unchanged. See D-051.
- Lessons and labs that were only in the skill map now appear as **Extra** in the matching step. They do not change step progress. A star marks the ones that count toward the completion criteria.
- Job details, badge, criteria, skill map, tools, portfolio, interviews and sources moved below the steps into **More about this path**. The page shows one time estimate.
- The first Linux lesson explains file, folder, terminal, shell, `pwd`, `ls`, `cd`, path and root before they are used. A first visit to Home shows a three-step **Start here** in English and Telugu.
- `src/data/pathTopics.test.ts` checks that every activity appears once in its original order and that each extra comes after its prerequisites. Local lint and typecheck passed, with 5,315 unit and component tests in 439 files. The affected roadmap, Home, offline and old-tab browser tests passed on desktop and phone sizes. Full regression results are in [TechVisual CI](https://github.com/madhukambampati/annapurna-app/actions/workflows/techvisual-ci.yml?query=branch%3Atechvisual%2Ffresher-roadmaps).
- Behaviour change: the "Later" label and the topic dropdown inside long steps are gone. The step order replaces them.
- Not checked: physical phones, Safari and real beginners. Production needs separate approval. Lessons for Bash scripting, Docker Compose, Helm and Prometheus do not exist yet.

### Safer progress and f-strings · preview candidate · 2026-12-22

- Reproduced lost progress with real 9d5a511 and 169a9a9 builds on one origin. An idle old tab removed Python checkout practice saved in a new tab, and a second pass overwrote the recovery copy. With the fix, practice stayed at 1 of 8 when the old tab was idle, clicked, or the last build opened, without a repair notice.
- Python checkout practice now has its own storage key and merges across tabs. Builds from this release on keep entries they do not know. Backups remain one file and earlier backups import. See [the rule for new fields](ARCHITECTURE.md#adding-progress-fields) and D-050.
- `e2e/old-tabs.spec.ts` runs the released stores of 9d5a511 and 169a9a9 in a second tab: idle, used twice, opened last, and deleting progress.
- Added f-strings to the Python practice editor. Of 134,818 generated programs, 36,034 matched CPython output, 95,904 failed in both, and 2,880 valid formats were reported as not supported. None gave different output. Java, JavaScript, TypeScript and Rust traces matched 169a9a9 for 44 sample programs each.
- Local lint and typecheck passed, with 5,188 unit and component tests in 438 files. The preview build wrote 471 sitemap entries. 169 related browser tests passed and the redundant mobile offline run was skipped by design. Full regression results are in [TechVisual CI](https://github.com/madhukambampati/annapurna-app/actions/workflows/techvisual-ci.yml?query=branch%3Atechvisual%2Ffresher-roadmaps).
- Not checked: physical phones, Safari and a real learner's device. Tabs opened before 236253a can still remove credit for steps added there. Production needs separate approval. Next step is to observe two or three beginners.

### Independent Python practice · preview candidate · 2026-12-22

- Compared the [30 existing paths and five language courses](INDEPENDENT_LEARNING_REVIEW.md) with independent practice goals. Added an observer sheet for future sessions with beginners. No learner study has taken place.
- Added optional Python shop practice on the course route. Eight problems and eight delayed variations have 99 cases. The shop applies whole-rupee fictional rules. Examples and hints are optional. Compare first-pass evidence in My Learning. All earlier course credit remains valid.
- Added an inventory and invoice simulator, a local SQLite starter, ten tests and a portfolio brief. Fixed a valid nested Python condition that the first browser test incorrectly rejected. Added mobile indentation and reduced the opt-in offline download by using one size of the home illustration offline.
- Focused checks passed 405/405. Compared 121 example, test and custom outputs plus 15 nested alternatives with Python 3.12.14. Downloaded all three project files from the UI, confirmed the two unfinished functions cause nine expected errors and passed all ten tests after implementing those functions in a separate local copy. The repeated ticket returned ₹472 and left three units both times. A new sale left one.
- Chromium walked through all eight exercises and eight follow-ups at 320 px in dark mode and 1440 px in light mode. Both restored progress, opened downloads and had no page overflow, console errors, cookies, third-party requests or non-GET requests. The separate exercises use a test fixture with earlier completion times to simulate a return visit.
- Local lint and typecheck passed. Fixed a missing prerender manifest entry by passing the existing course metadata to its lazy child. Focused lint and 71 checks passed afterwards. The build wrote 475 pages and 471 sitemap entries. Offline files total 8,296,853 bytes, down from 8,366,703 on the prior preview. Built-site Playwright passed 11 checks including the offline test, editor, Help, checkout and axe. The redundant mobile offline run was skipped by design. Full regression results are recorded by [TechVisual CI](https://github.com/madhukambampati/annapurna-app/actions/workflows/techvisual-ci.yml?query=branch%3Atechvisual%2Ffresher-roadmaps).
- Next step after preview verification is to observe real beginners using the immediate and delayed tasks. Keep other courses unchanged until we have that feedback. Production still needs separate approval.

### Python editor and Help production release · 2026-12-22

- With owner approval, rebuilt [9d5a511](https://github.com/madhukambampati/annapurna-app/commit/9d5a51170dedc217f2462bb3f99145e760fe139a) from approved preview 53c9233e for the canonical host. Cloudflare confirmed [0f2aede7](https://0f2aede7.techvisual.pages.dev) active on [TechVisual](https://techvisual.pages.dev/programming/python?unit=editor), replacing 07410509. No project configuration or visitor binding changes.
- [CI](https://github.com/madhukambampati/annapurna-app/actions/runs/51144543535) passed all seven jobs with 4,949 unit and component tests and 3,481 browser tests passed, 169 browser tests skipped. The production build passed 229 focused tests, the catalogue comparison and local checks on 36 pages.
- All 1,020 live checks passed. Six URLs needed retries. Those six and 15 controls passed again without retries. Confirmed public indexing, private and preview exclusions, security headers, and read-only visitor counts. The release script initially used an invalid relative URL for search. With the correct host the walk passed 37 pages, including an incident, dark mode, search and all five course checklists.
- Six live Python Playwright tests passed. After one initial mobile timeout, all 52 editor cases and 17 Help responses matched the approved preview at 375 and 1440 px. Three further fresh phone-size contexts opened the editor and printed a on the first attempt. Checked 436 other course answers per width at 360 and 1440 px. The 705 XP backup survived import, reload and export.
- Next validation is a physical phone walkthrough with a first-time learner. Browser checks used Chromium emulation.

### Python literals, variable hints and Help · preview only · 2026-12-22

- Started from ad57db5. Python now distinguishes a missing name from a stored None. Conditions, short-circuit expressions, helper calls, returns, collections and loop exits accept Python values. Assignments to True, False and None are syntax errors. A spelling hint requires one unambiguous, already available name. The editor still limits a run to 160 steps.
- Help recognizes contractions and specific misspellings without treating unrelated words as programming questions. The TypeError example and its conversion exercise work in the editor. No progress, backup, catalogue, analytics, hosting configuration or visitor counter changes.
- Focused tests passed 771/771 across 13 files. A final Python rerun passed 74/74. Chromium passed all six new desktop and phone-size checks. A previous test expected a valid loop guard to fail parsing. It now checks the execution limit instead. The browser test targets the practice link when a second lesson link is present.
- All 39 committed fixtures and the wider set of 370 terminating examples including those fixtures matched CPython 3.12.14. Against ad57db5, 530 non-Python editor traces and 8,920 localized Help results including control questions matched. These are repeatable examples, not a claim of compatibility with all Python programs.
- Local lint, typecheck and the preview build passed. Prerender produced 475 pages with 471 sitemap entries. The 515 offline files total 8,366,703 bytes under the 8 MiB limit.
- This remains a bounded editor. Nested loops and unrestricted Python execution are outside its scope. Next, review the [branch checks](https://github.com/madhukambampati/annapurna-app/actions/workflows/techvisual-ci.yml?query=branch%3Atechvisual%2Ffresher-roadmaps) and preview with a learner on a physical phone. Production awaits owner approval.

### Programming Help production release · 2026-12-22

- With owner approval, rebuilt [ad57db5](https://github.com/madhukambampati/annapurna-app/commit/ad57db59f240cd2b21adc06e09db2bf27887abe2) from preview 91c38f56 for production. Cloudflare confirmed [07410509](https://07410509.techvisual.pages.dev) as active on [TechVisual](https://techvisual.pages.dev/help). The visitor database binding stayed unchanged. The previous deployment was e94854f3.
- The local rerun passed all 68 focused checks. [CI](https://github.com/madhukambampati/annapurna-app/actions/runs/51117140417) passed seven jobs, 4,837 unit and component tests and 3,475 browser tests. 169 browser tests were skipped. Catalogue regeneration produced no changes.
- Live checks passed for 471 public routes, four private routes, 517 assets, 27 redirects and the 404 page. Twelve routes needed retries. All twelve and ten controls passed a second check on the first attempt. The visitor endpoint passed read-only checks.
- All 26 live browser tests passed. The 436 Help responses and their exercise links matched at both 360 and 1440 px. Five course repairs and project checklists survived reload. Import, reload and export preserved 705 XP and all progress records from the 2c95d5d fixture at 375 and 1440 px.
- Next validation is an unaided learner walkthrough on physical phones. Mobile browser tests used emulation.

### Preserve the original lesson in Help recaps · 2026-12-22

- The ef50c7c preview built with 475 pages and 471 sitemap entries. All 109 course answers matched the four reply languages and their links at 360 and 1440 pixels. Those browser walks observed no overflow, external requests, cookies or console errors.
- A separate built-site regression check showed a variables lesson recap linked to Python first. Keep the source lesson as the destination for the explicit recap prompt. The unchanged regression test passed on rerun against five lessons on desktop and phone layouts. The broader local run hit a temporary disk limit and needs a repeat. The new commit requires its own hosted checks and CI.

### Course-aware programming Help and editor feedback · 2026-12-22 · preview candidate

- Java has 27 course answers, JavaScript 26, TypeScript 29 and Rust 27. Of these, 108 are new and the existing Java String answer is retained. JavaScript and TypeScript share 21 explanations where the language rules agree. English, Telugu, Hindi and Tenglish replies each link to an existing exercise. A question naming a language overrides the course selection for one answer. Existing Python defaults and the separate technical subjects remain available.
- Course shortcuts set the optional Help course without adding a query parameter. No saved IDs, backup records, APIs, dependencies or course activities changed. The editor shows English corrections for case, spelling, punctuation and common input limitations. It never silently repairs or runs a guess.
- The first focused run exposed mismatches for question prefixes, a Hindi comparison and two language checks. Fixed the subject handling and answer text and allowed programming operators in Roman Telugu. All 495 focused checks passed on rerun. The separate 654 programming checks also passed, including 45 editor tests shared with the focused run. The two totals overlap.
- A cold development server and an editor test that used the label text instead of the textbox’s accessible name caused initial browser failures. All eight desktop development checks passed on rerun. Lint and type checking passed. The pre-existing b28e9bf production build remains separate from this preview candidate.
- Next checks are the release build, phone and desktop tests on built files, the full [branch CI run](https://github.com/madhukambampati/annapurna-app/actions/workflows/techvisual-ci.yml?query=branch%3Atechvisual%2Ffresher-roadmaps) and a Cloudflare preview with the existing backup and Python regression cases. Verify the hosted answers and exercise destinations. Production needs separate approval.

### Help follow-ups and Python editor feedback · 2026-12-22 · preview only

- Reproduced six Help misses, the exercise-specific error answer and both misleading editor messages on the beeb637 preview. The four reply languages now cover removing a list item, comparing a list and dictionary, SyntaxError and NameError. A program that will not run gets general checks. Help understands common spellings such as “dictonary”, “pyhton list” and “naa code pani cheyatledu”.
- In the Python editor, compare an unknown name against currently defined names before recommending quotes. Suggest print for common misspellings in the call position only. Flat lists support remove by value and printing, so the shopping list examples run locally. No new routes, progress changes, cloud requests or dependencies.
- Two early test failures caught a missing Hindi phrasing and a Tenglish formatting issue. All 428 focused tests passed after fixes. During editing, four mobile checks compared a revised response with an older test snapshot. The final preview build passed all 62 focused Playwright checks on desktop and 375 px Chromium. Lint, types and build passed with 475 pages and 471 sitemap entries. Verified six outputs and four errors separately with Python 3.12.14.
- The preceding [beeb637 CI run](https://github.com/madhukambampati/annapurna-app/actions/runs/51090121444) passed all seven jobs, 4,541 unit and component tests and 3,457 browser checks, with 169 skipped. The prior preview passed 32 hosted checks and 1,021 HTTP checks.
- Next verification for this change is the push-triggered [CI run](https://github.com/madhukambampati/annapurna-app/actions/workflows/techvisual-ci.yml?query=branch%3Atechvisual%2Ffresher-roadmaps) and preview smoke test. Production requires separate approval. Local Help cannot inspect arbitrary programs and the editor supports a limited Python subset.

### Part B · Roadmap order and study sessions · 2026-12-22 · preview only

- Checked all 30 paths against the 2c95d5d journey. All 110 milestone IDs, checklist keys, 739 activity placements including repeats, and each path's guided time match. All 703 declared lesson and lab prerequisite occurrences come before their use. Additional tests cover practical dependencies such as networks before containers, test design before the test pyramid, and access checks before the orders lab.
- Changed order on 18 paths. Seven more use the new topic groups without reordering activities. Only QA Automation, AI Engineer, Platform, Data Engineer and Database Engineer move activities between steps. A partly finished step can show a different fraction. The stored work, manually checked steps and scoring rules are unchanged.
- 36 steps with more than eight items now show 147 groups of two to five activities. Up next follows saved work. Later suggests a second pass and still counts. A heading-level issue found in the expanded view was corrected and the ten new desktop and phone checks passed.
- Local checks passed for 204 focused tests, lint, types and the preview build (475 pages, 471 sitemap entries). Focused Playwright run on the built site, 196 passed. A separate Chromium walk at 375 and 1440 px checked every path, expanded every long step and compared each group with the expected links. No page overflow, console errors, cookies or external requests in those walks.
- Generated a synthetic backup with the original 2c95d5d model. Import, reload and re-export in both layouts retained all progress records and 705 XP. The saved QA Automation follow and AI Engineer study choices remain separate. No change to the backup format. Real phones and unaided learner comprehension remain untested.
- Part A [preview](https://a98943a1.techvisual.pages.dev/help) at f31cf6f passed 28 hosted browser checks and 1,021 route and asset checks. [GitHub CI](https://github.com/madhukambampati/annapurna-app/actions/runs/51085459461) passed all seven jobs with 4,490 unit and component tests and 3,447 browser checks passed, 169 browser checks skipped.
- Next verification after this commit is the [branch CI run](https://github.com/madhukambampati/annapurna-app/actions/workflows/techvisual-ci.yml?query=branch%3Atechvisual%2Ffresher-roadmaps) and hosted preview checks. Production requires separate approval.

### Part A · Beginner Help and editor · 2026-12-22 · preview only

Reproduced all six reported misses and the incorrect equals-sign hint on the 2c95d5d preview. Help now distinguishes questions about errors, a program that will not run, adding an item, comparing collections and defining a class. A named course takes precedence over Python defaults. The Java string note opens the Java equality workshop. An uncertain match gives a single relevant link or a labelled starting point. Telugu and Tenglish wording was revisited across all 16 earlier Python notes.

- 363 focused unit checks passed. One early failure on a Telugu suffix led to a correction and a repeat of the affected tests. Lint, type checking and the preview build passed (475 pages, 471 sitemap entries).
- 50 Playwright checks passed on desktop and a 375px phone viewport. Coverage includes the six questions in four languages, missing matches, linked lists, existing Help answers, keyboard accessibility checks and capitalization hints. The editor still uses sample values for input.
- Full CI is triggered by this push. No route, activity or storage changes. Next, audit the 30 career paths against the 2c95d5d activity lists and group long steps in the existing topic controls.

### Python Help and first-run checks · 2026-12-22 · preview only

Help now has 16 Python answers in English, Telugu, Hindi and Tenglish, with links to existing exercises. A general search hit cannot stand in for a full subject match. The five course outlines distinguish required activities from optional projects. Wrong predictions show where the selected output would come from, the code on screen and a hint. The editor distinguishes an unknown name from an unfinished print call.

AI Engineer, Frontend, DevOps and Cybersecurity now open with one question each. The same 134 activity placements remain across their 15 milestones. The prompt lab follows structured output. Permission and web safety labs follow their concepts. No change to stored keys, backup format or lesson IDs.

- 831 focused tests passed across 30 files. The 24 new browser cases passed on desktop and a 375px phone layout. The existing focused run passed 52 of 54. Both failures exposed the same missing hint in later workshops. After restoring it, all 34 release-build cases passed, including both failures, the corresponding cases in the other four languages and all 24 new checks. No assertion was removed.
- Browser checks covered the three greeting inputs, all five Python foundations, legacy progress, portfolio, five optional projects, the assessment and first tasks on four paths. These were Chromium runs with simulated viewports.
- Lint, type checking and the preview build passed. The build produced 475 pages and 471 sitemap entries. Regenerating the catalogue left its six documents unchanged.
- The full GitHub Actions run is attached to the branch push. The next learning check is to observe a new learner finding a Help answer and reaching its exercise unaided. The long later milestones still need pacing feedback. Keep production unchanged pending owner approval.

### First-time coding and roadmap clarity · 2026-12-22 · preview candidate

All five language outlines and lesson headings now put the step number and concept before the task. A learner can edit and run a greeting in the opening activity. Python adds branching with elif and reading a NameError, with list append/copy, tuple unpacking and set membership in the beginner goal. Home starts at the first Python activity in either UI language. Help now answers specific programming questions before generic language introductions.

All 30 paths link to optional language practice with a return link. Long steps start with one short topic. ML training now comes before deployment, web and mobile UI study follows variables and functions, and security moves pipeline study after access basics. Snapshot comparison with 9046a1c found identical ordered milestone IDs and identical sets of activities for each path. Existing checklist keys are retained with six additional Python keys.

Local checks passed for lint, type checking and a focused 416-test rerun including all paths after correcting the mobile order. Fifty Python sample runs matched the teaching examples. Vite and prerender produced 475 pages including 471 sitemap entries after separating the first-line example from the route entry. Playwright passed the four desktop/mobile home and topic navigation checks and seven mobile programming entry, beginner goal and return checks after correcting the selectors. Next gates are the full CI suite and Cloudflare preview verification. Hold production for owner review.

### Rust and combined programming release candidate · 2026-12-22

Rust now has 66 activities. Six introductory workshops precede the original five modules. Five further Beginner workshops, three Intermediate, seven Advanced and six Professional workshops follow the original activities in their respective levels. The five optional projects use the original Cargo setup and accept the two starter rows before the learner tries the project commands. Each has five downloadable integration checks. Tuples, moves and error propagation already have worked examples in the existing course.

Rust 1.85.1 matched the expected results in 400 original and 108 new sample runs. All 27 new reference links and anchors resolved. The five solutions passed 25 Cargo checks. Each of 25 deliberately introduced mistakes failed its corresponding check. All 37 walkthrough commands matched expectations. The WebAssembly exercise also passed nine separate host checks. This site presents bounded traces. Native FFI tests used the C library on Linux. The future in the async exercise is ready on its first poll.

The combined review caught two invalid comment repairs with spaces inside the delimiters. Both are now rejected. All ten tests in the two new course regression files passed on a fresh run. The TypeScript delivery project example now exercises a genuinely missing fee as well as a zero fee. The TypeScript offline check opened all 63 activities and restored the earlier completion data. Its 58 desktop and mobile axe scans found no automated violations. The original foundations, course text, project bodies, route names, components and local v2 schema are unchanged. All existing checklist keys remain valid.

Next release checks include the combined build, complete CI suite, offline availability, preview route checks and production verification. The owner authorized production once TypeScript and Rust are ready. Keep the production counter binding and project configuration unchanged. The existing engineering curriculum limitations below still apply.

### TypeScript course expansion · 2026-12-22

The course now has 63 activities. Six introductory workshops precede the original five modules. Seven additional Beginner workshops, six Intermediate, three Advanced and three Professional workshops extend their level groups. Four optional projects follow the intake project. Each includes a starter and five offline checks. The existing interface, data shape and original teaching text stay in place. A learner who finished the earlier syllabus retains completion after import, with the new activities still available to try.

Before the additions, 495 focused programming and documentation checks passed. Afterward, 524 passed, as did type checking, the preview build and six desktop and mobile Playwright tests. TypeScript 5.9.3 and Node 24.22.3 matched the expected outcomes of 392 cases, including the 100 new cases. All 25 new reference links and fragments resolved. The four project solutions passed 20 checks and the same checks rejected 20 deliberate mistakes. Local Chromium opened all 63 activities, tested each of the 25 repairs and checked 338 layouts across eight widths. The browser uses authored traces. Multi-file examples mark the files to save separately for local compilation.

The next course in the release is Rust. Release verification follows both courses.

### JavaScript course expansion · 2026-12-22 · preview only

The course adds 24 workshops and five optional projects to the original 37 activities. Six Beginner workshops precede the five original modules. Additional units follow the existing workshops in each level group. The dispatch project still precedes all five optional projects. Each project uses its own folder with dispatch.mjs and checks.mjs. Track keys retain the local v2 backup format. The new topic and project records reuse the established schemas and rendering components.

The original programming suite passed 456 checks. The updated programming and documentation run passed 495. Type checking, lint, the noindex preview build and all 24 new source links passed. All 310 example runs agreed with the traces, including 96 new runs in Node 24 and Chromium. Five solutions passed 25 extra project checks, 36 command examples and ten built-in checks. Each of 25 deliberately introduced defects failed its intended extra check. Local Chromium visited all 66 activities and completed the 24 new repairs. All 330 layout checks across eight widths passed. The prerequisite navigation test now checks both the opening and the original cart module.

The site simulates supplied snippets. The independent code checks used real browser and Node environments. The timing examples use a virtual clock. The memory exercise models reachability. The default workshop date in the existing shared UI is fixed. This batch was checked internally on 22 December 2026. No independent review is claimed.

Finish preview verification and deliver the JavaScript report. The remaining courses are TypeScript and Rust in that order. The owner deferred production until JavaScript, TypeScript and Rust are all finished.

### Java course expansion · 2026-12-22 · preview only

The Java track uses the existing workshop, project and assessment shapes. Six first steps come before the five original modules. Five Beginner, two Intermediate, eleven Advanced and three Professional workshops follow the original examples at their respective levels. Four optional practice projects follow the invoice project. Within 71 activities, all 40 original activities keep their order and identifiers. Legacy completion, in-progress steps and backups use the existing local v2 format. Java projects use separate folders so each can run as Main.java with its own ProjectChecks.java.

The pre-change programming suite passed 425 checks. The updated focused suite passed 490. Lint, type checking, the static preview build, all 27 new documentation links and the three Java desktop browser flows passed. OpenJDK 21.0.13 matched all 314 working and deliberately faulty examples, including the 108 new cases. All four local project solutions passed their 20 checks. Each deliberate defect was detected. The browser uses supplied text input and simulated traces. The deadlock exercise compares lock plans without blocking a thread. Garbage collection and performance examples demonstrate reachability and work counts without claiming measured timings.

Before moving to another language, finish the browser and Cloudflare preview checks and deliver the Java report. Production stays on hold.

### Python course expansion · 2026-12-22 · preview only

The owner approved limited compatibility changes to insert introductory workshops and support multiple practice projects. The first four Python workshops now lead into the original stock module. The course adds 22 workshops and five optional projects. The five foundation files across languages, original Python lessons, refund project, old unit URLs and CSS are unchanged. The course still uses local v2 progress. An earlier course completion remains recognisable without marking any new exercise done.

The first four workshops passed all 16 CPython checks before the other additions. In the integrated course 302 working and deliberately faulty examples matched CPython 3.12.14, including 88 new runs. Five completed reference solutions passed 25 tests. Each deliberately weakened version failed. All 22 new documentation links and fragments resolved. Six new desktop and mobile Chromium flows passed for the opening sequence, legacy progress and project independence. No site-wide coding interpreter expansion was made. The keyboard example uses supplied input in the browser. The API example and weather project make no external calls, and the folder organiser only handles names.

Next task after the programming regression run is owner review of Python. Hold the other languages until the Python report is delivered. Production remains on hold.

### Engineering curriculum · 2026-12-22 · preview only

The live catalogue was verified before edits. Thirty career paths and legacy completion requirements remain intact. Thirty-two lesson files received corrections. An additional engineering studio connects ten specializations, 50 experiments, 12 investigations and ten portfolio projects. See IMPLEMENTATION_PROGRESS.md, CURRICULUM_AUDIT.md, CURRICULUM_COVERAGE.json, CONTENT_VALIDATION.md and TEST_RESULTS.md for status and evidence. The original preview passed 4,157 local tests and 1,014 Cloudflare checks. The follow-up adds 50 guided examples, 124 optional decisions and 24 starter cases. Eight focused browser tests passed. The [updated preview](https://aba2e2c2.techvisual.pages.dev/engineering) at 573feed passed 1,019 HTTP checks and 664 route and viewport checks. GitHub Actions passed all seven jobs with 4,159 unit passes and 3,359 browser passes. The 169 skipped browser tests are excluded. Open limits include the variable assessment load time, six scroll-sensitive accessibility warnings and 124 partial concept ratings. The next validation task is to observe first-time learners completing and explaining an independent repair. Production needs owner approval. A separate Python syllabus review found a fixed five-module sequence and single project slot. The requested first lessons and extra projects would require permission to extend that shared structure. No programming files changed.

[Production](https://techvisual.pages.dev/) launched on 2026-12-16 at 05:56 UTC.

## Visitor counter · 2026-12-20 · production

The owner requested a production-only footer counter. [Setup and counting rules](VISITORS.md) cover the separate D1 database, privacy boundary and deployment checks. Existing learning routes, offline resources and progress backups remain independent of the counter.

- 15 client and SQL tests passed locally, including cleanup of a backlog larger than the 256-row batch. The Wrangler-compiled Function passed local D1 checks for concurrent duplicate visits, a second browser, five-minute expiry, return visits, rolling 30-day expiry, cleanup and cross-site rejection.
- Fixed unused mock parameters found by lint. GitHub's Node 22 runner could not bundle the SQLite test import. The harness now uses Node's native loader. The actual Function and client are unchanged.
- Chromium and axe checks of the card passed in both colour themes and both footer languages at 320, 375 and 1,320 CSS pixels using isolated test data.
- [GitHub CI](https://github.com/madhukambampati/annapurna-app/actions/runs/50575575466) passed all seven jobs at [cfcf4f1](https://github.com/madhukambampati/annapurna-app/commit/cfcf4f14311c76559f1beb6387d2808851b11bc8). 3,897 unit tests and 3,209 browser tests passed, 169 browser tests skipped and none failed or needed retries. The local production build passed checks across 1,012 files and 388 public routes. 33 focused local desktop/mobile checks passed with one mobile skip.
- Local Chromium with the compiled Pages Function and isolated D1 showed one row across reload and a second tab. A separate profile counted independently. The UI reflected the five-minute timeout on the next poll at 329 seconds. New input restored the live count without increasing the monthly total. After an initial read-only test timed out, the harness waited for the rendered disclosure before scrolling. The full rerun passed. Local HTTP checks found no cookies or referrer in Chromium, WebKit and Firefox. Firefox used a disposable loopback test profile with the content sandbox disabled.
- The owner updated D1 permissions, resolving the initial HTTP 401. Created the dedicated `techvisual-visitors` database, applied the migration and verified the production-only `VISITOR_DB` binding. The preview configuration and GitHub main branch were unchanged.
- The build ran locally with production settings. Wrangler uploaded the tested files and compiled Pages Function from `techvisual/fresher-roadmaps` at cfcf4f1. Cloudflare confirmed [deployment 80b0017e](https://80b0017e.techvisual.pages.dev) on [production](https://techvisual.pages.dev/) at 04:05 UTC. No separate Git-triggered Cloudflare build ran. All 895 HTTP checks passed without retries, including 388 public pages, four utility pages, 475 assets, 27 redirects and an expected 404. Six deployment-host checks passed.
- Desktop and mobile Chromium verified the real footer in both themes, reload, keyboard navigation to the privacy disclosure and API responses without caching, tracking cookies or external requests. WebDriver sessions remained read-only. The steady desktop poll took 30.4 seconds.
- A separate 390 px production run matched all 11 displayed readings to API responses. The ten intervals averaged 29.992 seconds. Polling stopped after scrolling away from the footer.
- A single production QA client loaded the homepage and submitted its visit three times. D1 held one record. Reads left its timestamp unchanged. At 296 seconds the API reported one monthly visitor and one live visitor. At 302 seconds it still reported one monthly visitor and zero live visitors. A return visit reactivated the same row. Only that temporary QA row was removed, then the public totals matched D1. The exact rolling 30-day cutoff was tested with controlled local clocks. Production totals start with this release.
- Cross-origin API reads were rejected and the deployment hostname could not access the production counter. The default Python urllib client received HTTP 403 on both the site and the counter. Browser checks and the identified release QA client passed. Recheck the Free plan quotas as traffic grows.

## First-visit QA report · 2026-12-17 · production

Released [d10a296](https://github.com/madhukambampati/annapurna-app/commit/d10a296ee808b88f326c8c94f6488791f468785d) from `techvisual/fresher-roadmaps` on the existing [Cloudflare Pages project](https://techvisual.pages.dev/) at 18:07 UTC. Cloudflare confirmed [deployment 557ead93](https://557ead93.techvisual.pages.dev) and bundle `index-CAHM4_x3.js`. The GitHub main branch and project settings were unchanged.

Implemented C1–C5, B1–B8 and P1–P5 from the fresher test. Kept following opt-in, existing lesson and lab identifiers, local scores, workshop checkpoints, direct links and the full terminal. The 30 paths, 137 lessons, 46 labs and 36 assessments remain in place. The lesson glossary and wrong-choice explanations are specific to the requirements lesson. Other quizzes can show the learner's choice and the expected answer with their explanation.

- Pre-release CI exposed a Chromium freeze on Variables with a narrow viewport. Removed the nested SVG icon shadow and retained the active halo, keyboard panning and larger labels. The narrow keyboard regression passed six repeated local runs. Six targeted checks passed on each of WebKit and Firefox. The default Firefox process could not write a namespace map in this environment. The rerun used a disposable local profile with its content sandbox disabled for localhost testing only.
- [Final CI](https://github.com/madhukambampati/annapurna-app/actions/runs/50117457573) passed all seven jobs, including 3,880 unit tests across 404 files, 3,208 browser tests on the first attempt and one on retry. 169 were skipped. The AI Engineer interview title check saw the section heading while loading on the first attempt.
- Verified all 1,011 build files by hash. Rendered 388 public routes at 375 and 1,366 px. All 137 lesson diagrams at both widths showed at least 12 px text and no detected text overlaps in their initial views. All ten guided command links and five command labs opened at both widths. All 142 programming workshops and backup restoration passed at both widths. Automated checks covered 40 lab states and 54 programming and learning dashboard views.
- All 895 canonical HTTP checks passed without retries. These covered 388 public pages, four utility pages, 475 assets, 27 redirects and the expected HTTP 404. Six more checks passed on the deployment hostname. The fresher flow passed on production at 360, 600 and 1,366 px, including multilingual Help, roadmap state, a 4/5 quiz, first Linux visit, safe command feedback and the backup incident.
- Upgrading the previous live version retained 60 XP, a Python checkpoint, Git history, a Docker task, a Terraform plan and project progress. The offline cache updated to 473 files. All five editors and the saved Python activity worked offline. No unexpected requests or cookies were observed during the upgrade.
- The AI Engineer interview route and narrow keyboard stepper each passed three times at each of two screen sizes on production, 12 checks without retries. A separate desktop and mobile smoke test exercised search, a Kubernetes lesson, Git, incident resolution, backup, deletion, restore and reload. It observed 599 same-origin GET requests, no external requests, no cookies and no exposure of test markers.
- Next task is to observe a first-time learner finding a career, completing a workshop and explaining an incorrect option independently. Physical devices, assistive technology and voice playback still need separate testing.

## First-time programming learners · 2026-12-17 · production

- With owner approval, pushed [866f908](https://github.com/madhukambampati/annapurna-app/commit/866f908113d07d684c5f3633746d6df1406b67d2) to `techvisual/fresher-roadmaps`. Published the tested production build to [TechVisual](https://techvisual.pages.dev/programming) at 15:53 UTC. Cloudflare confirmed [deployment f73d5d58](https://f73d5d58.techvisual.pages.dev) with entry `index-Dagwm6oa.js`. GitHub main, project settings and analytics were unchanged.
- Applied the learner report to Python, JavaScript, TypeScript, Java and Rust in `6e2b408`. Retained course routes, existing checklist keys, the four required coding tasks, grades, projects and full completion requirements. Browser exercises require no new runtime service, progress migration or package installation.
- All 25 foundation modules explain the notation before the first prediction and give choice-specific feedback. All 142 workshops now have worked examples with an optional one-step view. Guided predictions lock on success. The outline distinguishes the first goal from full course credit. Technical terms remain searchable.
- The first module leads straight to both editing and independent practice. Seventeen foundation listings can open directly in the bounded interpreter. Other modules link to a supported example. The editor now handles small flat collections, loops and numeric helper functions. Python includes dictionaries. Each language has three extra practice problems with four input cases each. These are optional and unscored.
- The guided repair checker accepts 173 additional forms across 77 workshops plus limited formatting variations. It identifies unsupported submissions, never executes them and labels the canonical trace. Each assessment draws two foundation questions, four workshop questions and two applications in different settings. All five portfolio projects include setup, preparation and downloadable tests. Completing the project checklist remains self-reported.
- Checked examples using Python 3.12, Node.js 24, TypeScript 5.9, JDK 21 and Rust 1.85. Tested the extra project checks against unfinished and completed implementations. The Rust reference solution passed all six integration tests with Cargo offline. Compiler tools used during authoring are excluded from the site.
- Lint, TypeScript and the static build passed. Built 392 pages with 388 sitemap entries and a 475-file offline download (6.6 MiB). The site-wide Vitest run passed 3,827 tests across 403 files. The final focused programming run passed 399 tests across 12 files, covering new checks for array aliases and Rust operators. These runs overlap.
- All 64 programming end-to-end tests passed in Chromium at desktop and emulated phone sizes, including accessibility checks, individual prediction feedback, writing from scratch, corrections, reload, portfolio downloads and assessment history. Separately exercised each workshop at 1,366 and 375 pixels. All 284 runs completed predictions, two inputs, faulty output and repair with persisted progress and no horizontal overflow. The full set of unrelated Playwright suites was outside this programming retest.
- Applied the generated content security policy to a Java workshop, editor and download. All five editors ran offline. The completed workshop reopened offline and remained recorded after removing the offline cache. No external requests, cookies or policy violations were observed during these checks.
- All 15 new learner scenarios passed on WebKit with a 390 px viewport and all 15 passed on desktop Firefox. WebKit used the local WPE wrapper. The first Firefox attempt timed out before opening a page because the container prevented writing the child namespace mapping. The rerun used a disposable profile with the Firefox content sandbox disabled for that localhost test process only. No deployed setting or personal browser profile changed.
- [GitHub CI](https://github.com/madhukambampati/annapurna-app/actions/runs/50089388727) passed all seven jobs, including 3,829 unit tests across 403 files. The four Playwright groups reported 3,206 first-pass successes, one pass on retry, 169 skips and zero final failures. The desktop guided lesson resume check timed out on its first attempt. Replayed it five times at each of two widths without retries against the production build. All ten passed.
- Verified all 1,013 output files by hash before upload. Rendered all 388 public pages at 375 and 1,366 px. Automated accessibility checks covered 54 programming and dashboard views and 40 lab states. At both widths, a synthetic learner completed all five courses in the previous release. Direct upgrade preserved five completions and 500 XP. Backups from the previous version also restored all checklists and scores after deletion and reload.
- All 897 live HTTP checks passed on the canonical site, including 388 public pages, four utility pages, 477 files, 27 redirects and an expected 404. Five initial spot checks and eight full-scan checks required retries. All 13 passed on a separate first-attempt recheck. The deployment-specific hostname served six tested URLs with the expected noindex header.
- All 142 live workshops passed at both 1,366 px and 375 px, including input comparisons, faults, repairs and saved checkpoints. Desktop and phone-sized checks covered search, a lesson, Git, diagnosis, debrief, backup, deletion and restore. Those checks observed 613 same-origin GET requests, no leaked synthetic data, cookies or external requests.
- A test profile prepared on the previous live release retained 60 XP, its Python checkpoint, Git history, a Docker task, Terraform plan and project step. All 475 cached files updated. After disconnecting, Python resumed at Practise and all five programming editors ran.
- The live programming regression suite passed 64 of 64 tests across desktop Chromium and phone emulation. This included editing a first example, writing from scratch, checking multiple inputs, accepting alternative repairs, locking predictions on reload, presentation of the beginner milestone, local project test downloads, project progress and saved assessment scores.
- Next implementation task is to observe first-time learners writing a fresh solution without hints, then address the specific mistakes in their explanations and code. Automated test results cannot establish independent mastery. Physical phone, Safari, assistive technology and device voice trials remain outstanding.

## Programming courses · 2026-12-17 · production

- Pushed [e371fb8](https://github.com/madhukambampati/annapurna-app/commit/e371fb8dd6b923593e0785d3b7be3df0870f4c03) on `techvisual/fresher-roadmaps`. With owner approval, published the tested build to [production](https://techvisual.pages.dev/programming) at 13:31 UTC. Cloudflare confirmed [deployment 28028a24](https://28028a24.techvisual.pages.dev) with entry `index-DJJRS65f.js`. GitHub main and hosting settings were unchanged.
- Kept the original 25 foundation modules, saved checkpoint IDs, 30 paths, 137 catalogue lessons and 46 labs. Added 142 separate topic workshops across four levels. Python and JavaScript have 29 each, Java 32, TypeScript and Rust 26 each. See [the generated curriculum](CURRICULUM.md#programming-courses) for titles, concepts and sources.
- Added course outline search and deep links, captions and opt-in voice playback, two-case comparisons, typed repairs, interview practice and four small coding tasks per course. The practice interpreter operates on limited local statements. It enforces output, execution and input bounds and checks that the loop task actually iterates. Guided repairs check one taught fragment. Drafts are transient.
- Added five portfolio starters for refunds, dispatch orders, warehouse intake, invoice reconciliation and dispatch manifests. Learners run these locally and self-report the project checks. Five eight-question course assessments draw two questions per level. My Learning, backup validation, the home page and course catalogues use the existing progress store.
- Checked 580 authored example variants across Python 3.12, Java 21, Node 24 with a DOM test environment for browser examples, TypeScript 5.9 and Rust 1.85. Checked linked references and the project starters. This is internal testing. External review and trials with new learners are pending.
- Ran lint, type checking, all 3,729 unit tests in 399 files and the local build. The build produced 392 pages, 388 sitemap entries and an opt-in offline bundle of 475 files (6.4 MiB). Browser checks covered 142 workshop flows at 1,366 px and again at 375 px, including both inputs, faulty output, a successful repair, overflow and persisted checkpoints. Tested the generated CSP with a Java repair, editor and download. All five editors opened and ran offline. Removing the download kept the workshop record. No third-party requests or cookies observed in these checks.
- The targeted Chromium regression run passed 132 tests, with 14 configured mobile skips and no failures. It covered both programming suites, existing assessments, home language, search, recovery, the dashboard, projects, offline navigation, request budgets and security headers. Follow-up changes made the Java constructor keyword searchable and updated the approximate offline download size. Lint on changed files, type checking and 321 targeted tests passed.
- Rebuilt after the final search and offline copy edits. The full 3,729-test run, 284 workshop runs and offline/CSP checks passed again. All 44 programming scenarios passed across Playwright Chromium desktop, Chromium phone emulation, Firefox and WebKit phone emulation (11 each). WebKit used the workspace WPE wrapper after the default launch missed shared libraries. The container blocked Firefox child namespaces, so a disposable headless profile used MOZ_DISABLE_CONTENT_SANDBOX for the localhost test process only. No deployment setting or browser profile was changed. These checks do not establish native Safari, Edge or physical device compatibility. The full site-wide Playwright matrix was not run.
- All seven [GitHub CI jobs](https://github.com/madhukambampati/annapurna-app/actions/runs/50060760487) passed. The run included 3,729 unit tests and 3,177 passing browser tests with 169 skipped. There were no failures or flaky tests.
- Before upload, checked all 1,013 files against the tested build. Rendered all 388 public routes at 375 and 1,366 px. Tested 54 programming and dashboard views and 40 lab states with automated accessibility checks. At both widths, a test learner finished the five courses, exported progress, cleared the test profile's learning data, imported the backup and retained all course checklists and scores after reload.
- All 897 live HTTP checks passed on the canonical site with no retries. Checked 388 public routes, four utility pages, 477 files, 27 redirects and the expected 404. Verified security headers, canonical links and indexing. The unique deployment hostname returned 403 to the default Python client and 200 on six routes with the release checker's user agent. Chromium opened Java method overloading on both hostnames, with `noindex` on the deployment hostname and `index,follow` on the public site.
- On production, all 142 workshops passed at both widths, including predictions, traces for two inputs, faulty output, repairs and saved progress. Desktop and mobile Chromium checks covered search, a lesson, Git, troubleshooting, backup and restore. Those checks saw 615 same-origin GET requests, no cookies and no leaked test inputs.
- All 34 live programming tests passed across Chromium desktop and mobile emulation. These covered the original modules, progress after reload, concept search, typed repairs, four coding tasks per language, starter downloads, project checklists, assessments and dashboard scores.
- A pre-release learner profile retained 60 XP, Git history, Docker state, a saved Terraform plan, a project step and the first two stages of the Python module. The offline cache updated from 467 to 475 files. All five editors ran offline, and Python resumed at Practise after disconnecting.
- Known limits are listed in [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md#programming-course-scope). Full compilers and arbitrary packages are outside the browser editor. Next implementation task is to use independent beginner feedback to improve the examples and practice limits.

## Round 13 · Terminal recovery and teaching feedback · 2026-12-17

- Reproduced the lost inference baseline and practice Tab behaviour on the previous production release. All 15 terminal labs now use bounded local snapshots. The last compatible serial measurement survives reload. Existing Terraform plans remain readable. Reset, import and deletion include the new workspaces.
- Completed keyboard command names in the five Guided and Challenge labs without showing exercise values. Added line navigation and repeatable empty submission feedback. Tightened argument validation, command help and Docker foreground guidance. Header search has local suggestions and keyboard control. Python variable Help tolerates typos in both words.
- Cloudflare confirmed [production](https://techvisual.pages.dev/) at 02:45 UTC on 17 December. [Release b8ed6ca](https://github.com/madhukambampati/annapurna-app/commit/b8ed6ca4aaf26b7e3a64cbd8cd804eec61a13a30) replaced af4cecc. The public site and [deployment e2952ee5](https://e2952ee5.techvisual.pages.dev/) served `index-B3JRWucI.js`. GitHub main, Cloudflare settings, analytics and subscription were unchanged.
- All seven [CI jobs](https://github.com/madhukambampati/annapurna-app/actions/runs/49959238697) passed. Verified the conclusion and SHA directly through GitHub after the local polling process returned a nonzero exit code. Lint, types, published references, 3,498 unit tests in 397 files and 3,155 Playwright tests passed. There were 169 skipped browser tests, zero failures and zero flaky tests. Locally, 33 focused workspace and dashboard checks and 70 desktop and mobile Playwright tests passed.
- The build from a Git archive contained 1,005 files. The catalogue retains 30 paths, 137 lessons, 46 labs and 36 assessments. All 388 public pages rendered at 375 and 1,366 px with no horizontal overflow. Ten links opened guided command practice. Chromium, Firefox and WebKit passed all five command challenges before deployment. Firefox used the isolated runner workaround documented below.
- All 889 live HTTP checks passed without retries, covering 388 public pages, four utility pages, 469 assets, 27 redirects and the expected 404. Light and dark keyboard and automated accessibility checks passed in 40 combinations of lab, mode and viewport. Checked the search list, keyboard navigation and typo recovery. Adjusted two test harness assumptions about hash changes and selected options on the search page.
- Live Chromium reloaded 15 transcripts and confirmed the inference comparison after a single serial benchmark. All 15 starters waited for Run or Enter. Both practice modes completed commands without granting credit. The five challenges passed on desktop and mobile layouts. Checked syntax errors, Undo, paste rejection and header keyboard flow. Browser tests observed only same-origin GET requests, no cookies and no script errors.
- An existing profile retained 60 XP, a Git commit, Docker container, Terraform plan and project step. The offline cache refreshed from 464 to 467 files. Fresh installation, disconnected command practice, saved work, reload and cache removal passed. A separate profile restored 105 XP from backup after deletion without restoring terminal transcripts.
- Next task is physical keyboard, screen reader and device narration testing. Earlier unsaved work cannot be reconstructed. Guided and Challenge modes keep completed activities only. Local workspaces do not synchronise across devices.

## Round 12 · Full lab fixes · 2026-12-17

- Reproduced the reload and task evidence defects on 1ead6ce. Added bounded local recovery for Linux, SQL, Docker and Kubernetes and repaired Git recovery after simulated resets. Preserve earned credit across ordinary resets and Undo. Confirmed start-over clears the lab. Backups include credit and exclude terminal workspaces.
- Full lab starters now insert commands for review. Added keyboard completion, command help, corrections, validation, safer paste, recent Undo, wrapping tables and larger mobile targets. Require plan, file and image evidence. Clarified SQL counts and fixed the singular programming example.
- My Learning now has an immediate, private opening state and a smaller import tree. Improved search, header labels and Python variable help. No new packages, remote storage, login or service.
- Cloudflare confirmed [production](https://techvisual.pages.dev/) at 00:46 UTC on 17 December. [Release af4cecc](https://github.com/madhukambampati/annapurna-app/commit/af4cecc57cdbddcf3309fb3840bdcf7124f4ad8d) replaced 1ead6ce. The production hostname and [deployment 9d36805b](https://9d36805b.techvisual.pages.dev/) served `index-CixK2cvI.js` in Chromium. A default Python client received Cloudflare 1010 on the deployment-specific hostname. The public hostname passed all 886 release checks on the first request, covering 388 public pages, four utilities, 466 assets, 27 redirects and the expected 404. No change to Cloudflare settings, analytics or GitHub main.
- All seven [CI jobs](https://github.com/madhukambampati/annapurna-app/actions/runs/49941507991) passed. Final lint, type check, lesson links and 3,406 tests across 396 files passed after the early local test run overlapped parser edits. Playwright passed 3,135 with 169 mobile skips (150 SEO, 12 headers, seven other cases), zero failures and zero flaky results. All 48 selected local desktop and mobile tests passed.
- Built the production site from a clean Git export and verified 1,002 file hashes before release. The 30 paths, 137 lessons, 46 labs and 36 assessments remain available. All 388 public routes rendered at 375 and 1,366 px with no horizontal overflow. Ten guided links worked at each width. All five challenges passed in Chromium, WebKit and Firefox before deployment. Firefox used the isolated runner workaround below. A cold local My Learning visit used 22 JavaScript requests instead of 30, with 727,169 uncompressed bytes instead of 1,143,070.
- Live Chromium checks covered four restored labs, Git reset and Undo, SQL plans and LIMIT, Docker image comparison, Linux file evidence, keyboard editing, command help, search and the Python definition. All 15 terminal starters waited for Enter or Run. Corrected the QA script to stage and commit a Git change before expecting branch task credit. All five challenges passed at both widths. Keyboard and automated accessibility checks passed for 40 combinations of command mode, lab and viewport. These runs observed only same-origin GET requests, no cookies and no script errors.
- A test profile from 1ead6ce kept its Git commit and history, Docker task credit, project step and 45 XP across deployment. The 462-file offline cache upgraded to 464 files. Fresh offline installation, disconnected Docker practice, lesson reload, project progress and removal passed. A separate test restored 90 XP after deletion and verified that private command histories were absent from exports.
- Limits and next task. The four newly saved labs cannot reconstruct work discarded by older versions. Earlier credit remains visible. Full lab state stays in this browser and simultaneous edits in separate tabs can overwrite each other. Guided and Challenge attempts retain completions only. Test physical mobile keyboards, browser-reserved shortcuts and screen readers next.

## Production release · Manual command practice · 2026-12-16

- At 23:13 UTC Cloudflare confirmed [production](https://techvisual.pages.dev/) at [1ead6ce](https://github.com/madhukambampati/annapurna-app/commit/1ead6ce54432f7e1cfa76a4da3fda084c7ac184b), replacing 139dc4a. [Deployment 2ce30f87](https://2ce30f87.techvisual.pages.dev/) and the public hostname served `index-BUxbM3c3.js`. The source is on `techvisual/fresher-roadmaps`. GitHub main, Cloudflare settings, analytics and subscription were unchanged.
- All seven [GitHub checks](https://github.com/madhukambampati/annapurna-app/actions/runs/49925746726) passed. Vitest passed 3,271 tests in 391 files. Playwright passed 3,117 with 169 planned mobile skips, zero failures and zero flaky results. The skips cover 150 SEO cases, 12 header cases and seven desktop-only or browser-level checks. The separate local selection passed 157 and skipped 13.
- Built a clean Git export and checked all 1,000 file hashes before upload. The catalogue retained 30 paths, 137 lessons, 46 labs and 36 assessments. All 388 public routes rendered at 375 and 1,366 px with no horizontal overflow. All ten practice links opened their editors. Before deployment, all five challenges passed in Chromium, Firefox and WebKit. Firefox required the runner-only workaround recorded below.
- On the public hostname, all 884 HTTP checks passed without retries. They covered 388 public pages, four utility pages, 464 assets, 27 redirects and one expected 404. Checked public indexing, canonicals, security headers, asset hashes and absence of response cookies. The preview and deployment-specific URLs retain Cloudflare’s noindex header.
- Live Chromium at 375 and 1,366 px passed all five challenges, Watch and Guided practice checks, invalid commands, Kubernetes recovery, disk evidence, search privacy, Help and corrupt-progress recovery. Desktop also passed export, confirmed reset, rejection of a malformed backup, restore, dark mode and reload. The two browser runs observed only same-origin GET requests, no cookies and no script errors. Keyboard activation, error feedback, automated WCAG 2.1 A/AA and heading checks passed in 40 live combinations of lab, mode and viewport.
- A synthetic profile kept its Git branch, commit, terminal history, completed task, project step and 30 XP across deployment. Two early checks inspected the cache before the service worker finished installing. Waiting for all 462 files and reopening the tab confirmed the old cache was removed. The earlier Git work and new exercises opened offline. A fresh offline download, Docker practice, lesson reload and cache removal also passed. No physical phone, human screen reader or device narration testing was performed.

### Implementation and earlier candidate results

- Extended five existing labs with five demonstrations and ten hands-on exercises covering 45 command goals. Watch replays commands without awarding credit. Guided practice explains the command and its result. Challenge changes the task and hides the worked example. Full lab still runs the existing exercises.
- Linux restores a stopped service, Git separates staged changes from a draft, Docker publishes a port, Kubernetes reconciles a replica count and SQL compares rows examined before and after indexing. The visual and the feedback use the same simulation result. Fixed the simulator accepting swapped Git branch creation flags.
- The Labs filter and ten lesson links lead to practice. My Learning, backup import and export, and confirmed lab reset handle finished exercises separately from full-lab tasks and XP. Practice commands and unfinished exercises last only while the lab is open. No account, new service, paid dependency, analytics or external execution was added.
- The catalogue still has 30 paths, 137 lessons, 46 labs and 36 assessments. Lint, typecheck, catalogue generation and the local build passed. The build emitted 392 prerendered pages, 388 sitemap entries and a 463-file offline package. All 3,238 Vitest tests in 388 files passed in both the default pool and the final VM thread run.
- The targeted Playwright suite passed 120 tests including all 20 new desktop and mobile cases. Two desktop-only tests were skipped on mobile (backup round trip and offline download). The 12 desktop CSP tests also passed. A separate 375px Chromium navigation check rendered all 137 lessons and 46 labs, followed all ten command links and found no document overflow, unexpected requests or page errors.
- All five challenges passed with alternative commands in Chromium, Firefox and WebKit with the generated page CSP. The checks verified reload, dashboard credit, same-origin GETs and no cookies. One WebKit input timeout did not recur in two fresh checks with sequential typing and the Run button. Firefox required a test-process-only content sandbox override in the restricted runner. No application security settings changed.
- The preview report for `92d53ad1` described an older 286-route build. Reproduced the outstanding issues against the 388-route candidate. Corrected the reported flag handling, SQL literals and limits, Linux commands, disk evidence, search grammar, comparison links and two lesson explanations. Full lab tasks explicitly allow independent completion. The maintenance task verifies healthy replicas on other workers before uncordoning and explains missing capacity.
- Added a browser regression for the failed-worker and early-uncordon sequence, alongside command, scenario and lesson tests. Final release checks are recorded above.

## Production release · Search, learning guidance and performance · 2026-12-16

- Cloudflare confirmed [production](https://techvisual.pages.dev/) at 19:26 UTC for [139dc4a](https://github.com/madhukambampati/annapurna-app/commit/139dc4a622ed912ba54218a07255dd9e239c896f). [Deployment record](https://b8ea6684.techvisual.pages.dev/). The previous release was 03188b7. Project settings, production branch and analytics stayed unchanged.
- Built a clean Git export after checking all seven CI jobs. All 994 files matched the previously tested production-mode build. All 16,715 static checks and 183 targeted tests passed. Production-mode Chromium passed 43 cases with one desktop-only header case skipped on mobile. The separate offline exercise passed, including progress recovery, Python resume and cache removal.
- The public hostname passed 484 HTTP checks on the first attempt. All 388 public routes, four utilities, 63 assets, 28 redirects and the expected 404 matched. Public pages had index,follow, the self-only page script and connection policy and no conflicting robots header. No responses set cookies.
- Live Chromium checked both featured workshops, lessons, Git lab, incident navigation, search privacy, a 15-question assessment, programming resume at 360px and progress export, reset, import and reload in an isolated context. The first combined harness returned a non-zero status despite its pass messages. All three scripts returned zero when rechecked individually. The dashboard run observed 242 same-origin GETs, zero page errors and zero cookies. Axe reported no violations in the tested rules on Home, Python programming, Sponsors and My Learning.
- The fixed production hostname is the social sharing destination. The previous preview alias remains a separate deployment. The next QA tasks are the three external references and real phone measurements listed below.

## Minor fixes · 2026-12-16 · pre-release verification

- Kept catalogue text in tab memory and session storage, removed legacy q parameters before the app starts, distinguished both search landmarks and restricted the page CSP to same-origin scripts and connections while analytics is disabled. An old query link can still reach the host in the initial request.
- Aligned recommendations with all 30 roadmap starts and kept optional post-checklist practice separate. Added CI guidance to relevant setup panels and a private raw download for damaged v2 progress. The original is retained when the recovery copy cannot be saved.
- Updated diagram text and packet placement, range units and endpoints. The 79 changed lesson JSON files differed from production only in unit keys. Inventory remains 30 paths, 137 lessons, 46 labs and 36 assessments.
- Deferred assessment questions and weak-area links. Loaded individual workshop guides instead of every pilot simulator, deferred closed assignment rehearsals and limited Telugu font fallback to the correct characters.
- Local lint, type check, catalogue generation and static build passed. Vitest passed 3,170 cases in 382 files across two runs (3,159 plus 11 isolated data-control tests). The assessment bank build excludes the developer-only diagram preview because it contains no quiz.
- Desktop Chromium traversed all 30 starts and checked each suggestion. All 137 lesson diagrams passed a browser sweep at 1366px and 375px across both views and 1,415 frames per width. The slider tests cover 144 model and 18 custom controls with changing values, plus programming, timeline and quantum controls.

### Verification of the working branch

- Pushed [139dc4a](https://github.com/madhukambampati/annapurna-app/commit/139dc4a622ed912ba54218a07255dd9e239c896f) on `techvisual/fresher-roadmaps`. Production still served `03188b7` at the time of this pre-release check. No analytics activation, settings change or paid service.
- All seven jobs in [GitHub Actions run 49874979665](https://github.com/madhukambampati/annapurna-app/actions/runs/49874979665) succeeded on a fresh install. All 3,170 unit and component tests passed. Browser groups passed 816, 816, 812 and 651 cases for 3,095 passes, 169 skips and zero failures.
- A separate local production-mode build emitted 388 indexable sitemap URLs, four utility routes and a 404. All public files retained index,follow. The headers restrict page scripts and connections to self. A temporary disk-space problem during the separate prerender was resolved by clearing a local test cache and rerunning the check.
- Chromium traversed every lesson at both 1366px and 375px. All 2,830 frames across the two diagram modes cleared the text, icon and clipping checks. Development sweeps at 1280px and 360px also passed. A 375px sweep checked all 162 lesson sliders against changed values, spoken text and endpoints, plus all 137 timelines, with zero horizontal overflow, outside requests or cookies.
- Targeted Playwright checks passed search stripping, refresh, Back/Forward, recovery file content, blocked storage, Telugu, dark mode, both 30-path traversals, loading budgets, keyboard setup links and quantum controls. The first batch passed 57 cases with one mobile skip for a desktop-only control. The second passed 154 cases with 12 skips, including checks of the shared workshops, programming courses, CSP and saved progress. These cases overlap the CI run.
- Local 360px Chromium, Firefox and WebKit smoke tests passed private search with refresh, the disclosure, Variables workshop, assignment rehearsal and the 15-question QA assessment. No cross-origin page requests, uploads or cookies were observed. Chromium also downloaded the offline cache, used the Python and RAG workshops and started the assessment disconnected, then removed the download. Firefox needed a test-process content sandbox workaround in the isolated workspace and WebKit needed local shared libraries. No production setting changed. No physical phone or native Safari claim.
- The CI reference check found 440 accessible and 14 unverified addresses. A separate HTTP check reached 11 more. Penn State’s A/B testing reference and two GNU manual links returned 503 in the local environment. No confirmed 404 or 410. No reference edits in this change.

### Cold load comparison

Local gzip server, Chromium, 390 × 844 mobile viewport, 4× CPU slowdown, 150 ms latency, 1.6 Mbps down, fresh contexts with cache disabled. Each value is a median of five trials per build in alternating order. LCP measures the largest visible paint. App view measures when the React heading was present and the static opening had been removed. Requests include the document. KiB uses encoded body sizes. These are synthetic lab results. The audit’s 4.3 s baseline did not reproduce here.

| Route | LCP, ms | App view, ms | Requests | KiB |
|---|---:|---:|---:|---:|
| Variables | 1,132 → 1,056 | 2,890 → 2,989 | 50 → 42 | 381 → 292 |
| Kubernetes self-healing | 1,112 → 1,000 | 2,906 → 2,852 | 48 → 41 | 381 → 295 |
| Home | 1,480 → 1,460 | 2,068 → 2,083 | 30 → 30 | 465 → 466 |
| QA assessment | 1,084 → 972 | 8,973 → 2,201 | 166 → 16 | 1,257 → 243 |
| Assessments index | 1,112 → 980 | 8,250 → 2,104 | 157 → 13 | 1,171 → 207 |

The Variables opening appeared earlier and delivered fewer bytes. React took 99 ms longer on that page in this sample. The separate `node scripts/phone-budget.mjs` pass at 360 × 640 with 6× slowdown measured 1,040–2,400 ms LCP across eight routes, including 1,504 ms on Home.

Next check the three unverified external lesson references with their publishers and repeat the measurements on physical phones before making device-specific performance claims.

## Production release · Programming feedback · 2026-12-16

- Cloudflare confirmed the owner-approved [production deployment](https://15456814.techvisual.pages.dev/) at 16:55 UTC. [Programming](https://techvisual.pages.dev/programming) serves commit `03188b782c9ec6da1b10b536c21eee1750d709c9` from the existing working branch with entry `index-BGJjge5e.js`. The previous production deployment was `cb1ef90f`. No project settings, analytics, pricing or Git branches changed.
- Rebuilt from a clean export of the tested commit. All 16,524 static checks, 66 programming tests and 18 production-build Chromium tests for programming and search passed. The flagged phrase “work in progress” describes memory in the Linux lesson. The offline test cached 445 files and passed navigation, progress backup, restore and cache removal.
- The production hostname passed all 483 HTTP checks on first request, covering 388 public routes, four utilities, 62 assets, 28 redirects and one expected 404. All seven reported wrong choices passed at both 375px and 1366px in Chromium, including slider settings, feedback switching, completion gating and a Rust progress reload. The old preview remains on its earlier build and does not have the Python course.
- Live checks also passed for Python resume, search, lessons, labs, incident navigation and an isolated mobile dashboard export, reset and restore. Axe found no violations in the tested rules on Home, Python, Sponsors and My Learning. The dashboard test observed zero outside requests, cookies or page errors.

### Pre-release checks

- Paired each replacement line with its own explanation across Python, JavaScript, TypeScript, Java and Rust. The 50 incorrect repairs each have distinct feedback. Each of the 25 Practise prompts now gives an explicit slider target. This patch changes no storage keys, courses, routes or completion requirements.
- All 66 programming unit tests passed, including checks for the seven reported choices. Compared all 25 modules with the previous build. The original choices, ordering, correct answers, success messages, hints, predictions and slider targets matched. The 746 working and faulty traces across all supported input values matched as well.
- Lint, type checking, catalogue regeneration and the static build passed. Local Vitest passed 3,154 tests in 382 files across two runs (3,145 in the shared worker and nine dashboard data control tests in isolation). All 12 programming Playwright cases passed on desktop Chromium and a 375px emulated mobile viewport. Both incorrect choices, the successful repair and its message were checked for every module alongside course completion and reload.
- Separate local examples confirmed the skipped Python parcel, the JavaScript shipping results for $49 through $56, the fixed first row for three different item quantities and the ten-person increment. The TypeScript compiler rejected the comparison on the union and accepted the number guard.
- [GitHub Actions](https://github.com/madhukambampati/annapurna-app/actions/runs/49842638795) passed all seven jobs on `03188b7`. The fresh install passed lesson references, lint, type checks, 3,154 tests across 382 files and 3,086 browser checks with 168 skipped.
- The same local build passed all six programming cases each in Firefox and WebKit at 360px, bringing the targeted total to 24. The first extra runs stopped at browser setup or navigation. The successful rerun used a static local server and a test-only Firefox profile configured for the restricted workspace. These were browser engines, not physical phones.
- All five courses opened offline in Chromium. The keyboard test waited for the focus change between stages and verified that Python retained three checkpoints after a wrong choice and reload. Applying the right fix still left three until running it earned the fourth. A second reload opened module 2. No external requests or cookies were observed in this test.
- No known blocker for the feedback release. Next collect learner feedback on the explanations and repeat the phone checks on physical devices.

## Production release · Programming foundations and Data Scientist · 2026-12-16

- [TechVisual](https://techvisual.pages.dev/) previously served [deployment cb1ef90f](https://cb1ef90f.techvisual.pages.dev/) from commit `7f558c5e6f9c2c6016f3752e1c48eb1717a4800d` on `techvisual/fresher-roadmaps`. Cloudflare confirmed the owner-approved production release at 08:45 UTC. The entry script is `index-Dwidofyl.js`. The existing Pages project, production branch setting, analytics and pricing were unchanged.
- [CI](https://github.com/madhukambampati/annapurna-app/actions/runs/49753162874) passed 7 of 7 jobs. A fresh installation passed lint, types, lesson references, 3,152 unit and component tests across 382 files, and 3,086 browser cases with 168 skipped. The earlier candidate failed one mobile churn accessibility check. The new run includes the keyboard and table fixes.
- Local targeted regression passed 204 tests. The production build passed 16,524 static checks on 388 public pages, four utility pages and the 404 response. A text scan matched the words “work in progress” in an explanation of computer memory. The phrase describes the data in memory.
- Production-build Chromium passed 28 checks across desktop and 360px mobile emulation. They include all 25 modules, predictions, recovery after a wrong choice, input changes, code repairs, the course completion labels, search and the checkout lab. The language directory and full Python course also passed four additional Firefox and WebKit checks. These are engine tests, with no claim of physical phone testing.
- Offline Chromium cached 445 files. The five programming courses opened with networking disabled. Python resumed at Practise and survived export, deletion and restore. Data Scientist activities and Git, troubleshooting and project regression checks passed in that run. No external requests, marker leaks or cookies were observed.
- [Live site](https://techvisual.pages.dev/programming) verification passed 476 of 476 HTTP checks across 388 public routes, 55 assets, 28 redirects, four utilities and one unknown route. Two assets needed a retry and matched the build again on an independent request. The live Chromium runs passed 23 desktop and six 360px dark-mode checks, including the Home totals and resuming Python from My Learning. No cookies were observed.
- No known release blocker. The five courses cover foundations. Later concepts remain planned. Next gather beginner feedback on the first exercises and test on physical mobile devices before expanding the intermediate modules.

### What changed

- Added /programming and five individually loaded foundation courses. Each has five interactive modules and 20 checkpoints with a concept, workplace example, prediction, variable and output trace, input challenge and repair. The directory explains when to use each language and recommends JavaScript before TypeScript. Further study topics are marked planned. The separate directory keeps the 30-path count accurate.
- Checkpoints use the existing v2 progress store and validated backups. My Learning and Home link to unfinished courses. Resuming returns to the first unfinished activity. Course source is fixed except for bounded inputs and line choices. Examples do not run arbitrary code in the browser.
- Local checks compared the generated examples with Python 3.12 (98 runs), Node 24 (98 runs), Java 21 (15 runs) and the TypeScript 5.9 checker (188 cases). Rust had 284 simulated trace checks. A temporary Rust 1.85.1 compiler from signed Debian packages then verified 16 outputs and four expected errors across all five Rust modules.
- The first integration build caught ambiguous TypeScript inference for Python trace variables. Explicit trace return types fixed it. The preview build produced 392 pages, 388 public sitemap URLs and 445 offline files. The targeted regression suite passed 204/204. Playwright exercised Python and Rust end to end after correcting the Next module button selector. Also corrected the dashboard empty state and restored keyboard focus after repairs.
- The owner authorized direct production deployment after QA. The release and post-deployment results above supersede earlier preview plans.

## Data Scientist preview candidate · 2026-12-16

- The previous preview still had 29 paths. The new catalogue contains 27 career paths and three computer science courses, 137 lessons, 46 labs and 21 topics. Data Scientist appears on Home, under Understand data, and in search. Its eight milestones reuse Python, SQL, model training and the sales lab.
- Added guided lessons on sampling and averages, cleaning orders with pandas and NumPy, churn thresholds and A/B testing. The checkout lab lets learners change sample size, recover missing visits and investigate payment failures. The portfolio project includes an optional Python check. Interview practice has eight questions and the assessment draws 15 from 20.
- Completion requires eight lessons at 80% or higher on each quiz, both labs, the project and a passing assessment. All progress uses the existing browser store. Checkout results use simulated visitors. The assignments work without external accounts or paid services. New study notes support English, Telugu, Hindi and Tenglish. Lesson bodies are in English.
- The first unit run flagged three quiz answers that stood out by length. Shortened the answers and regenerated the catalogue. The preview build wrote 386 pages, 382 sitemap entries and a 437-file offline bundle.
- Lint and the TypeScript build passed. A local shared-module Vitest run passed 3,085 of 3,086 tests with a failure in the storage recovery case. With normal file isolation, all 52 focused tests passed across recovery, answer keys and path criteria. Chromium passed eight desktop and 360px checks covering discovery, step persistence, search, the checkout lab, portfolio, interview, assessment retake and score history.
- [First CI run](https://github.com/madhukambampati/annapurna-app/actions/runs/49749331562) passed references, lint, types and all 3,086 isolated tests. Six Firefox/WebKit checks passed. A Chromium offline run cached all 437 files, navigated the new activities, restored the lab, project and interview from backup and detected no external requests, cookies or private markers in the export.
- At 360px the four new lessons initially passed 62 of 64 checks. Axe flagged keyboard access to wide tables in churn and A/B testing. Added compact padding and named, focusable regions when a table overflows. Both affected checks and the new enlarged-text keyboard test passed on desktop and mobile (6/6). Next verify the combined Programming and Data Scientist preview.

## Resume lesson practice · 2026-12-16

- Addressed the restart gap in both workshop formats across the 133-lesson catalogue. Home and My Learning show the saved section or workshop step. Other recent unfinished lessons remain accessible from My Learning.
- Drafts include Python source and visible trace, predictions, diagram frame and speed, model controls, 27 custom practice panels, and unfinished lesson quiz choices. Playback resumes paused and opening a draft cannot execute code or submit answers. Restarting one draft preserves XP and checklist credit.
- Storage is local to this site and browser profile. Private drafts are bounded, excluded from exports and cleared on confirmed replacement or deletion. Timed assessments and standalone lab sessions retain their existing rules. Previous versions did not save these drafts, so old partial records cannot reconstruct lost inputs.
- The preview build generated 376 pages and 372 sitemap entries. A two-process Chromium restart restored Variables at Practise (step 5), the exact unrun code, four completed steps and 40 XP. Desktop and 360px Chromium resume checks passed (9 passed, one mobile file-download case covered on desktop). A separate offline test cached 426 files and verified resume, progress reset and restore, Git state and cache removal with no external requests or cookies.
- Local lint, types and 3,004 unit tests passed. Firefox and WebKit passed all 10 resume tests. Another 47 Chromium regressions passed with one skip. A separate 360px dark-mode run restored both an AI Engineer Python exercise and an unfinished Kubernetes quiz with no axe findings on the two tested views.
- [First full CI run](https://github.com/madhukambampati/annapurna-app/actions/runs/49740402311) caught two failures on both viewport sizes. The diagram now writes the frame before paint to handle an immediate reload. Linked list Reset once again retains the comparison log across attempts. The tests still check both behaviours without added waits.
- Both corrected cases passed twice on desktop and mobile (8/8). [CI for `d9f9ab3`](https://github.com/madhukambampati/annapurna-app/actions/runs/49743522701) passed all seven jobs. Playwright reported 2,976 passed and 158 skipped. Local lint, typecheck, 3,004 unit tests, build and the Chromium, Firefox, WebKit and offline resume checks passed again.
- [Preview c7f0644a](https://c7f0644a.techvisual.pages.dev/) and [branch alias](https://techvisual-fresher-roadmaps.techvisual.pages.dev/) serve `d9f9ab39abbf2d08fd8172f38682abc651573353` (`index-8s24A-fD.js`). Chromium verified Home, both Variables and Kubernetes self-healing, Career Paths, My Learning and the 372-entry sitemap on both hosts. Separate HTTP checks verified both /paths redirects to /career-paths, CSP and preview noindex. An initial script could not follow the redirect through the test proxy, so the redirect and destination were checked separately. Restarting Chromium on the unique URL preserved step 5, the unsent editor and 40 XP.
- Production remains at `d55a219`. Next release decision is whether to promote these changes by rebuilding for production after explicit approval. Browser origins are separate, so test a new draft on a single preview hostname.

## Voluntary support and sponsor contact on `d55a219`

- Cloudflare Pages confirmed [production](https://techvisual.pages.dev/sponsors) at 06:36 UTC on 2026-12-16. [Deployment 91cc566f](https://91cc566f.techvisual.pages.dev/) serves commit `d55a219add480ea376cbbe5c09e46f7b9118720d` from `techvisual/fresher-roadmaps`. The entry file is `index-ChPWWYxZ.js`. No hosting settings, analytics or production branch changes.
- Added the same public Buy Me a Coffee and X links as AppDoctor. The English and Telugu homepages link to optional support. The Telugu heading reads “TechVisual కి మద్దతు ఇవ్వండి”. The Sponsors page includes a sample enquiry, copy feedback and a selectable fallback. No sponsor was activated.
- Fixed a brief loss of contrast when switching themes with reduced motion in WebKit. Replaced a retired Terraform link in two lessons and regenerated the reference catalogue with no pending diff.
- [CI](https://github.com/madhukambampati/annapurna-app/actions/runs/49733709721) passed all seven jobs. Browser totals were 2,967 passed and 157 skipped. Local lint, types, 2,950 unit tests, 20 Chromium checks and six Firefox and WebKit checks passed. Firefox needed the correct user namespace capability setting in the test environment. The 423-file local offline check covered support, navigation, progress and restore.
- All 458 live HTTP checks passed, including 372 public URLs. Live Chromium verified both homepage languages, the sponsor links and sample copy with a simulated clipboard, plus lessons, search, a lab, troubleshooting and progress recovery. No external requests or cookies appeared during those checks. Axe found no violations on Home, Sponsors and My Learning. One initial Privacy page load failed. The HTML and JavaScript matched the deployed files, and the entire navigation rerun passed.
- The Buy Me a Coffee profile loaded. X blocked automated access, so the contact URL was checked against AppDoctor. No payments, messages or X inbox tests were performed. Next follow-up is to confirm the public X profile accepts sponsor enquiries from the intended audience.

## Production release of `3fe3083`

- Cloudflare Pages confirmed production deployment [`e95e5ade`](https://e95e5ade.techvisual.pages.dev/) from `3fe30830525506f9c55e2bf0d63671f731aca584` on `techvisual/fresher-roadmaps`. This was a direct upload of a clean export. The GitHub production branch, Pages project settings and analytics were unchanged.
- [CI](https://github.com/madhukambampati/annapurna-app/actions/runs/49712617451) passed on that commit. Final QA passed lint, type checking, 2,949 unit tests in the original checkout, and 98 distinct browser checks across Chromium, Firefox and WebKit. The clean checkout rerun resolved temporary dependency path and timing failures. Mobile coverage used emulation.
- The Node 22.24.0 production rebuild matched all 938 files in the rehearsal. The production entry is `index-CV3S4vCn.js`. The [approved preview](https://dcdf65c2.techvisual.pages.dev/) still serves `index-gwTbYYyT.js` with noindex.
- All 457 live HTTP checks passed. All 372 public pages matched the release files and had indexable metadata and canonical URLs. Four utility pages and the 404 retained noindex. All 28 redirects and 52 sampled assets passed, including the sitemap, robots file and offline worker.
- Live Chromium checks confirmed client navigation, lesson interaction, the Git lab, DNS incident, search, Help, and export, reset, import and reload in an isolated test profile. A transient favicon connection reset cleared on rerun. No outside requests or cookies were observed. Automated axe checks found no violations on Home and My Learning.
- The production files also passed the local offline check with 420 cached files. The release retained 29 paths, 133 lessons, 45 labs and 20 technology groups.
- No open launch blocker. Before the next release, check the source revision of any automatic build from `main`. Physical phones and human screen reader checks remain follow-up work. Indexing eligibility was verified, actual search engine inclusion was not.

## Lesson transitions and progress QA on `4f37d0d`

- Reproduced a stale lesson during a delayed lab import. A pathname boundary now replaces the view and updates its title. Fragment navigation preserves local lesson state.
- All 29 roadmaps derive earned steps and partial credit from saved work. AI Python still prompts for its separate ticket exercise. Checked criteria link to their evidence, a full path requires all criteria and steps, and opening a resource no longer toggles Follow.
- Lesson guidance now explains seven-part and workshop credit. Long explanations register on small screens. The mobile path banner keeps the same percentage as the roadmap.
- Assessment difficulty and pending-answer descriptions, saved scores and attempt counts, rubric persistence and polite clipboard feedback are implemented. The v2 recovery flow is retained. No new content items, routes, dependencies, analytics or infrastructure were added.
- Clean install, catalogue generation, ESLint, TypeScript and 2,949 Vitest tests passed. Unit regression checks caught a change to the review destination for a previously checked step. Restored the existing link and reran the suite.
- The preview build produced 376 pages plus the error page and 372 sitemap entries. Headers, redirects, sitemap and robots files matched the previous build byte for byte.
- Local Chromium regression checks covered desktop and 375 px mobile emulation. After the two mobile fixes, 62 passed on the first run, one intentionally skipped and three encountered browser crashes with a temporary storage error. The baseline also crashed. Both affected tests passed on both viewports when rerun using shared memory. A separate 375 px dark-mode sweep with synthetic saved activity verified all 29 completed paths, criterion counts, percentages, Follow state and page width.
- Next task is to check the branch CI run and verify the Cloudflare Pages preview. Production remains paused. Physical-device checks and human assistive technology review remain outstanding.

## Reload and interaction QA on `df46b04`

- The preceding preview passed 2,831 unit checks and 2,915 browser checks with 157 intentional skips. Additional QA reproduced Git reverting to main, empty prompts, a silently empty dashboard and search losing criteria.
- Git now resumes branches, commits, pending changes, conflicts and recent terminal history. Reset removes the workspace and explains preserved task credit. Confirmed start-over also clears the tasks. Import and deletion cover both Git and Terraform. Earlier work without a snapshot cannot be recreated.
- Solved scenarios reopen to first-result review. A retry requires fresh evidence. My Learning reports repairs, preserves valid activity and handles unwritable storage.
- Search validates filters and supports shareable queries, Back, reload and older topic links. D-035 supersedes D-034. Linux credits an active API immediately. The shared terminal ignores blank commands. Guided steps clear the header and show overflow cues. Diagram playback guards rapid repeats.
- Kept all 29 paths, 133 lessons, 45 labs and 20 technology groups. No catalogue additions, new dependencies, analytics, production changes or paid services. Regenerated the catalogue, with no generated changes.
- Clean install, ESLint, TypeScript and all 2,898 Vitest tests passed. A first prerender exposed a missing lab route entry. Separating the shared reset controls fixed the build. Compared the full HTML route set and confirmed byte-identical CSP headers, redirects, robots and 372-entry sitemap against the previous build.
- All 50 targeted Playwright checks passed across Chromium desktop and 375 px mobile emulation. These include keyboard navigation, held or repeated controls, saved and blocked writes, URL privacy, review, retry and simulated failures.
- GitHub run [49582677805](https://github.com/madhukambampati/annapurna-app/actions/runs/49582677805) on `2573375` caught a timing issue in the new keyboard test. Enter was sent without waiting for the final frame to unlock Continue. The test now asserts disabled and enabled states, checks focus, sends Enter, and checks the new heading and visible steps. Five desktop and five mobile repeats passed locally without retries. The application bundle is unchanged by this test adjustment.
- Next task is to verify the updated Cloudflare preview and the full CI matrix before a launch decision. Physical-device, human screen-reader and external content review remain open.

## Prelaunch audit of `4661c49`

- Addressed TVQ-01 through TVQ-32 in [the regression checklist](QA_FIXES.md). Preserved 29 paths, 133 lessons, 45 labs, 20 technology groups, existing URLs and progress v2. No new projects, services or analytics were enabled.
- Updated restore, deletion, assessment history, local search, lesson gates, prerequisite routing, lab and incident state, diagram captions, slider values, mobile layout and interview filters. Replaced three unavailable source links.
- Ran a clean npm install, catalogue generation, ESLint, TypeScript, 2,829 Vitest checks and a static build. The build generated 376 pages, a separate error page and 372 sitemap entries. Initial six-route cold Chromium test recorded 1,100–1,512 ms LCP on a 360 px simulated device. These are lab values.
- Replayed 1,734 suggested resources, 133 direct lesson destinations, 31 reachable incident repair states and 33 positive and negative workshop probes. A browser check of 346 multi-message frames found no remaining label collisions with reduced motion. Desktop checks passed for the first AI Engineer milestone, all career starts, filtered search, assessment retries and rejection of invalid Kubernetes commands.
- Follow-up checks identified older five-question results, time-zone changes on restore and a 365-day slider that stopped at 360. Added compatibility handling, adjusted the slider increment and added regression cases.
- Next implementation task is to verify the final preview and complete the desktop and mobile regression run after those follow-ups. Record any remaining failures before a release decision. Human screen-reader testing, physical devices and independent content review remain open. Scores lost before this fix require an earlier backup.

## Round 10 · Beginner setup, language and search

- Continued from `978f9e8`. Preserved the approved palette, preview indexing policy, all course URLs and progress keys. The catalogue still contains 29 paths, 133 distinct lessons, 45 labs, 20 technologies and 17 projects. No paid services, analytics changes, backend, new dependencies or production release.
- Added optional Telugu homepage navigation, career and lesson introductions, and a translated web request exercise. Switching views keeps the learner's simulation step. The saved preference affects only the homepage. The Telugu Help link selects Telugu answers. Courses remain in English.
- The two search regions have distinct accessible names. Help distinguishes spelling matches, suggestions based on a lesson and starter topics when it cannot identify the question. It also recognises explicit requests for a lesson recap.
- Fixed the assignment link that opened generic Python instructions. Added keyboard return navigation and optional Windows, macOS and Linux setup for Docker, kind and kubectl in 11 lessons and two projects. Added a solo pull request exercise with a failed check, correction, simulated reviewer decision and squash merge. Preserved the existing Git lesson controls and checklist keys. Executed the local exercise in a disposable repository with no remote. The check failed on the typo and passed after correction. Two commits combined into one. The hosted example is optional.
- Verified a clean dependency install, catalogue regeneration, lint, TypeScript, 2,562 Vitest tests across 338 files and the static build. Checked the preview metadata of all 377 HTML files including the 404 page, with 372 public URLs in the sitemap and no indexable preview pages. The optional offline download contains 419 files (5.6 MiB).
- The 24 focused Playwright checks passed across desktop and 375 px Chromium. They covered keyboard use, accessibility scans, first paint, storage failure, language persistence, navigation, Help privacy, search, setup and the full solo review workflow. A separate 375 px Linux WebKit run passed the new flows and found no external requests, uploads, cookies or page errors. At 360 px Chromium, the Telugu exercise, pull request and all 39 guide/system combinations worked with the browser offline. Deleting local data cleared the language preference.
- A broader targeted Playwright run passed 120 more tests. Four desktop checks intentionally skipped duplicate mobile runs. Covered all 29 roadmap starts on both screen sizes, manual QA before SDET, introductory lessons, Git checks, four Help languages, light and dark contrast, the subject courses, offline reload, quiz scores and progress export, deletion and restore. The two runs are a subset of the full CI matrix.
- A six-route cold Chromium simulation at 6× CPU slowdown and 1.6 Mbps recorded 1,108–2,400 ms LCP, including 2,400 ms on the homepage. These timings describe the local test conditions.
- Next work is native-speaker review, independent technical review and hands-on checks with physical devices and screen readers. Installers and the optional hosted GitHub Actions example were not executed. No known blocker for preview testing. Public launch still needs separate owner approval.

## Round 8 · Approved theme and indexing policy

- Continued from `c2f9b39`. [C1 and C2](ROUND8.md) are implemented. Shared palette, navigation, roadmap controls, activity surfaces, the local brand mark and all 134 social cards use the approved identity. Preserved the technical diagram legend, progress keys, route structure, three subject courses and learning content.
- Retained 29 paths, 133 distinct lessons, 45 labs and 20 technologies. The 372 public URLs are identical in the preview and simulated launch sitemaps apart from the hostname. Local, direct upload and branch builds use `noindex`. No production release, service settings, analytics, storage or cost change.
- Verified a clean install, ESLint, TypeScript, 2,542 Vitest tests across 337 files, the static build and a 5.5 MiB offline bundle. Checked all 377 HTML files in each of two builds. The preview had zero indexable pages. The isolated production simulation had 372 eligible pages. Four local browser combinations of build and serving hostname protected My Learning and only enabled public indexing on the simulated production host with the matching launch build.
- The targeted Playwright runs passed 257 distinct desktop and 96 distinct 375 px mobile cases, with four desktop-only checks skipped on mobile. The first desktop sweep exhausted browser resources and a concurrent mobile Help page failed to load. After grouping the 133 lessons into fresh browser contexts of at most 12, all 26 rerun cases passed across the two widths, including both Help checks. Coverage included the 16 lesson sections, preview robots tags, light and dark contrast, all 29 roadmap starts, four Help languages, offline reload, progress export/reset/import and reduced motion. These were targeted runs, not the full CI matrix.
- A supplemental 375 px WebKit walkthrough passed theme switching, navigation, robots, corrections, optional setup and the three Computer Science labs. Six synthetic cold Chromium visits at 6× CPU slowdown and 1.6 Mbps measured 1,068–2,304 ms LCP, including 2,304 ms on the homepage. No field measurements are claimed.
- Next work requires testing on physical devices and independent technical review. Any public launch needs separate approval and a fresh Pages production build. Confirm live headers, canonicals, robots directives and the sitemap at launch. Search engine inclusion cannot be verified from a preview.

## Round 8 · Content, discovery and first paint

- [Per-item record](ROUND8.md) covers A1–A26 and B1–B9. The subsequent owner decisions are recorded above. No production release, analytics activation, paid integration, new package, new learner storage or new route.
- Preserved 29 paths (26 careers and three subjects), 133 distinct lessons, 45 labs, 20 technologies, 17 projects and 372 sitemap entries. Preserved existing saved progress, including shared Programming and Data Structures lessons. Added optional setup support to every lesson and project.
- Corrected teaching text and synchronized exercises, diagrams and grading. Added negative and zero withdrawal regression cases and verified the Git snapshot against a real temporary index. Added typo suggestions, nearest Help links, internal review status, voice availability messaging and click-to-start speech. Guided lab credit waits for the last frame. Course badges and the cross-listing note explain coverage.
- A static opening lets learners read the definition before React and the selected lesson arrive. Vite serves one reusable stylesheet. All 134 share images use the current tagline. Automated checks detected a first-frame text contrast failure and an ambiguous header selector during loading. The label now moves at full opacity and the initial banner has a distinct identity.
- Clean installation using the existing dependency cache, catalogue regeneration, ESLint, TypeScript and 2,538 Vitest tests across 337 files passed. The local browser walkthrough opened all 150 setup guides at 375 px with no horizontal overflow, third-party requests, non-GET requests, cookies or page errors. Both motion modes passed the guided lab completion check. A separate execution check ran 74 new Python practice samples.
- The final static build produced 935 files, including 376 route pages plus the 404 page. The six-route cold Chromium check measured 1,112 to 2,356 ms LCP on the final build. All 170 desktop rechecks and 61 mobile cases passed, including the 12 initially failing desktop cases. A supplemental WebKit check passed typo correction, setup and the three course-to-lab flows. The local Firefox runner could not open a page, so Firefox is unverified.
- Next work outside this correction set is independent technical review, first-time learner observation and testing on physical devices with installed voices. No human review or production performance data is claimed.

## 2026-12-13 Data Structures, Algorithms and Quantum Computing

- Started from `117053a`. Preserved the 26 career paths, 117 existing lessons, 42 existing labs, bookmarks, local scores and checklist keys. Added three dedicated subject roadmaps with five steps each, 16 new lessons, three labs, three projects, three interview sets and three 15-question assessments. The catalogue now has 133 distinct lessons, 45 labs and 17 projects. No new dependency, storage key, paid service or analytics change.
- **Data Structures** covers arrays, stacks and queues, linked lists, hashing, binary search trees, graph representations and priority heaps. Three shared lessons keep their original Programming URLs and history. Following their Data Structures sequence leads from hashing to search trees. The structure workbench practises array shifts and heap operations. The project prioritises support requests and handles ties.
- **Algorithms** covers search and complexity, sorting, sliding windows and two pointers, recursion and backtracking, graph traversal and dynamic programming. Run both searches on the same records, reproduce a missed order and verify the repair. The project examines when sorting is worth the extra work.
- **Quantum Computing** covers bits and qubits, gates, interference, entanglement, noise and algorithm limits. The circuit lab compares ideal predictions, sampled counts and readout errors. The project reports evidence from a simulated pair.
- Each new lesson has a plain-language definition before its example, a vocabulary list, two diagram views, prediction, guided practice, repair, validation, a quiz and references. Models calculate slot displays, graph states or probability bars from the same inputs as their tables. The three optional Python starters ran locally. All 45 distinct new external references returned HTTP 200, including the three checked section anchors.
- Clean install, catalogue generation, lint, typecheck, 2,504 unit and integration tests in 333 files and the static build passed. The first run found an introduction with two questions that Learning Help could not match. Changed the wording and added aliases and regression tests. Corrected graph-state highlighting, shared lesson navigation and the alignment of measurement bars. A returning-learner regression test covers skipping previously finished material and choosing the structure workbench before any related database exercise.
- The build prerendered 376 pages plus 404, with 372 unique sitemap URLs and a 5.5 MiB optional offline download. The HTML scan checked 377 files for local assets and the absence of an injected analytics script. The 34 new pages have unique titles, descriptions and canonicals.
- All 36 initial Chromium journey checks passed on desktop and 375 px viewports. They exercised course entry and saved progress, all three new labs, shared lessons, the existing path finder and manual QA before SDET.
- A second Chromium run passed 30 checks, including ten repeated checks from the first group. This covered project downloads, progress after reload, equal chart scales, interviews, assessment submissions and accessibility on both viewport sizes. Linux WebKit passed all three homepage-to-lesson and lab starter checks with local assets at 375 px. Firefox timed out creating the browser page, so no Firefox result is claimed.
- 256 additional Chromium cases passed on the 16 new lessons at desktop and mobile sizes. They cover the eight-stage workshop, accessible layout, both diagrams, playback, quiz and interview sections and changes to every model panel. Across the three runs, 312 distinct browser cases passed. The final build also passed a 375 px Chromium check of each first lesson and lab, plus routing a returning learner from a completed hashing lesson to the structure workbench. Only same-origin reads were observed during that check.
- Pending independent review with first-time learners and physical device testing. The quantum lab models one or two qubits and simplified errors. No quantum hardware or remote service was used. No known release blocker from the checks recorded here.
- Next implementation task is to use learner feedback to refine explanations and tests at the first missed prediction in each course.

## 2026-12-13 FresherPath report fixes

- Started from `c524367` on `techvisual/fresher-roadmaps`. Retained 117 lesson routes, 42 labs, 26 paths, the project catalogue, scoring and existing local progress. No new lesson, lab or project completion claims. No purchase, analytics change or production release.
- Added 376 short definitions across all published lessons and 18 optional setup guides, including operating-system-specific Python commands. Corrected the Python, pricing, Git, HTTP, API quiz and rendering examples and five reference URLs. Added SQL retry evidence, separate sent and answered counts, email conflict handling, honest model removal status, cancellation handling and forward navigation. See [report review](REPORT_REVIEW.md).
- Clean install, catalogue regeneration, lint, typecheck, 2,275 unit tests in 297 files and the static build passed. One new test originally expected a fragment-only link. Corrected it to assert the full route. The two focused Playwright runs passed 66 and 18 tests (78 distinct desktop and mobile Chromium cases). The second run includes six checks from the first. A separate 375 px Chromium sweep checked all 117 lesson openings, vocabulary order, workshop loading and horizontal fit, opening all 18 setup guides. Repeated the sweep after waiting for the asynchronous workshops before measuring their position.
- All seven Playwright starters passed locally. Seven local HTTP checks matched their expected results. Selenium, Cypress and Spark samples received syntax checks. Jenkins and Power BI Desktop were not executed. Model tests use controlled responses. No model was downloaded. Reference checker found 399 accessible, zero confirmed missing and five unverified (403/503).
- The build has 338 sitemap entries, 342 prerendered routes and a 5.1 MiB optional offline download. Audited all 343 HTML files including 404 for missing local scripts, fonts and links to assets. Lessons and career routes no longer preload the full lab content. The DevOps page lists 610,223 initial JavaScript bytes, down from 665,390 before compression.
- Local cold Chromium tests at 360 × 640, 6× CPU slowdown and 1.6 Mbps measured largest contentful paint of 3.28 and 3.70 seconds on DevOps, 4.10 on API Testing and 4.24 on RAG. Layout shift measured zero in those four runs. Timings can vary on the live preview. Linux WebKit passed the 375 px setup and dashboard smoke check with local asset interception.
- Next tasks are to check the full sharded CI suite and validate the path with first-time learners and on physical phones. A walkthrough with every resource, assistive technology and a real model download remains open.

## 2026-12-13 Workplace examples and assessment follow-up

- Retained the lesson sequence, URLs and local completion criteria from `4131c0c`. Replaced the illustrated count in Variables with an interactive support queue. The learner can open, resolve and reset simulated tickets. The name stays fixed through prediction, Python execution, the seeded type error and its repair. The ungraded check transfers the idea to pending orders. Updated the visual standards for adult learners. No new lessons, labs, projects or progress requirements.
- Lint, typecheck, static build and 2,216 Vitest checks passed. Confirmed that the static introductions match all 117 lessons and scanned 343 HTML files for missing linked assets. Checked the queue in Chromium at 320, 375, 820 and 1,280 pixels, including both colour schemes. The original illustrated example and associated styling are absent from the build.
- On the earlier revision, 319 mobile Chromium route checks passed, including 117 lesson pages and 117 direct workshop links, 17 topic pages, 26 career pages with 87 Learn steps, and 42 lab openings. Chromium and Linux WebKit passed the AI path, introduction, first program line and Help walkthrough. Firefox passed with local files served through Playwright request interception. These checks used simulated viewports.
- The [report review](REPORT_REVIEW.md) now includes submissions and saved results for all 32 assessment routes on the updated build. The run used a fresh local test profile. The earlier test workers exhausted temporary disk space. Repeated the checks using separate temporary storage.
- The replacement ticket flow passed the first AI Engineer step on desktop and mobile Chromium. Linux WebKit and Firefox also passed the revised count, self-check, first line and matching Help explanation at 375px. Firefox used an isolated offline profile with static request interception due to the host restrictions on nested browser processes. No physical phone or commercial Safari installation was tested.

## 2026-12-13 Definitions before exercises

- Started from `dfd5bbe`. Kept the 117 lesson routes, 42 labs, 26 career paths, projects, exercises, completion rules, local progress and backup format. No new completed lessons, labs or projects are claimed.
- All 117 published English lessons now have an introductory question, meaning, purpose, everyday example and optional unscored question with a worked answer. Direct links to the two workshop types include the introduction. The Python example lets learners change a count before reading code. The editor explains assignment and display, then pauses for prediction. Full lessons are separated from the introductory activity.
- Updated 17 technology overviews, 87 Learn steps and all 42 lab introductions. Explained how the optional career question and skill resource counts relate to progress. Added the same introductory text to the static fallback, on-device English narration and local Learning Help. A compact generated index lets Help retrieve the matching lesson for each introductory question. No added account, paid service, tracking or learner data transfer.
- Compared rounds 5 and 6 with these changes in [REPORT_REVIEW.md](REPORT_REVIEW.md). The supplied report is historical evidence. It did not test this revision. The TechVisual tagline and preview indexing policy are unchanged.
- Clean locked install, catalogue generation, lint, type check and static build passed. Prerender produced 342 pages, 338 sitemap entries and a 369-file optional offline download of 5.0 MiB. Reference checker found 398 reachable links, none confirmed missing and five unverified due to HTTP 403 or 503.
- Vitest passed 2,216 tests in 293 files using one shared test worker with a 30-second timeout. An additional isolated run of 36 checks in five suites passed. These retests followed a stale catalogue check during editing and a 5-second search test timeout under concurrent browser load.
- After rebuilding to match the final wording, all 68 focused Playwright checks passed on desktop and 375px mobile Chromium. Coverage included keyboard and accessibility checks, the two Python workshops, narration with simulated voices, roadmap prerequisites and resuming progress, local Help, direct links and navigation. All 117 built HTML lessons contained the six fields in order. All 343 HTML files including the error page passed the linked-asset scan. The full sharded browser suite remains a separate CI check.
- Pending external technical review, human beginner observation and physical device testing. No production release. Next implementation task is local typo recovery in search and relevant Help suggestions for unmatched questions, followed by a depth review of the cloud networking skill.

## 2026-12-13 Interactive visual learning

- Began with `577aebe`. Kept the catalogue of 117 lessons, 42 labs and 26 career paths, project catalogue, addressable routes, local progress schema, theme controls and existing learning exercises. No new lesson, lab or project completions are claimed.
- The home simulation illustrates the browser, server and database with inspectable tiers. Request, response, server outage and recovery have corresponding captions and visual states. Background motion pauses off screen or on demand. Fonts and original artwork are bundled locally.
- Added career filtering and keyboard-accessible maps linked to actual checklist progress. Catalogue cards show activity illustrations. The lesson player supports seeking, packet trails, synchronized pause and remaining reading time. Fixed the first-frame restart timer. Checking only the last frame cannot complete a multi-step sequence.
- All 27 guided labs have progress artwork. The 23 guided experiments keep two in-memory results to compare. Four specialized exercises show visual traces of learner actions. The remaining 15 dedicated simulations retain their individual interfaces.
- No added trackers, accounts, model downloads, external fonts, storage keys or paid infrastructure. No production changes.
- Clean locked install, catalogue regeneration, lint, typecheck, 2,211 Vitest checks in 292 files and preview build passed. 342 pages were prerendered with 338 indexable. Checked the generated HTML including the 404 page for missing asset references. Offline download 4.9 MiB.
- Local cold Chromium tests at 360 × 640 with 6× CPU slowdown and 1.6 Mbps measured LCP of 1,804 ms for home, 3,352 for RAG, 2,396 for Docker, 2,556 for CrashLoopBackOff and 3,480 for DevOps. All met the 4,500 ms target. These are synthetic timings.
- Homepage checks from 320 to 1,920 CSS pixels found no horizontal overflow in 12 viewports. Automated accessibility checks passed at 375 and 1,440 pixels. The career finder passed role and tool filtering checks at four widths. The first desktop browser checks passed dark-mode audits, keyboard operation, reduced motion, zoom, playback and pan.
- On `5602dc9`, 165 focused Playwright checks passed and 15 were skipped. Exercised both runs for each of 23 guided experiments at 375 and 1,360 pixels. Sampled Firefox and WebKit on Linux at two widths. Tested homepage interaction, milestone selection, Selenium playback, 13 Help questions and saved Spark and Power BI lab progress.
- Cloudflare verified `5116c049` as a preview of that commit. Both URLs returned the expected homepage, career redirect, programming lesson and sitemap. The live desktop and mobile Chromium checks also confirmed saved lab progress after reload.
- GitHub CI caught a contrast failure on desktop and mobile during the theme transition. Reproduced it by pausing CSS transitions at 46 ms. A card title could drop to 1.07:1 contrast before the surface reached its new colour. Switched text and surface colours together, kept motion for depth and scale and added a same-frame test in both directions. The same mid-transition audit reported zero violations at 375 and 1,280 pixels after the change. All eight focused homepage and theme checks passed on the rebuilt site, alongside lint, typecheck and 2,211 unit tests.
- Next task is to check the replacement Cloudflare preview and GitHub suite, then run a beginner walkthrough with touch and screen-reader users. Manual device checks and earlier audit items without reproduction inputs remain open.

## 2026-12-13 Retest of preview 418716dd

- Baseline `e86717e` documented preview `418716dd`. Kept existing routes, progress keys, projects and three intentional shop API defects. No registration, paid services, additional telemetry or model downloads.
- Added Selenium WebDriver waits, Cypress retryable assertions, Jenkins build evidence, Spark partition imbalance and Power BI filter context. Each has a visual lesson, guided simulation and 15-question assessment. Lab outcomes show timing, repeated receipt checks, build status, slot use or selected receipts. Each simulation is bounded. Reference checks returned HTTP 200 for all ten new lesson links.
- 117 lessons, 42 labs, 32 assessments and 26 careers. Existing AWS, Azure and ETL testing assessments now contain 15 questions each (N-16). The two provider tracks describe their current object storage scope (N-21). No new claim of professional competence or individual skill depth.
- N-01 added sourced answers in four languages for the 12 missing subjects. Help can also retrieve English passages from the connected lesson. N-09 removed the nested career landmark. N-17–20 clarified labels, gauges, missing conditions, action follow-up, task counts and the test pyramid name. TV-013 rejects unsupported Linux flags. Mock shop checks cover cumulative stock, input validation, IDs and new order status.
- N-10 split the homepage catalogue, preloaded the active route's static imports and generated a compact roadmap index. The main JS file shrank from 551 kB to 312 kB before compression. A local cold Chromium run at 360 × 640, 6× CPU slowdown and 1.6 Mbps measured LCP of 1,880 ms (home), 3,188 (RAG), 2,112 (Docker), 2,540 (CrashLoopBackOff) and 2,832 (DevOps). All five met the 4,500 ms budget. Results are synthetic and cannot be compared directly with the auditor's environment.
- Clean locked install, lint, typecheck, 2,172 Vitest checks in 286 files and the preview build passed. 342 pages prerendered. All 323 prior sitemap paths remain. The 338 indexable pages have distinct titles and descriptions, and all 3,155 module preload references resolved to built files. Offline bundle 4.4 MiB.
- The first targeted browser run passed 222, skipped six duplicate mobile checks and failed four. Two large career checks timed out and two Spark tests selected the wrong numeric label. Split accessibility checks per career and made slot units and selected values explicit.
- On the rebuilt site, desktop Chromium passed accessibility checks for all 26 careers and their interviews, rendered each career assessment, answered the 13 sample questions offline, saved all eight 15-answer attempts and verified failure, recovery, saved credit and start-over in the five new labs. A focused recheck of 79 tutor, assessment and answer key tests also passed. The 375px repeat and remote CI are separate checks.
- Open verification items include the precise N-02 and N-05/N-06 inputs from earlier test runs, absent from this report. Real hardware, native speaker review, an actual optional model download and independent curriculum depth review are outstanding. Next task is to compare those original cases against the revised preview and test with beginners.

## 2026-12-12 All-courses audit

- The report tested `5f197be`. Its 187 covered, 53 partial and 12 missing skill placements were reviewer judgements on that build. No automatic pass or reclassification is claimed.
- Kept all 112 lesson routes, the 15 previous labs, projects, existing career checklist IDs, section credit and local progress format. Expanded 20 lesson explanations, with references and assignment links. No new registration, backend, model, analytics, payment or storage key.
- Replaced teaching and readiness claims with counts of linked material and completed activities. Tool names are now industry examples. Curated milestone links and tests require directly related practice or a lesson in the expanded study sequence for each of 272 skill placements across 26 paths.
- Added 22 labs with 52 task checks, sources, reset controls and transfer questions. The three largest gaps have dedicated responsive form, REST persistence and grouped sales exercises. The other 16 shared gaps have guided simulations from request tracing to a numerical training loop. See CURRICULUM.md for the full list.
- ETL Testing, AWS and Azure each have a three-step introductory route, a dedicated lab, a five-question assessment and interview practice. Provider-specific scope is limited to private object access. No accounts or live infrastructure are involved.
- Local validation passed a clean locked install, ESLint, TypeScript, 2,086 tests in 281 files and a preview build with 327 prerendered pages, 323 indexable. All 22 lab references returned HTTP 200. The full link checker with the environment proxy reported 374 accessible, zero confirmed missing and five unverified older references. All 779 output files were checked for the deployment credentials, with no matches. No analytics beacon script in the HTML.
- The initial Chromium run found inaccurate dropdown locators in three new tests. Switching to accessible combobox names yielded 14 passes on desktop and at 375px. The expanded Chromium suite passed all 74 targeted checks, including all 22 new labs, career navigation, assessments, interview pages, offline recovery and accessibility. A phone-width exercise and assessment smoke test also passed locally in Firefox and Linux WebKit. Physical devices were not tested.
- Verified both Cloudflare Pages URLs for application commit `de2c194` in Chromium. Both loaded the homepage, Python lesson, `/paths` redirect and 323-entry sitemap. Tested the ticket form, rejected order request, sales totals and three new assessment submissions. All 121 distinct retest links returned the expected build and titles. Production settings and analytics were unchanged.
- A synthetic SQL marker stayed out of requests, the URL, title and localStorage. Invalid SQL received no credit. Eight additional 320px dark-mode layout checks passed.
- [GitHub Actions run 48996300977](https://github.com/madhukambampati/annapurna-app/actions/runs/48996300977) passed for `de2c194`. All four Chromium groups passed with 2,272 tests and 136 configured skips. The initial code commit recorded 271 skill placements in error. Counting the 252 original placements plus 6 ETL Testing, 7 AWS and 7 Azure gives 272. Browser inspection confirmed lesson-before-lab ordering for all 77 new activity placements and all 22 assignment links. Search found the new paths and labs.
- Known limitations include the existing Vite chunk size warning, bounded exercises and pending independent learner and content reviews. Next task is to retest the revised paths against the audit rubric and manually review the few third-party references blocked by automated checks.

## 2026-12-11 Guided learning and interface handoff

- Kept all 112 lessons, 17 topics, 15 labs, 23 career guides, existing projects, simulations, routes, skill maps and version 2 progress. No additional course completions or professional credentials are claimed.
- Added a hands-on homepage, separate career and technology choices, seven interest filters, 23 first-job questions, 17 everyday topic questions, active step banners, time estimates, consistent path progress, milestone and topic recommendations, a revised dashboard and shareable checklist criteria. Changed the light and dark themes, controls, stage indicators and phone navigation.
- AI Engineer begins with two Python workshops and a bounded editable ticket counter with script download. Git practice moves to the portfolio step. SDET leads into manual QA. Topic learners keep their chosen goal through prerequisite lessons.
- Validation during development passed the locked install, ESLint, TypeScript, all 2,005 unit tests in 280 files, catalogue generation and the static build (296 pages, 292 sitemap entries). Vite reports a chunk over 500 kB. An initial Chromium selection passed 129 checks with three intentional skips. All six new desktop and phone-sized checks passed, including the two complete Python workshops, quizzes, script download and onward navigation. The rebuilt app passed a local same-origin network and navigation smoke test. A wider Chromium run passed 304 with 122 configured skips. It verified the structure of every lesson at desktop and phone widths. Core navigation, the homepage simulation, a Python run and saved recommendations passed locally in Firefox and Linux WebKit.
- Cloudflare Pages preview for `cc405b7` passed direct browser checks on the deployment and its stable branch alias, including the homepage, Python lesson, `/paths` redirect and sitemap. No credential values or analytics script sources were found in the local build. All seven interest filters covered the 23 career paths once. The homepage and AI path fit ten widths from 320 to 1440 pixels.
- The first CI run found 12 obsolete light-theme background assertions in the security-header tests. Updated the assertions to verify both themes and the return to light mode. All 12 passed locally with the generated Content Security Policy and no violation events. The other three CI browser groups passed. Added permanent browser coverage of interest filters and every first activity on desktop and mobile. The final targeted run had 20 passes and 12 duplicate mobile header checks skipped.
- No new account, storage key, telemetry, paid dependency or hosting change. Preview only. The checklist is self-reported and workshop screens can restart on refresh. No known blocking defect from the completed checks.
- Next task is to observe a new learner choose a goal, explain the first exercise and resume without assistance. Independent technical review and physical-phone testing remain open.

## 2026-12-11 Retest and remaining lesson modules

- All 112 published lessons now have an eight-stage workshop. The original ten keep their purpose-built workspaces. The additional 102 use the existing lesson diagrams, experiments and failure models, and end with a troubleshooting transfer question. No lesson URL or progress ID changed.
- 95 additional lessons use model-driven practice. Seven custom lessons verify outcomes inside their original simulations. Examples include a linked list retaining its nodes, a context summary restoring a name, and a load balancer serving requests after recovery.
- The coding foundations sequence, prerequisite labels and remaining-section links clarify the next step. Assignments now include a browser rehearsal, space for a local observation, and an optional tool setup primer. The lab catalogue has a first exercise.
- All ten featured workshops have separate feedback for every prediction and validation distractor. Study Help answers the retested shared-list and hash-table questions in four languages. The concurrency counter explains repeatable simulated losses.
- Terraform can restore the simulated configuration, cloud state and saved plan after a refresh. Its transcript stays transient. The regular reset, progress import and local data deletion manage the workspace separately from task credit.
- The existing 15 labs, 23 paths and project catalogue remain available. This release changes practice inside lessons and the Terraform lab. It adds no new project, external account or paid service.
- Development checks passed the locked install, lint, TypeScript, 1,979 unit tests across 279 files and the static preview build. An initial desktop run passed 103 browser checks including all 102 added workshops through completion and a Terraform saved-plan reload. Final-candidate browser validation is recorded separately.
- The first preview passed live checks on the unique Pages URL and the branch alias, including the homepage, sitemap, paths redirect, all ten featured workshop entries and a complete additional workshop. Firefox and Linux WebKit also completed the object workshop locally. A mobile privacy probe verified scratch notes, command history, reload and both Terraform reset behaviours.
- Follow-up testing found that identically named radio groups could interfere when the assignment rehearsal and the original experiment were both mounted. The rehearsal now owns a separate form. A browser regression changes the rehearsal selection and checks that the original selection stays intact.
- Independent technical review and observation of real beginners remain pending. The next content task is a learner walkthrough of the coding sequence and a later workshop.

## 2026-12-11 Full QA audit follow-up

- Learn and Visual Learning now show the same ten gated workshops before the rest of the interactive catalogue. The eight additional lessons exercised by the audit retain their diagrams and simulators, with new prediction scenarios, feedback for each choice and plain-language glossaries. Basic objects and data structures come before asynchronous programming and threading in the recommended order.
- Terraform drift task credit reflects the simulated cloud immediately after applying a fix. Assignment checklist items are self-reported and use the existing local checklist storage, separate from existing lesson section credit. The quiz displays its recorded best score and attempt count.
- Zoomed diagrams support pointer dragging, native touch scrolling and keyboard panning. Fixed the variable label, connection pool counts, async wait wording, blank configuration headings, duplicated multi-select instructions and representative mobile hit targets from the audit.
- Lint, strict type checking, and all 1,975 unit tests passed. The final static build produced 296 pages and a 4.1 MiB offline download. The targeted desktop and mobile Chromium runs had 278 passing checks and 122 viewport skips, including all 112 lesson routes, both complete Terraform paths and the opt-in offline download. Firefox and Linux WebKit passed spot checks for workshop discovery, prediction feedback, local assignment progress, keyboard panning, immediate Terraform drift credit and an English question answered in Telugu.
- External technical review, physical-device and manual screen-reader testing, and independent observation of first-time learners remain open. Real on-device AI model quality is outside this audit retest.

## 2026-12-11 Beginner visual learning

- Redesigned ten lessons around See, Predict, Interact, Understand, Practise, Break, Fix and Validate. Find them at the top of Learn. Topics include variables, loops, web requests, APIs, SQL joins, Docker, Kubernetes, CI releases, RAG and inference serving.
- Added a local Python-subset interpreter that executes short programs and shows active lines, variables, loop iterations, output and errors. It has no host execution, modules or network access.
- The eight non-code workshops use domain-specific environments and reuse existing simulation functions where available. The original diagrams, exercises, section URLs, quizzes and saved progress remain accessible.
- The rest of the catalogue now has guided links to lesson-specific diagrams, experiments and failures. Model-based panels show changes between input choices. Long explanations, commands, troubleshooting tables and interviews open on demand. Labs have technology-specific starter actions, and every career roadmap has a clickable milestone map.
- Workshop narration uses an optional local voice and synchronized captions. Real novice learning outcomes still need observation with first-time learners.
- Lint and strict type checking passed. All 1,973 unit tests passed across 278 files. The broader desktop and mobile Chromium regression passed 177 of 180 cases with three existing viewport skips, including a route check for all 112 complete lesson structures.
- The final static build produced 296 pages and a 4.1 MiB offline download. All 44 workshop and narration checks passed on that build in desktop and mobile Chromium.

## 2026-12-10 Inference Engineering

- Added the four-step checklist and foundations at `/career-paths/inference-engineering`, linked from AI Engineer and Machine Learning Engineer.
- Published the animated LLM inference serving lesson, the four-task inference benchmark lab, one portfolio project, one interview set and a serving-specific assessment. The catalogue now has 23 careers, 112 lessons and 15 labs.
- The lesson and lab share a local deterministic model, including a waiting queue, prefill, decode, request outcomes, and peak reserved GPU memory. The simulated 512-token steady fixture completed 12 of 12 requests in each mode. Switching from serial to continuous scheduling changed p95 TTFT from 4,020 to 80 ms and output throughput from 45.0 to 117.1 tokens/s. The long-prompt burst exposed four queue rejections in 20 requests after the separate INT8 startup recovery.
- Added an optional Python standard-library starter for an existing local Ollama model. Synthetic stream, error and percentile tests passed. Real GPU performance and model quality were outside this simulated benchmark.
- Lint and type checking passed. All 1,962 unit tests passed across 277 files. The scoped desktop and mobile Chromium run passed 21 checks with one existing desktop-only SEO check skipped on mobile. The static build includes all six new learning URLs and 292 sitemap entries. Each official reference linked from the new lesson returned HTTP 200.

## 2026-12-09 retest report

- Corrected headings on Assessments, Comparisons, Interviews, Projects and Workplace.
- The API lab returns HTTP 401 before looking up an unauthenticated order. Its regression check requires a passing assertion against a DELETE request without a token. The Linux lab enforces SIGTERM before SIGKILL for its stuck process. The Terraform lab accepts only the AMIs in its fixture and verifies a replacement with the patched image.
- Revised 79 questions while retaining question IDs and correct option indexes. Among 544 single-answer lesson questions, a longest-answer guess with equal weight for ties scored 26.0%, down from 40.3%. Tests also check six draws per assessment and verify that omitting any required clue keeps each of the 32 incident diagnoses locked.
- Replaced the Linux permissions link with GNU Coreutils and removed the dead boundary-value-analysis link in favor of the syllabus already cited. The link audit found 352 accessible URLs, zero confirmed missing and five unverified by the automated client. It also ran the GNU replacement separately and received HTTP 200.
- The Wrangler preview uses its stable branch alias in canonical and Open Graph metadata and in the sitemap. See DEPLOYMENT.md for this preview-specific build configuration.
- Validation passed: locked dependency install, lint, type check, 1,945 unit tests in 275 files, and the static build. All 286 sitemap routes passed static heading, canonical and Open Graph checks. The full desktop and mobile Chromium suite ran 2,076 cases with 1,941 passed and 135 skipped. All 22 targeted retest cases passed. Independent content review, real-device checks and manual screen-reader testing remain pending.

## Prerequisite audit

- Software QA is the starting point for beginners. Its three manual milestones
  cover requirements and cases, a hands-on checkout check and defect report,
  and a smoke/regression release summary. Completing that checklist also
  completes the first milestone in QA Automation.
- QA Automation now starts with manual testing before coding. The standalone
  lesson sequence puts test design before API automation, and Playwright
  basics before flaky-test diagnosis.
- All 22 careers show linked preparation. All 17 technology pages use the
  checked lesson sequence for their 111 lesson cards and link the foundations
  for their first lesson. Empty planned sections are hidden.
- The optional offline download covers the consolidated study and practice
  pages. It excludes the optional AI runtime and model.
- Validation passed: lint, type check, all 1,939 unit tests across 275 files,
  and the build of 290 pages. Playwright passed 71 checks with 13 skips, including
  all 17 technology entry pages and the manual-QA handoff at both widths. The
  offline snapshot is 3.9 MiB. An earlier run picked up the previous generated
  career catalogue while source data was changing; the final clean run passed.

## Fresher roadmaps and Learning Help

The work started from `8acd59a`, with the existing 111 lessons and 14 labs.
All 22 career pages now begin with ordered, locally saved milestones. Each
links to lessons and practice, explains what to produce, and gives a finish
condition. The detailed skill graph remains available. AI Engineering starts
with Python and a runnable synthetic ticket script. Networking and Cloud
Engineering have separate, cross-linked guides with no-account practice.
Sources appear on the guided pages and in the linked lesson references.

Learning Help uses English, Telugu, Hindi, or Tenglish study notes against
published material. Optional AI uses a pinned, Apache-2.0 Qwen3 0.6B model
and MIT-licensed Wllama 4.0.0. The hosted site only serves static assets.
The model download is opt-in, about 650 MB with the Wasm runtime. Inference
runs in a worker on the learner's device. The default study notes and the
rest of TechVisual need neither the model nor a third-party connection.

A Chromium smoke test downloaded the model under the generated Cloudflare
worker policy, exercised all four selected languages, and removed the cached
model. The English output varied in quality, the Telugu sample was awkward,
the Hindi answer was cut short, and the Tenglish sample repeated the prompt.
Generated explanations stay labelled and keep their sourced note available.
The help page falls back on mismatched scripts, truncated or echoed replies,
timeouts and generation errors. Human language-quality review and device
performance benchmarks remain pending.

- Vitest passed 1,899 tests across 270 files in the all-unit run. Changes
  made after that run were covered by focused unit and browser checks.
- A 324-case Chromium regression run passed 190 cases with 133 skips and
  one keyboard test timing failure. It rendered all 111 lessons at both
  viewport sizes. The skip-link test now waits for the link to mount before
  pressing Tab. The rebuilt focused run passed 13 checks, including the
  desktop keyboard check and model fallback, with one mobile keyboard skip.
- Final lint, typecheck and build passed. The final 49 focused unit checks
  passed. The build produced 287 static pages, 283 of them indexable.
- Focused Firefox and WebKit runs passed all eight executed checks at
  375 px. Four Chromium-specific worker tests were skipped as designed.
- The Python starter produced expected counts for sample, empty and
  unknown-priority inputs. Official links on the detailed paths were
  checked, and one unavailable link was replaced with the original RAG
  paper. A runtime dependency audit reported zero advisories.

## Visual learning redesign (2026-12-07)
- Audio: narration controls removed; code isolated in `src/disabled/narration/`;
  old preferences removed and speech cancelled on start-up and every route change (D-017).
- Every step shows what moves, what changes (one line per component), why it
  happens and what comes next (`src/engine/explain.ts`).
- Simple view ("Explain like I am new") and technical view with a toggle on all
  33 lessons (D-019); simple view opens first.
- Reference lessons: Kubernetes self-healing (restaurant analogy, desired vs
  actual state, break-it controls with restart counts), RAG (open-book exam,
  indexing vs query time, stale index and no-retrieval steps, synthetic data
  labelled), API testing (in-browser request builder sending real requests to
  an in-page mock API with auth, validation and status codes).
- Layout test for every simple and technical diagram, wide and phone; ten
  technical diagrams were re-laid out to pass it.

## Codex branch consolidation (2026-12-08)
- Fetched `codex/techvisual-import` (FETCH_HEAD `4be7429`, 4 commits on the
  shared base `f7bcaf9`) and merged it into `8acd59a` with a real merge commit,
  so both histories are preserved. The 44 conflicts (routing, storage, static
  build, docs) were resolved to this branch's architecture. Codex's parallel
  app under `src/learning/` (own routes, storage key, i18n pages and docs) was
  not brought in; lesson URLs, curriculum, career paths, labs, navigation and
  saved progress (`techvisual.progress.v2`) are unchanged.
- Ported features, each integrated with the existing engines:
  1. Opt-in offline download on My Learning (service worker generated at build;
     app shell, all script/style chunks and starter files, 3.7 MiB; remove
     unregisters it and deletes the cache; progress untouched).
  2. Runnable checkout projects at `/projects/checkout-api-contract`,
     `/projects/checkout-browser-automation` and
     `/projects/checkout-release-evidence`: seeded quantity defect, flaky
     quote diagnosis, a real timer-driven fixture the downloadable Playwright
     specs target, four starter files and a Markdown release evidence report.
  3. Guided rollout in the canary releases lesson: promotion needs a fresh
     observation labelled with the candidate version at the current stage;
     rollback at any stage.
  4. Repair stage for the six Kubernetes scenarios on the existing routes and
     progress engine: actions change the simulated deployment, a change makes
     the last check stale, and only a fresh healthy check solves the incident.
- Kept from Codex verbatim: the canary rollout model, the checkout and
  release-readiness models with their unit tests, the starter files (readiness
  spec now targets `/projects/checkout-browser-automation`), the offline worker
  (rewritten for this app's shell) and the `subtotal` refactor in the API
  testing lesson.

## Existing functionality retained
- Diagram/animation engine, lesson kit, 12 lesson simulations (narration kept but disabled).
- Prerendered HTML, sitemap, robots, OG images, strict CSP via `_headers`.
- Safe storage; v1 progress migrates to v2 automatically.
- Old `/en/...` and `/te/...` URLs 301 to the new paths.

## Changes implemented (platform build)
- Shell: language-free routes, 15-item navigation, theme, search, bookmarks.
- Progress v2: sections, quiz scores, lab tasks, incidents, checklists,
  assessment attempts, bookmarks, recents, activity days; derived XP, levels,
  streaks, badges; export, import (validated) and delete-all.
- 22 career paths with roadmap engine, all with full guidance, an interview set and a path assessment (5 featured on the home page).
- Lessons upgraded to the 20-part structure (LESSON_SCHEMA.md).
- Terminal engine; 14 labs on a shared lab framework.
- Diagram speed (0.5–2×), zoom (1–3×) with panning, and full screen.
- Declarative ModelLesson kit; 12 new lessons built on it.
- Scenario engine and 32 incidents.
- 10 comparisons; 22 interview sets (5 or 6 questions each, rubrics);
  24 assessments with weak-area analysis; 13 projects (3 runnable in the browser); 8 workplace tickets.
- My Learning dashboard; About, Privacy and Sponsors pages.
- 28 required docs; 6 catalogue docs generated from data and tested.

## Completed lessons
111 (all with the full 20-part structure): the 33 built before the QA
rounds plus 63 added to fill the planned curriculum (QA TV-006,
TV-026, TV-027) and 15 that cover the last untaught roadmap skills.
CURRICULUM.md lists them all. No lessons remain planned.
Technical review by a person: pending.

## Completed labs
14: Kubernetes cluster, networking, Kafka, database, API testing, AI evaluation,
Linux server, Docker, Git, web security, Terraform, incident response, UI test
automation, machine learning. None planned. Every career path has at least one lab.

## Completed projects
13 projects published (PROJECT_CATALOGUE.md): 10 briefs with checklists and
3 runnable checkout projects with in-browser workbenches and starter files.
TechVisual does not grade code written outside the site.

## Test results (real runs, 2026-12-09, Codex consolidation)
- Lint (`eslint .`): clean. Typecheck (`tsc -b --noEmit`): clean.
- Unit tests (`vitest run`): 1889 passed (1889), 272 files.
- Production build: 289 pages (286 indexable); offline download 300 files, 3.7 MiB.
- Playwright, full suite, desktop + 375px mobile: 1883 passed, 135 skipped
  (by design), 0 failed, in 29.6 min. Includes `e2e/integration.spec.ts`
  (Kubernetes repair, canary guided rollout, the three checkout projects,
  offline download reload and removal) and the existing core journeys.

## Earlier test results (2026-12-08, 14 labs)
- `npm run lint`: clean. `npm run typecheck`: clean. `npm run build`: 286 pages prerendered.
- `npx vitest run`: 1870 passed (1870), 268 files. Each new lab has a unit
  test that plays a full walkthrough and checks every task completes.
- Playwright (desktop + 375px mobile, axe) for labs, terminal labs (a browser
  walkthrough of each new lab), shell, SEO, My Learning, offline, security
  headers, dark mode and interviews: 239 passed, 133 skipped by design. A full
  Playwright run was not repeated.

## Earlier test results (2026-12-08, 111 lessons, all 22 paths full)
- `npm run lint`: clean. `npm run typecheck`: clean. `npm run build`: 278 pages prerendered.
- `npx vitest run`: 1810 passed (1810), 260 files.
- Playwright (desktop + 375px mobile, axe) for the 15 new lessons: 225 passed,
  15 skipped by design. Shell, interviews, assessments and SEO specs: 154
  passed, 120 skipped by design. A full Playwright run was not repeated.
- Reference links of the 15 new lessons checked with Firecrawl: one page that
  only said "moved" was dropped and five redirecting links were updated.

## Earlier test results (2026-12-08, 96 lessons, all planned lessons built)
- `npm run lint`: clean. `npm run typecheck`: clean.
- `npx vitest run`: 1579 passed (1579), 230 files.
- `npx playwright test --trace off` (desktop + 375px mobile, axe), full run:
  1627 passed, 2 failed, 119 skipped by design (26.7 min). Both failures were
  the "every lesson renders" test timing out at 90 s on the last lesson: it
  loads all 96 lessons in one test. Its budget now scales with the lesson
  count; re-ran it on desktop and mobile: 2 passed (1.8 min).
- Reference links of the 21 lessons in batches B10-B13 spot-checked (21
  deep links): all resolve; three redirected pages updated to their current URLs.

## Earlier test results (2026-12-08, 38 lessons)
- `npm run lint`: clean. `npm run typecheck`: clean.
- `npx vitest run`: 867 passed (867), 114 files.
- `npx playwright test --trace off` (desktop + 375px mobile, axe), full run:
  759 passed, 0 failed, 61 skipped by design (11.5 min).

## Earlier test results (2026-12-07, visual learning redesign)
- `npm run lint`: clean. `npm run typecheck`: clean.
- `npx vitest run`: 769 passed (769), 100 files (includes 67 layout checks).
- `npx playwright test --trace off` (desktop + 375px mobile, axe), full run:
  654 passed, 0 failed, 56 skipped by design (8.4 min).
- Width check (scripted, Chromium): home, 6 lessons and My Learning at 320,
  375, 390, 768, 1024 and 1440 px: 48 of 48 with no horizontal scroll and no
  page errors.

## Earlier test results (2026-12-06, 33 lessons)
- `npm run lint`: clean. `npm run typecheck`: clean.
- `npx vitest run`: 652 passed (652), 96 files, including the catalogue-docs checks.
- `npx playwright test --trace off` (desktop + 375px mobile, axe), full run:
  573 passed, 7 failed, 56 skipped by design. Six failures were SEO checks for
  OG images generated after that build started; one was a real 13px mobile
  overflow (long code in quiz options). Fixed with quiz wrapping CSS, then
  re-ran `e2e/seo.spec.ts` and `e2e/model-lessons.spec.ts`: 302 passed, 0 failed.

## Pending tasks
- Lighthouse pass on new page types; manual screen-reader pass.

## Known defects
None open. See KNOWN_LIMITATIONS.md for scope limits.

## Current blockers (owner decisions)
- Enable Cloudflare Web Analytics (external account change; ANALYTICS_SETUP.md).
- Confirm AppDoctor and CareerKit URLs before they are linked.

## Next implementation task

Test typing, editing and submitting multi-part commands on physical Android and iOS keyboards. Observe first-time learners attempting the coding sequence and a later guided workshop independently. Record where they get stuck, whether they can explain their repair, and which technical illustrations need more detail.
Independent technical review and real-device checks remain open.
