# TechVisual — Changelog

## 2026-12-28 · Console output and 404 search

- The JavaScript and TypeScript editors print several comma-separated values on one line. A missing comma now gets its own hint.
- Visitors can search from the missing-page screen with Enter or the Search button. The search term stays out of the URL.

## 2026-12-27 · Interrupted downloads in WebKit

- Opening another page while a workshop or course list is loading no longer flashes a download error on the page being left. If you return to that page, TechVisual retries the interrupted component once. A real download failure still offers Try again.

## 2026-12-27 · Finding a starting point · released in 13c925f

- A missing page now offers beginner roadmaps for software QA, frontend development and data analysis. The three paths also work as links before the app starts.
- LLM Evaluation now includes test case design, evaluating LLM applications and the AI agent loop in the first five lessons. The 14 labs remain unchanged. The five lessons, 14 labs, 14 checks, case and project count as 35 tasks. Existing work is retained. A previously complete track may reopen until the three newly required lessons are complete.
- My Learning, Help and Search keep their existing noindex policy. A regression test now explicitly checks all three sitemap exclusions.

## 2026-12-27 · First-time learner fixes · local only

- Python practice now distinguishes true division, floor division, division by zero and missing indentation. JavaScript and TypeScript display fractional results, Infinity and NaN.
- The five programming courses link to the next numbered lesson at the bottom. Phone users see the current step on the closed outline and can jump straight to the editor. Python Step 2 keeps compiler details optional.
- Try INNER and LEFT JOIN with customer data or stage and commit an edit inside the matching lesson. Branching and indexing remain available separately. The database terminal explains what is missing from `SELECT FROM;`.
- Choose a career path by a task you want to try. Frontend Step 1 has a short HTML and CSS writing exercise with a safe preview. The QA guide explains development, testing and sample data terms before practice.
- The 12 investigation cases include difficulty, terminology, clues and separate explanations of the cause and response. LLM Evaluation has optional preparation. Filter interviews by difficulty and practise behavioural answers using lab experience.
- The header explains empty search results. Keyboard and mobile navigation avoid the logo and trailing separators. Each lesson has one unavailable-voice hint. Shortcuts open the specialization and case directories, and the missing-page screen offers more ways back.
- The install manifest and icons are included in the optional offline download. Existing progress keys, public lesson URLs and indexing rules are unchanged.

## 2026-12-23 · Smaller offline download · preview candidate

- The offline download now takes about 3 MB of storage instead of 8 MB, with every lesson still included. An existing download is replaced automatically.

## 2026-12-23 · Numbered steps on every technology course · in production

- All 21 technology courses show Step 1, Step 2 and so on, with total time, steps completed and one Start button.
- Lessons go from easier to harder. AI begins with a beginner lesson. Background from other courses appears before the step that needs it.
- JavaScript teaches DOM events before event bubbling, and the call stack before the event loop.

## 2026-12-23 · Print several values in Python · in production

- The Python practice editor runs `print("Total", total)` with any number of values, and `print()` for a blank line. If you forget a comma, it tells you where.

## 2026-12-22 · Clear steps on every career path · preview candidate

- Every career path lists its topics as numbered steps, such as Linux, Git, Docker and Kubernetes for DevOps. Each step shows what you will do, how many activities it has and how long they take.
- Lessons that were hidden in the skill map appear as extras in the matching step.
- The rest of the page, including the job, badge, tools, portfolio and interviews, is in **More about this path** below the steps.
- Home shows new visitors where to start. The first Linux lesson explains the terminal and its basic commands.
- Your saved progress, links and percentages stay the same.

## 2026-12-22 · Safer progress and f-strings · preview candidate

- Python checkout practice stays saved when an older copy of TechVisual is open in another tab, or is opened later from an offline download. Practice that an older tab removed comes back if the browser still holds the recovery copy.
- Use f-strings in the Python practice editor. `print(f"Hi {name}")` works, with simple calculations and formats such as `:03d`, `:>5`, `:,` and `:.2f`. If a form is not supported yet, the editor says so.
- From this version on, an open tab keeps progress that a newer version adds. Existing backups still import.

## 2026-12-22 · Python checkout practice · preview candidate

- Start **Build a checkout** from Python. Write code for eight shop problems, test different orders, step through a failed run and compare your explanation with a worked answer. Try another version after 24 hours.
- Check **My Learning** for first passes, use of hints or examples, and follow-ups. Use **Save draft** to resume code on this device. Existing grades and course requirements stay the same.
- Run your own sales through a simulated register, investigate a missing confirmation and download an optional Python and SQLite portfolio assignment with ten tests.
- Use nested Python conditions for checks such as applying a coupon only after confirming stock. The phone editor has an indentation button in exercises that need it.

## 2026-12-22 · Python practice and Help

Released [9d5a511](https://github.com/madhukambampati/annapurna-app/commit/9d5a51170dedc217f2462bb3f99145e760fe139a) to [TechVisual](https://techvisual.pages.dev/programming/python?unit=editor) in Cloudflare production deployment 0f2aede7. All six live Python tests passed. Desktop and phone-size checks matched the preview for 52 editor cases and 17 Help responses.

- Run conditions with True, False and None, stop a loop with break and see why an endless loop stops after 160 steps. Python accepts lowercase names that you defined yourself. For an unknown name, the editor now checks capitalization and nearby names before suggesting quotes.
- Ask “whats a dictonary”, “what is a fuction” or “what is a typeerror”. Help opens the matching exercise. The new TypeError answer explains how to add two tickets to a count received as text in English, Telugu, Hindi and Tenglish.
- All 370 terminating programs in the comparison matched Python 3.12.14. In the four other languages, 530 editor traces matched ad57db5. Progress records, URLs, lesson IDs and the backup format are unchanged.

## 2026-12-22 · Programming Help across five courses

Released [ad57db5](https://github.com/madhukambampati/annapurna-app/commit/ad57db59f240cd2b21adc06e09db2bf27887abe2) to [TechVisual](https://techvisual.pages.dev/programming) in Cloudflare production deployment 07410509. All 26 live browser checks passed.

- Kept “Explain this lesson” linked to its original material. Both desktop and phone regression tests passed across five lesson contexts after this correction.

- Open “Ask about” in a course or choose the course in Learning Help. Pick the answer language separately. Java, JavaScript, TypeScript and Rust now have short examples in English, Telugu, Hindi and Tenglish with links to practice.
- The practice editor points out capitalization, misspelled output calls, missing punctuation and common differences between a local computer and the browser exercises. Existing code, course progress and backup formats are unchanged.
- Lint and type checking passed. Local checks passed for 495 focused cases and the overlapping 654 programming cases. All eight new desktop development checks passed after correcting test setup.

## 2026-12-22 · Python Help and editor follow-ups

- Ask how to remove an item, compare a list with a dictionary or understand SyntaxError and NameError. General error guidance now starts with the learner’s own code. Common typing mistakes and more conversational Tenglish questions work in Help.
- The editor points out a different capital letter in an existing name, suggests print for prnt and runs the list examples, including removal of the first matching item.
- Passed lint, type checking, preview build, 428 focused tests and 62 desktop and mobile browser checks.

## 2026-12-22 · Part B · Roadmaps in smaller topics

- Learn web requests and IP addresses before container networking in DevOps. In AI Engineer the test pyramid now follows test design in Step 3. Step 4 keeps retrieval and its project together.
- Moved prerequisites and explicit reviews before practice on 18 paths. Long steps show short groups, the next topic and what can wait for a second pass. Show all keeps the same headings. All original tasks and saved keys remain available.
- Checked all 30 paths, 110 steps and 739 activity placements at 375 and 1440 px and restored a 2c95d5d backup in both layouts. Lint, type checking, 204 focused tests and build passed. Local Playwright results were 196 passed. Part A passed all seven CI jobs.

## 2026-12-22 · Part A · Help when code gets stuck

- Ask how to read an error, append to a list, compare a list with a tuple, create a Python object or check the text of a Java String. Help accounts for word order, common spelling mistakes and the language named in a question.
- Revised everyday Telugu and Tenglish answers. Help now avoids filling empty space with unrelated recommendations.
- The Python practice editor explains capital letters in calls and block headers, with the correct lowercase spelling. Existing names and text inside quotes still work.
- Local checks passed for 363 focused tests, 50 desktop and phone browser tests, lint, types and the preview build.

## 2026-12-22 · Python Help and programming feedback

- Ask about Python basics in Help and practise the answer in the matching course step. The four answer languages cover 16 topics, including lists, dictionaries, error messages and the difference between `break` and `continue`.
- See required activities and optional projects separately on all five courses. Wrong predictions explain the choice before giving a hint. The first-line editor shows how to fix missing quotes and a missing closing parenthesis.
- Begin the AI Engineer, Frontend, DevOps and Cybersecurity paths with one short question. Later milestones retain their activity credit.
- Local verification passed for 831 focused tests, lint, type checking and the preview build. Two early browser failures led to restoring workshop hints. Both passed in the 34-case release-build check. See [progress](PROGRESS.md) for the test breakdown.

## 2026-12-22 · Starting to code and finding the next topic

- Start from the homepage in English or Telugu. Follow numbered concept labels in all five programming courses, then try changing a line in the editor from the opening activity.
- Try two new Python workshops on reading errors and choosing the first matching branch with `elif`. Lists, tuples and sets are now part of the beginner goal.
- Each career path links to relevant optional coding practice with a way back to its milestone. Browse long milestones one subject at a time, or show the full list. AI engineering now introduces machine learning before deployment. UI paths teach programming before components.
- Learning Help distinguishes loops, functions and conditions from the language name and links to matching practice.

## 2026-12-22 · Rust and programming practice

- Learn installation, Cargo, compilation and input before the original Rust modules. Try 27 new workshops including ownership, shared state, native interfaces and WebAssembly.
- Practise with a CLI calculator, guessing game, file reader, contact manager and multithreaded task processor. Download local Cargo checks for each project.
- Keep earlier progress and completion credit. Reject invalid comment delimiters in both new syntax exercises. Contrast absent and zero fees in TypeScript.

## 2026-12-22 · TypeScript

- Start with instructions, setup, comparison with JavaScript, compilation, comments and input. Practise the new topics in 25 guided workshops.
- Try the typed calculator, student records, shopping cart and typed API client projects with downloadable local checks. Keep earlier completion credit and track each new exercise separately.

## 2026-12-22 · JavaScript course preview

- Start with six workshops covering instructions, running Hello World, browser and Node.js tools, execution order, syntax, comments and terminal input.
- Practise with 18 further workshops including block scope, recursion, stepping through a bill, browser events, storage, memory, timing and Web Workers.
- Build five optional command-line projects with downloadable starters, local checks and separate progress. Weather reports use fictional local data.

## 2026-12-22 · Java course preview

- Start with instructions, a first local program, Java tools, compilation, comments and Scanner input.
- Work through 21 more workshops in the four established level groups, including recursion, thread coordination, memory and performance.
- Practise with four local projects for student records, ATM payouts, banking transfers and library returns. Each has a starter, independent test file and optional checklist.

## 2026-12-22 · Python course preview

- Begin with a greeting, execution order, comments and input before the original foundation exercises.
- Explore 18 additional Python workshops in their existing levels. The optional projects cover a calculator, a guessing game, expense tracking, file organisation and a weather API with local data.
- The original 37 activities retain their IDs and relative order. Among 64 activities, five extra project checklists are optional.

## 2026-12-22 · Engineering curriculum preview

[Explore the review build](https://aba2e2c2.techvisual.pages.dev/engineering) at 573feed. Production remains at cfcf4f1.

- Start any of 50 experiments with a guided example. Change inputs independently, reproduce a failure, inspect the trace and validate a repair. The knowledge checks and explanation prompts give separate feedback.
- Explore ten specializations through existing career paths, investigate 12 workplace incidents and review ten portfolio projects. The downloads include 54 checks that run locally with Node.
- Follow links from 61 visual lessons and all 30 original career paths. Thirty-two lesson files received content improvements. Prior checklist requirements and progress remain intact.
- Read the coverage matrix and verification limits in CURRICULUM_AUDIT.md and TEST_RESULTS.md.

## 2026-12-20 · Visitor counter

Released [cfcf4f1](https://github.com/madhukambampati/annapurna-app/commit/cfcf4f14311c76559f1beb6387d2808851b11bc8) to [TechVisual](https://techvisual.pages.dev/) at 04:05 UTC.

- The footer shows browsers active in the past 30 days and five minutes. The linked privacy disclosure explains counting, opt-out and deletion.
- A production-only Pages Function uses a separate D1 database. Polling near the footer does not extend a visit. Learning works when the counter is unavailable.

## 2026-12-17 — First visit, from choosing a career to the first lab

Released [d10a296](https://github.com/madhukambampati/annapurna-app/commit/d10a296ee808b88f326c8c94f6488791f468785d) to [production](https://techvisual.pages.dev/) at 18:07 UTC.

- Find Software QA with everyday phrases like “how to become a software tester”. Help offers a first exercise and career links in English, Telugu, Hindi and Tenglish.
- See the difference between following, studying and bookmarking a path. Read time estimates and progress in the roadmap header.
- Start guided practice immediately after the introduction. Open the reference sections as needed. The requirements lesson now defines refinement and three amigos, and explains each incorrect quiz choice. Passing a quiz no longer asks for a retry.
- Filter the labs by difficulty. Watch the first Linux walkthrough before typing, and learn what the scheduled backup and unsafe deletion commands mean.
- Read larger diagram labels on narrow screens. See the theme change in the home introduction and language cues when opening English lessons from Telugu. Route summaries and the missing-page link are available sooner.
- Kept active diagram nodes highlighted with the SVG halo and outline. Removed a shadow on nested SVG icons that could freeze a scrolled diagram in Chromium.

## 2026-12-17 — Writing code from the first module

Released [866f908](https://github.com/madhukambampati/annapurna-app/commit/866f908113d07d684c5f3633746d6df1406b67d2) to [production](https://techvisual.pages.dev/programming) at 15:53 UTC. The five courses preserve existing progress.

- All five languages now explain syntax before predictions, give feedback for each foundation choice and introduce workshops with stepwise worked examples. The course shows a separate beginner milestone.
- Practise with arrays, loops and small numeric functions in the editor. Python also supports dictionaries. Reopen supported examples in the editor, try four course tasks and solve three optional problems with four input cases each.
- Workshop predictions lock after a correct choice. Guided repairs recognise additional solutions and distinguish an unsupported answer from a known mistake.
- Follow the local setup and preparation steps for each project and download tests. Course assessments now sample the foundations and include two unfamiliar situations. Existing checkpoints and scores are preserved.

## 2026-12-17 — Programming courses

Released [e371fb8](https://github.com/madhukambampati/annapurna-app/commit/e371fb8dd6b923593e0785d3b7be3df0870f4c03) to [production](https://techvisual.pages.dev/programming) at 13:31 UTC. Verified all 142 workshops on desktop and phone layouts and checked that an existing learner could resume offline.

- Search a course outline by concept, follow a recommended sequence, and compare results from two inputs before repairing a bug. Each of the 142 new workshops has an interview prompt and a source link.
- Type short programs, replay variable changes and test solutions against four inputs. Each language includes four tasks, a downloadable portfolio starter and an eight-question assessment with targeted review.
- Continue in My Learning. The 25 existing foundation modules retain their original completion records.

## 2026-12-17 — Resume all terminal labs

Released [b8ed6ca](https://github.com/madhukambampati/annapurna-app/commit/b8ed6ca4aaf26b7e3a64cbd8cd804eec61a13a30) to [production](https://techvisual.pages.dev/labs) at 02:45 UTC. Verified all 15 terminal transcripts, inference comparison after reload and existing Terraform plan migration.

- Resume the other ten terminal labs in the same browser, including the serial benchmark in Inference Serving. Existing Terraform plans still open. Each lab keeps its own recent transcript. Use sample data only.
- Press Tab for command completion during practice and a second time to move focus. Use Ctrl+A and Ctrl+E to move within a command. Empty submissions give feedback.
- Get guidance on unsupported commands and flags. Docker explains when its simulated background option is required.
- Use arrow keys to explore header search suggestions, Enter to open one and Escape to close the list. Help recognises common misspellings in Python variable questions.

## 2026-12-17 — Full lab recovery and terminal feedback

Released [af4cecc](https://github.com/madhukambampati/annapurna-app/commit/af4cecc57cdbddcf3309fb3840bdcf7124f4ad8d) to [production](https://techvisual.pages.dev/labs) at 00:46 UTC. The upgrade preserved previously earned credit and refreshed the offline cache.

- Resume Docker, Linux, SQL and Kubernetes Full labs on the same browser. Git restores correctly after a simulated hard reset. Undo recent commands without losing earned credit.
- Check SQL plans, Linux file-level evidence and Docker image comparisons before marking tasks done. Distinguish limited query results from full matches.
- Review inserted starters before running them. Use Tab completion, editing shortcuts, command help, typo suggestions, wrapping output and larger touch targets. Invalid pastes and unsupported arguments get feedback.
- Display an immediate My Learning loading state and use smaller resource indexes. Improve header search accessibility, programming spellings, Python variable help and singular grammar.

## 2026-12-16 — Manual command practice

Released [1ead6ce](https://github.com/madhukambampati/annapurna-app/commit/1ead6ce54432f7e1cfa76a4da3fda084c7ac184b) to [production](https://techvisual.pages.dev/labs) at 23:13 UTC.

- Added Watch, Guided practice and Challenge to Linux, Git, Docker, Kubernetes and SQL. Full labs and previously earned credit stay available.
- Added state visuals, step-specific feedback, keyboard history, mobile command editing, undo and restart. Ten lessons link to the corresponding exercises.
- Added a lab filter and saved manual completions in My Learning with backup, restore and reset. Corrected swapped Git branch creation flags in the simulator.
- The Linux lab now supports `pwd`. The disk incident distinguishes directory sizes from individual log files. The SQL simulator accepts quoted integer literals and explains negative limits.
- Docker, Git, Terraform, incident response and ML reject unsupported options on the reported commands. Independent full-lab tasks explain their order. Kubernetes maintenance credit requires the other workers to handle the load before reopening the drained worker.
- Clarified Python and JavaScript async behaviour and temperature-zero decoding. Added learning links to the Terraform and Ansible comparison and fixed the singular search result label.

Built from the git history of `techvisual/` (newest first).

## 2026-12-16 — Search privacy, accessibility and loading

- Released [139dc4a](https://github.com/madhukambampati/annapurna-app/commit/139dc4a622ed912ba54218a07255dd9e239c896f) to [TechVisual](https://techvisual.pages.dev/) at 19:26 UTC. Verified all 388 public URLs and the production security headers.

- Search remembers the words in the current tab. The search link shares filters. Header and catalogue search controls have distinct accessible names.
- Roadmap suggestions follow the learner’s current step. Optional skill practice is labelled after the checklist.
- Diagram labels wrap around captions and status details. Sliders expose their units and display the two limits.
- Assessments load question text on Start. Guided lessons load their own workshop and delay the assignment rehearsal until opened.
- My Learning offers a private text download of damaged progress before deletion. Setup walkthroughs include optional CI checks. The page security policy and privacy disclosure now use the same analytics switch.

## 2026-12-16 — Programming exercise feedback

- Released [`03188b7`](https://github.com/madhukambampati/annapurna-app/commit/03188b782c9ec6da1b10b536c21eee1750d709c9) to [TechVisual Programming](https://techvisual.pages.dev/programming) at 16:55 UTC.

- All 25 Fix exercises now explain each incorrect replacement line. The optional hint still explains the original bug.
- Practise now names the target slider setting before asking learners to check the output.

## 2026-12-16 — Programming foundations

- Added a separate language directory and five courses with 25 interactive modules. Explore the current instruction and memory, vary inputs and validate repairs. Courses use local checkpoints and support My Learning, backup and restore.
- Named and enabled keyboard scrolling on wide model tables and reduced cell padding on phones.
- Added Programming to site search, the learning menu, the static catalogue and the offline bundle.

## 2026-12-16 — Data Scientist

- The 30th learning path covers Python, SQL, sampling, cleaning orders, charting, customer churn, experimentation and a portfolio decision report.
- Four visual lessons, a four-task checkout lab, an optional Python starter, a project, eight interview questions and a 15-question assessment use the existing learning and local progress system.
- Added Data Science to topic search and study notes in English, Telugu, Hindi and Tenglish.

## 2026-12-16 — Resume lesson practice

- Home and My Learning can reopen the current workshop step, diagram, practice panel or unfinished lesson quiz. My Learning also lists other recent unfinished drafts.
- Restored Python editors show the saved code and last visible frame without running it. Diagrams reopen paused. Restarting a lesson draft preserves completed sections and XP.
- Updated privacy and backup notices. Lesson drafts stay in this browser and are excluded from exports.

## 2026-12-16 — Optional support

Released [`d55a219`](https://github.com/madhukambampati/annapurna-app/commit/d55a219add480ea376cbbe5c09e46f7b9118720d) on Cloudflare Pages.
The Telugu support heading separates the product name from కి. Two Terraform
lessons now link directly to the HashiCorp moved block reference.

The homepage and [Sponsors](https://techvisual.pages.dev/sponsors) now offer
a voluntary Buy Me a Coffee link and an X contact for sponsor enquiries.
The example enquiry can be copied or selected manually. Learning stays free.
Switching themes with reduced motion keeps text and background colours in sync.

## 2026-12-16 — First production release

[TechVisual](https://techvisual.pages.dev/) launched on Cloudflare Pages from
[`3fe3083`](https://github.com/madhukambampati/annapurna-app/commit/3fe30830525506f9c55e2bf0d63671f731aca584).
The release includes 29 paths, 133 lessons, 45 labs and 20 technology groups.
All 372 sitemap pages use the production canonical origin. Preview links,
utilities and error pages remain excluded from search.

### Navigation and progress

- Lesson and lab transitions replace the previous view during a slow load and keep the tab title current.
- Roadmaps count work across steps, show remaining evidence and celebrate completed paths. Opening activities and checking steps preserve Follow preferences.
- Lesson checklists explain each action and show how to finish after passing the quiz.
- My Learning separates assessment attempts and scores from lesson quizzes. Interview rubric points survive reload and backup.
- Assessment cards support difficulty filters. Submit buttons describe pending answers and Copy controls announce clipboard results.

### Reload, recovery and practice controls

- Git restores the simulated repository and recent terminal history on this device.
  Reset clears the workspace. Start over also clears earned tasks after confirmation.
- Solved incidents reopen with the evidence, fix and prevention steps. Retrying
  requires fresh evidence and preserves the first result.
- My Learning explains damaged progress and preserves recoverable records.
- Search keeps words and validated filters in shareable links. Keep private
  details out of the address. Header submissions clear the header field.
- Linux grants recovery credit when the API starts. Blank terminal submissions
  do nothing. Reset announces its effect and distinguishes previous completion.
- Lesson steps clear the sticky header and indicate horizontal overflow.
  Diagram controls ignore rapid accidental resumes after a pause.

### Prelaunch QA fixes

- Protected restores and deletion against storage failures. Added an export
  warning when a save fails. Kept earlier best scores after 100 attempts.
- Kept search text local and added pagination, clearer empty results,
  prerequisite-aware recommendations, project estimates and fresh retries.
- Corrected Kubernetes repair, terminal results and task credit. Workshops
  check final outcomes and Python execution. Cached addresses skip DNS.
- Separated predictions from quiz items. Restored numbers and units to
  sliders, separated concurrent diagram captions and wrapped mobile hints.
- Updated three reference links and prioritized visible home artwork.

See [QA fixes](QA_FIXES.md) for individual verification steps.

### Round 10 usability fixes

- Added an opt-in Telugu homepage and web request demo. The language choice
  stays in this browser. The Telugu Help link opens with Telugu selected.
- Named both search regions for screen readers. Help now distinguishes
  suggested starting points from question matches and lesson context.
- Added a solo pull request simulation, an optional local Git rehearsal and
  explicit instructions for an optional hosted check. Docker and Kubernetes
  exercises now offer Windows, macOS and Linux setup instructions. The
  assignment shortcut returns learners to their own setup guide.

### Round 8 owner decisions

- Applied the Deep Navy, Teal and Amber palette to navigation, lessons, roadmaps and lab surfaces. The starting step, primary action and social cards now share the same visual identity. Light and dark controls use different teal shades to preserve contrast.
- Kept preview pages out of search with matching robots instructions in the initial HTML and after navigation. Preserved the 372 public sitemap entries for launch and excluded utility pages in all environments.

### Round 8 learning and reliability fixes

- Corrected 26 teaching issues, including the Python withdrawal bug and the Git staging quiz. Added definitions before predictions and a visible internal review label.
- Added spelling suggestions, three Help links on a miss, optional setup guides for every lesson and project, a device speech fallback and explicit playback after a reload.
- Updated the tagline and all share images, clarified the three shared lessons and course badges, and enlarged compact controls. Guided lab credit waits for the completed animation.
- Added an initial readable explanation, external cacheable CSS, responsive lazy media and tests that delay application loading. See [Round 8](ROUND8.md) for scope and evidence.

### 2026-12-13 Computer Science courses

- Choose **Data Structures**, **Algorithms** or **Quantum Computing** from the homepage, the path finder or Explore Technologies. Each course has a five-step roadmap, a lab, a portfolio project, interview practice and a 15-question assessment.
- Try 16 new guided workshops. Watch values move through an array, trace search routes and compare expected quantum measurements with the outcomes observed in a simulation.
- Insert and delete records, restore a heap, repair binary search and measure circuits in three new browser labs. Download optional Python starters for ticket scheduling, order lookup and paired measurements.
- Keep the original Programming links and saved activity when taking stacks and queues, linked lists and hashing as part of Data Structures.

### 2026-12-13 QA Automation path retest

- Read or listen to key terms before the first workshop on all 117 lessons. In 18 tool lessons, open **Try it here or set up locally** to pick a browser activity or follow the optional setup checklist. Use the Windows or macOS/Linux commands in the Python guides.
- See how two names can refer to the same Python value, how a discount works in whole cents, how Git reset moves a branch, and why a page can display text while an image is loading. Updated the shell examples, references, API quiz and request counts.
- Apply the foreign key rule and retry receipt 104 in the SQL workshop. The mock users API now returns a conflict for duplicate email addresses, including updates that would conflict with another user.
- Continue forward after each quiz. Roadmap and topic resume still find unfinished work. Manual QA comes before automation and test design leads to the defect lifecycle.
- The request and sales dashboards fit narrow screens. Learning Help checks which model files actually exist and handles cancellation while a download is finishing. Navigation uses a compact lab list and loads the requested lesson text and simulation in parallel.

### 2026-12-13 Beginner introductions

- Open any of the 117 lessons to read the meaning, purpose and a familiar example. Try a second question and reveal the reasoning without affecting your score.
- Open and resolve simulated support tickets. Follow the same variable into a Python exercise, then check understanding with a separate order count.
- Find plain-language explanations on 17 topic pages, in 87 roadmap steps across 26 careers, and at the start of 42 labs.
- Use an on-device English voice when available or ask Learning Help for a simpler explanation. Direct workshop links and pages loaded without JavaScript include the same starting material.
- Corrected examples involving Python and JavaScript, SQL joins, Git merges, Linux services and memory, Kafka, Kubernetes, AI, cloud networking and other lesson details. Replaced a cloud provisioning assignment with a browser exercise.

### 2026-12-13 Interactive maps, request tracing and lab comparisons

- Fixed a brief drop in text contrast when switching between light and dark themes.
- Inspect a browser, server and database on the homepage. Follow a page request, take the server offline and restore it. Pause the motion or use the device’s reduced motion setting.
- Search careers by role or tool. Use a numbered map to open a milestone or continue from the first unfinished task.
- Identify lessons and labs by illustrated scenes. Scrub through a lesson animation, pause a packet mid-flight or change speed without losing the remaining reading time.
- Inspect visual feedback in the 27 guided labs. In the 23 with a Run example button, compare the latest two results without rerunning or changing the controls.
- Refreshed navigation, mobile layouts, keyboard search (Ctrl or Command + K), typography and both themes. Fonts and artwork ship with the site.



### 2026-12-13 Follow-up to preview 418716dd

- Added beginner lessons, interactive simulations and 15-question assessments for Selenium, Cypress, Jenkins, Spark and Power BI. Linked each to related career milestones.
- Expanded AWS, Azure and ETL testing assessments from five questions to 15 each. Named the two cloud tracks after their introductory storage exercises.
- Added answers to basic technology questions in English, Telugu, Hindi and Tenglish. Learning Help can also show an English passage from a relevant lesson without downloading a model.
- Fixed career page landmarks, clarified lab instructions and failed attempts, and tightened Linux terminal and simulated shop API validation.
- Reduced startup downloads through route-specific preloading, a smaller roadmap index and a separate home catalogue.

### 2026-12-12 Career coverage audit

- Changed coverage labels and identified the tool lists as industry examples. Added explicit practice links to the guided sequence for each audited skill.
- Expanded 20 lessons and added 22 guided labs, including a keyboard-operated checkout, an order API, grouped sales analysis and request tracing. Each has observed checks, hints and a source.
- Added introductory ETL Testing, AWS and Azure paths with role questions, interview practice and assessments. No cloud account or paid service is used.

### 2026-12-11 Guided learning and interface update

- Added a four-action network simulation, two beginner entry points and interest filters for all 23 paths.
- Added job questions, milestone timelines, estimated study time, linked criteria and an editable Python ticket exercise.
- Aligned lesson and lab guidance, saved recommendations, topic foundations, activity history and roadmap progress.
- Updated light and dark themes, workshop stages, feedback and mobile navigation.

- Add complete guided workshops to the other 102 published lessons. Learners predict an outcome, run the technology-specific simulation, demonstrate a fault, verify a repair and solve a transfer case.
- Add a coding foundations sequence, named remaining lesson parts, assignment rehearsals, targeted feedback and a first-lab starting point. Reloading Terraform preserves the simulated workspace and saved plan.

- Feature the same guided workshops in Learn and Visual Learning. Add distinct prediction questions with explanations and glossaries to the eight interactive lessons covered by the December 11 audit.
- Award Terraform drift task credit from the simulated cloud state. Add keyboard and pointer panning to zoomed diagrams, larger mobile link targets, locally saved assignment checklists, and visible saved quiz scores.
- Clarify the variable-label example, cap leaked connections at pool capacity, distinguish sequential and overlapping waits, and deduplicate quiz instructions and empty code headings.

- Add ten beginner visual workshops, a line-by-line Python workspace, and guided See-to-Validate navigation throughout the catalogue. Keep the existing lesson material in place with expandable technical sections and add opt-in workshop narration.
- Add one-click practice for the simulated labs and a visual milestone map for career roadmaps.

- Add the Inference Engineering specialization with a four-step roadmap, an animated model-serving lesson, a browser benchmarking lab, a portfolio project with an optional localhost Python starter, and dedicated interview and assessment practice.

- Restore level-two headings in five catalogues so keyboard and assistive-technology navigation follows the page hierarchy (TV-012).
- Check authentication before order lookup in the API lab, require a graceful Linux signal before forced termination, and validate Terraform images against the simulated inventory (TV-025, TV-030, TV-031).
- Edit 79 quiz questions to reduce answer-length cues in lessons and assessment draws, and verify that a single missing clue still keeps incident choices locked (TV-001, TV-002).
- Replace the broken Linux permissions reference, retain the official ISTQB syllabus for boundary value analysis, and add a link check to CI (TV-029).
- Document the stable Cloudflare branch alias used by this preview's canonical, Open Graph and sitemap URLs (TV-019).

- Start QA Automation with the Software QA manual checklist and carry completion forward to SDET.
- Add prerequisite links to all 22 career paths and put the 111 lessons in learning order across all 17 technology pages.

- Add ordered fresher checklists to all 22 careers, with detailed AI, Network, and Cloud guides and a downloadable Python starter.
- Add Learning Help with English, Telugu, Hindi, and Tenglish study notes and optional browser-local AI.

- 2026-12-08 Merge the Codex branch (`codex/techvisual-import`, 4 commits from `f7bcaf9` to `4be7429`) with both histories preserved. Conflicts were resolved to Claude's architecture (routes, storage, progress, curriculum, docs); Codex's parallel `src/learning/` app was not brought in. Its features were ported one at a time:
  - Opt-in offline download on My Learning: a build-generated service worker caches the app shell, every script and style chunk and the starter files (3.7 MiB); saved pages reload offline; "Remove offline download" unregisters it and deletes the cache; progress is untouched.
  - Three runnable checkout projects: API contract tests (in-page workbench with a seeded quantity defect and a `node:test` starter), Playwright browser automation (checkout fixture, flaky quote diagnosis, real timer-driven quote fixture, three downloadable starters incl. a CI workflow) and a release evidence report (simulated matrix, evidence-based decision, Markdown download).
  - Guided rollout in the canary releases lesson: stage gates need a fresh observation labelled with the candidate version; a regression is blocked and rolled back; a healthy candidate is promoted to 100%.
  - Repair stage for the six Kubernetes scenarios: actions change the simulated deployment, any change makes the last check stale, and only a fresh healthy check closes the incident. Rollbacks and removed safety settings count as mitigation.
- 2026-12-08 8 new labs: Linux server, Docker, Git, web security, Terraform, incident response, UI test automation and machine learning. 14 labs in total; every career path now has at least one lab, named in its completion criteria.
- 2026-12-08 Lessons for the 15 roadmap skills that had none (requirements, accessibility, performance testing, browser rendering, components and state, mobile lifecycle, data modelling, routing/VLANs, threat detection, webhooks, architecture decisions, ML training, neural networks, MLOps drift, LLM production cost and latency). Every skill on every career path now has a lesson or lab.
- 2026-12-08 Career paths: full guidance, interview sets and assessments for all 22 paths
- 2026-12-08 changelog
- 2026-12-08 changelog
- 2026-12-08 changelog
- 2026-12-08 changelog
- 2026-12-08 changelog
- 2026-12-08 changelog
- 2026-12-08 changelog
- 2026-12-08 changelog
- 2026-12-08 changelog
- 2026-12-08 Add networking lessons: IP addresses and subnets, TCP and UDP, TLS and HTTPS, reverse proxies and NAT, network troubleshooting (QA TV-006)
- 2026-12-08 Add programming lessons: control flow and functions, exceptions and error handling, asynchronous programming, concurrency and threads (QA TV-006, TV-027)
- 2026-12-08 Add database lessons: transactions and ACID, locks and deadlocks, replication and sharding (QA TV-006)
- 2026-12-08 Add Git lessons: merge conflicts, rebase, cherry-pick and revert, pull request workflows (QA TV-006)
- 2026-12-08 Add Linux lessons: processes and signals, services and system logs, CPU, memory and disk troubleshooting (QA TV-006)
- 2026-12-08 Add second lessons for Linux (users, groups and permissions), Git (branches and merging) and SQL (indexes and query plans) (QA TV-006)
- 2026-12-08 Add first beginner lessons for Linux (filesystem and paths), Git (commits and history) and SQL (tables, keys and joins) (QA TV-006); Docker now builds on the Linux lesson and CI pipelines on the Git lesson
- 2026-12-07 Add beginner lessons "Pods, Deployments and ReplicaSets" and "Variables, types and memory" (QA round 2 TV-026, TV-027)
- 2026-12-07 `1273608` Fix QA round 2 lab defects TV-023, TV-024, TV-025, TV-028: bare sudo answers; Kafka keys task credits --count 2; API auth bug found with any order id; Start the lab over
- 2026-12-07 `1abd318` Fix QA audit TV-013, TV-014, TV-020 to TV-022: lab terminals reject unknown flags; checklists earn no XP; /engine-preview is prerendered (noindex); partial imports are refused; offline navigation shows an error
- 2026-12-07 `704b6b4` Fix search, coverage counts, dark contrast, narrow layouts and small content bugs (QA TV-003 to TV-019)
- 2026-12-07 `47d0b13` Make quiz and incident answers depend on knowledge, not guessing (QA TV-001, TV-002)
- 2026-12-07 `26ab6f0` Put the step caption on the diagram, pace Play by reading time, add optional Read aloud

- 2026-12-07 Record the visual learning redesign in the docs; regression results
- 2026-12-07 `2cbd6fd` Add simple views and step reasons to all lessons; fix technical diagram layouts
- 2026-12-07 `5d3de9a` Redesign RAG and API testing reference lessons; add in-browser request builder
- 2026-12-07 `0b8236b` Disable audio narration; add step facts, simple/technical views; redesign Kubernetes self-healing lesson
- 2026-12-06 Fix mobile overflow from long code in quiz options; record test results
- 2026-12-06 `da12ec0` Add lessons: Playwright and page objects, Services and Ingress, tokenization and embeddings, evaluating LLM applications, MCP, Terraform state and locking
- 2026-12-06 `30268c3` Add lessons: HTTP methods and status codes, IAM, Dockerfiles and image layers; update docs
- 2026-12-06 `7cf562c` Add lessons: guardrails and AI security, CI pipelines, test case design techniques
- 2026-12-06 `4502301` Add lessons: flaky tests, structured output, retries and circuit breakers, regions and zones, HPA
- 2026-12-06 `b51af82` Add lessons: probes, requests and limits; rolling updates; canary releases
- 2026-12-06 `00770a4` Add declarative ModelLesson kit and the Terraform plan and apply lesson
- 2026-12-06 `e1356eb` Fix lint: move zoom constants out of the component file, no setState in effect
- 2026-12-06 `73f1424` Add diagram speed, zoom and full-screen controls
- 2026-12-06 `ec6b018` Add networking, Kafka, database, API testing and AI evaluation labs
- 2026-12-06 `209c99e` Record the preview redeployment of the platform build
- 2026-12-06 `78815f6` Add projects, virtual workplace, generated catalogue docs and policy docs
- 2026-12-06 `14e8b37` Add assessments with weak-area analysis; shuffle answer order
- 2026-12-06 `608d5f5` Add interview preparation with model answers and self-scoring rubrics
- 2026-12-06 `5ed2326` Add My Learning dashboard, comparisons, and about, privacy and sponsors pages
- 2026-12-06 `d9ffe8d` Add troubleshooting: scenario engine, 32 incident scenarios and pages
- 2026-12-06 `fc0b31f` Terminal engine and Kubernetes cluster lab
- 2026-12-06 `cac20d1` Unit tests for progress, gamification, search, quiz, roadmap engines and data integrity
- 2026-12-06 `10942f2` Complete lesson structure for all 12 lessons; move tests to new URLs
- 2026-12-06 `3c009c2` WIP: TechVisual platform shell, catalogue, career paths, progress engine

## Lesson site (previously deployed to the preview as `f7bcaf9`)

- 2026-12-05 `f7bcaf9` Add three AI lessons: LLMs, RAG and the agent loop
- 2026-12-05 `012da7f` Add voice narration with the browser's built-in voices
- 2026-12-05 `cf5081a` Serve the site in English only for now
- 2026-12-04 `a27c64c` Add linked-list lesson and finish programming basics
- 2026-12-04 `e7f679c` Add stack-and-queue lesson; fix Telugu in code blocks
- 2026-12-04 `f1b56ff` Add hashing lesson
- 2026-12-04 `2157d4c` Add programming basics category and classes-and-objects lesson
- 2026-12-04 `c27a82a` TechVisual Phase 5: Cloudflare Pages configuration (not deployed)
- 2026-12-04 `e03d42c` TechVisual Phase 4: home progress, prerendered SEO routes, a11y and performance
- 2026-12-04 `4187263` TechVisual Phase 3: lessons 2–5 on the shared engine
- 2026-12-04 `b7981e9` TechVisual Phase 2: Load Balancing lesson (reference implementation)
- 2026-12-04 `3023a85` TechVisual Phase 1: project setup, lesson engine, i18n, layout, CI
