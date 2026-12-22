# Engineering curriculum test record

## Before the change


Baseline production crawl matched all 895 checks with no retries on 2026-12-22. The isolated baseline unit run uses a linked node_modules. The five tutor worker tests failed there and passed in the repository in a focused rerun.

The baseline isolation issue was Vite denying a linked WASM path outside the isolated root. 3,892 of 3,897 tests passed there and the other five passed from the real app. The original release also has a successful CI run 50575575466. Search, inventory and SEO checks passed 119/119 after updating the route assertions. Fourteen targeted browser checks passed on Chromium desktop and mobile after repairing the observed defects. The reference checker reached 467 original lesson URLs, found no confirmed missing pages and could not verify two GNU links and one man7 link (HTTP 503). The dedicated workbench source check reached all 81 URLs.

## First preview · 812da7d

The production build and local lint and type checks passed. The full local test run reported 4,157 passing tests across 419 files. A separate Chromium exercise checked 83 new routes at eight widths, 192 adjustable inputs, 336 concept prompts and 50 failure and repair flows. Twelve incidents were investigated with wrong and correct responses. Ten projects were reviewed with all 30 predictions and 20 downloads. The marker used in private drafts was absent from storage, request data and document titles.

Cloudflare preview 1366482b served 471 public pages, four private pages, 511 matching assets, 27 redirects and the unknown-page check. All 1,014 checks passed. A separate branch-alias sample passed ten checks. On the immutable preview, Chromium verified all 50 lab repairs, 105 correct answers and 210 wrong-option explanations. All 100 lab and check credits survived navigation and reload. Production remained on cfcf4f1.

## Follow-up

The first preview predates the beginner walkthroughs, the 124 decisions and the expanded starter tests. The expanded manifest passed 78 focused Vitest checks. The ten downloads passed their 54 reference assertions and rejected all ten deliberately incomplete solutions. Keep release evidence separate by commit.

The enhanced static build uses 514 offline files and fits within the 8 MiB learning budget at 7.4 MiB. Eight targeted Playwright tests passed on desktop and mobile Chromium. A new exercise was operated by keyboard and checked with axe. The man7 reference responded to a second direct check. The two GNU links still returned HTTP 503 from this environment.

## Review build · 573feed · 22 December 2026

[Immutable Cloudflare preview](https://aba2e2c2.techvisual.pages.dev/engineering) · [branch alias](https://techvisual-fresher-roadmaps.techvisual.pages.dev/engineering) · [source](https://github.com/madhukambampati/annapurna-app/commit/573feed5a264e97e833b23d9bb0fe167e8b07473)

The production build generated 475 pages. The preview used the noindex preview configuration, entry index-DKLcKL4W.js and 1,136 files. Cloudflare production stayed at cfcf4f1. Production deployment is on hold for owner approval.

- [GitHub Actions run 50960021596](https://github.com/madhukambampati/annapurna-app/actions/runs/50960021596) passed all seven jobs at 573feed. The reference check, lint and type checks passed. Vitest reported 4,159 passes in 419 files. Playwright reported 3,359 passes, 169 skips, no failures and no flaky results across four groups. Skipped cases are excluded from the pass count.
- All 1,019 preview checks passed. These covered 471 public and four private routes, 516 asset hashes, 27 redirects and a missing route. Ten branch-alias checks passed separately.
- Local Chromium loaded all 475 routes with the build CSP. The rendered links included 17,113 internal references after removing within-page duplicates, 485 destination paths and 3,441 distinct fragment links. No missing paths or console errors occurred. The default DOM omitted 157 fragments. Clicking those links in a second run opened all 137 guided workshops and selected all 20 command practice modes. The remaining fragment targets were found in the original DOM.
- The local browser sweep covered 83 new routes at 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS pixels, with no document overflow in 664 checks. It exercised 192 inputs, 336 concept prompts, 372 decision outcomes and 124 follow-up prompts. The walkthrough, failure and repair flows ran in all 50 experiments. All 12 cases were tried with both wrong and right choices. Checks included 20 project downloads, 30 predictions and 24 additional cases.
- The hosted Chromium run checked 50 walkthroughs and independent validations. It confirmed 105 correct and 210 incorrect answer outcomes. All 100 module credits survived navigation and reload. At a fixed 75% independent per-attempt success rate, three attempts gave 42.19% for all and 98.44% for any. The timeout produced two charges totalling $200 without protection and one $100 charge with a reused key. The check dashboard distinguished 60 out of 100 from zero executed checks, which displayed “Not assessed”.
- All 83 new pages and 50 walkthroughs ran offline after download. Removing the offline files preserved progress. A v2 fixture retained pre-existing lesson credit through a new lab. With synthetic completion records, all ten specialization states reached completion. An export, reset and import restored all 122 studio records and the prior path preference. The browser checks did not detect unexpected data transfer. These are checks of specific flows.
- The 471 public routes passed heading checks. An axe sweep of the 83 additions reported six target-size findings after scripted scrolling. On six routes the sticky header partially covered the previous controls. All 37 controls in those groups were visible and unobstructed on keyboard focus and tab navigation. With targets in view the findings cleared. Keep manual touch and screen-reader review open. These tests do not establish WCAG conformance.
- These browser results used Chromium with emulated viewports. Physical device testing, Firefox, Safari, voice output, screen reader sessions and comprehension tests with independent novices remain open.

### Mobile performance

Cold Chromium loads at 360 CSS pixels, 6× CPU slowdown, 150 ms latency and 1.6 Mbps download. Five paired runs alternated the build order. Values are median largest contentful paint in seconds.

| Route | Original | Preview |
| --- | ---: | ---: |
| / | 1.488 | 1.516 |
| /assessments | 2.460 | 2.480 |
| /learn/ai/rag | 1.164 | 1.140 |
| /career-paths/devops | 1.204 | 1.152 |

The assessment index exceeded 2.5 s on two of five runs on each build. A separate single run on the preview took 2.748 s. Four sampled new pages ranged from 1.136 to 1.236 s. These are lab results and remain sensitive to scheduling.

### Separate Python read-only check

There is no diff under src/programming between e8e7554 and 573feed. Chromium loaded the five existing programming routes, then all 37 Python activity selections with the expected active unit and a rendered activity heading. A CPython 3.12.14 run matched the displayed outcomes of 214 existing cases, including intentional errors and failing assertions. That check covered 49 values across five introductory exercises and two samples in each of 29 workshops, each in working and broken form. No new programming work was introduced.
