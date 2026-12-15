# TechVisual audit follow-up, 13 December 2026

This review covers the supplied 14-page report, including rounds 5 and 6, the
first-time learner walkthrough, and the mockups and screenshots in the
appendices. The report tested `index-BCtOt_Gq.js` and `index-DYoPncNt.js`.
Its screenshots and launch recommendation describe those builds. The notes
below distinguish those observations from work on `techvisual/fresher-roadmaps`.

## Round 8

[Round 8 corrections and verification](ROUND8.md) supersedes the earlier observations about guide coverage, search fallback, review labelling and first paint. The earlier reports below describe their own tested builds.

## FresherPath report follow-up

The later `TechVisual_FresherPath_Report.pdf` was checked against preview
`b6d94a2b` at `c524367`. Use these cases to retest the follow-up branch.

| Area | Expected result |
|---|---|
| Glossary and setup | Each lesson has visible terms before the workshop. Open Selenium at `#setup`, switch the operating system, and check that Python commands and expected output are visible. In-browser practice needs no install. |
| Accuracy | Compare Python aliases, signed 32-bit bounds, integer cents, Git reset, shell token expansion, first paint and largest paint. The API quiz names the particular response field being checked. |
| SQL and traffic | Apply the customer number rule, retry receipt 104, see the rejection and continue to Validate. In load balancing, 20 replies and 10 failures account for 30 requests. |
| N-03, N-04 | Cancel during setup. A late success cannot reverse cancellation. Clearing a fresh browser profile reports no saved model. No large model was downloaded during testing. |
| N-05 | Create a mock user, then use the same email. Expect 201 followed by 409 and one stored record. |
| N-10, N-22 | Compare cold mobile visits for the same routes and network settings. Synthetic measurements vary. Keep physical device checks open. |
| N-23, N-24 | Verify the request and sales dashboards at 375 and 1,280 CSS pixels with labelled meters. Retain the earlier exercise feedback fixes. |
| Navigation | Spark, Load Balancing and Control Flow keep forward suggestions across completion. An active career path honours the current milestone. Resume can still pick up unfinished foundations. |
| References and inventory | Check Python wiki, REST Assured and the current TLS 1.3 specification. The sitemap count includes the lab index alongside 42 lab pages. |

## What changed for a new learner

| Finding | What to check in this revision |
|---|---|
| Code appeared before a definition | Open Variables from AI Engineer or a direct workshop link. The definition comes before the support ticket example. Open and resolve tickets, then try the pending orders question. Revealing the answer gives no credit. |
| Unexplained Python controls | The opening instruction introduces Python, memory and assignment. The screen explains what print does, and the editor points to the starting number. Runner limitations are in a disclosure. |
| One line unlocks Predict | Deliberate. The first line establishes the starting value. The next two would give away the prediction. Interact requires the run to finish. The opening instruction now explains the pause. |
| Steep jump after the workshop | A divider introduces the longer reference material. The graded quiz can still require deeper study. The introductory check alone does not complete a lesson. |
| Career warm-up before instruction | The optional job question now invites a guess or a skip. Each Learn step introduces the concept before the task. |
| Completed steps and zero completed resource lists | Each career page explains both counts. A roadmap checkbox records a milestone. The skill map counts a list only after all of its published activities are complete. Existing progress is unchanged. |
| Spoken explanation started with an example | The introduction has an opt-in local reader. First-step narration includes the definition. Speed selection and an unavailable-voice hint remain open. |
| Missing path context in earlier screenshots | The newer journey banner and next-step actions use the chosen career or topic. Test by starting from a roadmap. A visitor arriving from a bare lesson link may have no chosen path. |

## What still needs attention

1. **Search and Help.** The PDF does not provide the original six misspellings or five questions. In independent tests, `kubernetes` returned 19 results. `kubernates`, `doker`, `pyhton`, `selenum`, `netwroking` and `terrafom` each returned zero. Help could answer “What is a variable?” with Terraform advice. This revision maps every published English introductory question to its own lesson and handles common forms of variable, loop, test case and database questions. General typo correction and relevant suggestions for unfamiliar phrasing remain open. Keep suggestions local and let the learner confirm a possible match.
2. **Depth.** Round 5 counted 11 partially covered skill placements across nine paths, with no missing slots. Seven concern cloud networking. The other four concern prompting, neural networks and routing. Check whether each activity teaches the entire skill. For example, the cloud networking skill lists load balancing and identity permissions, yet its direct practice focuses on network layout and access rules. These are the report's judgments. A route check cannot measure mastery.
3. **Clarity and evidence.** The review date and pending external expert review are still shown separately. Bring them together. The product tagline remains as specified by the owner. Avoid claiming an employment outcome or professional validation. The proposed alternative branding, colour scheme and mockup counts are recommendations only.
4. **Navigation and polish.** Career detail pages still lack contextual comparisons. Recheck small touch targets, the sticky timeline, repeated links in Inference Engineering, lab tick timing, import copy, the RAG scores and SQL captions. The abbreviated ticket identifiers in the report do not supply reproduction steps for every older issue.
5. **Release scope.** Preserve preview `noindex`. Cloudflare can add this header independently of generated HTML. Check the actual production headers, canonical origin, social cards and sitemap only for an approved launch. The security policy allows Cloudflare Insights. That allowance alone does not enable analytics. No production, analytics or brand change is part of this review.

## Assessment follow-up

The report completed four of 26 career assessments end to end. On the
updated local build, a fresh 375px Chromium profile submitted all 32
assessments, including all 26 careers. The run selected the first option
for each of 513 questions across 32 draws. Submission stayed disabled
until the final answer. Every result showed explanations, topic counts
matched the displayed marks, and each attempt persisted after reload.
The browser observed no external requests or non-GET requests during
this run. This checks the workflow only. It cannot independently verify
the academic correctness of the question bank or every possible draw.

## What would establish readiness

Repeat complete lesson journeys, check multi-day progress, and verify touch,
keyboard and screen-reader operation on real devices. Check optional
on-device answers separately from written Help.

For a first-time learner test, ask someone who has never programmed to start
from AI Engineer, predict the change to a named value, edit one line and
explain the pending order count without opening the answer. Repeat with a
different learner on a non-programming path. Record which term or control first
requires help. Automated coverage cannot answer that question.

The local build and regression results are in [PROGRESS.md](PROGRESS.md).
