# TechVisual progress

## Current phase

Phase 0 audit and the first delivery increment across platform foundations,
QA learning, scenarios, projects, local progress and deployment preparation.
Audited base `f7bcaf96e899aca3740e3ac65aabe902b7a49ae4` on
`claude/techvisual-master-build-4ulm8o` in `madhukambampati/annapurna-app`.
TechVisual is in the `techvisual/` subdirectory. The root README and package
belong to the unrelated ordering product.

## Existing functionality retained

- React/TypeScript/Vite static build and path-filtered GitHub Actions CI.
- Twelve existing English visual lessons, each with an experiment and a
  failure exercise. Preserved lesson routes, Telugu content and redirect behavior.
- Shared timeline, SVG scene and geometry, narration, SEO rendering and CSP.
- Existing browser lesson section data. Narration now requires an on-device voice.

## Implemented

- QA Automation / SDET roadmap with an ordered introductory API release
  validation module and local selection.
- A checkout incident with evidence, hints, graded diagnosis, corrective
  actions and real validation against the existing simulated orders suite.
- One guided checkout contract project, browser-authored cases, validation
  against fixed and seeded candidates, and a downloadable Node.js starter.
- Search and technology filtering on the library, career navigation and
  local dashboard with recent lessons, recommended next activity, and
  progress export, restore and reset.
- Prerendering and sitemap coverage for the new public routes. Analytics
  CSP support for Cloudflare Pages automatic injection. No beacon activated.

## Content coverage

No additional full lessons were published in this increment. The existing 12
remain listed in [CURRICULUM.md](CURRICULUM.md). Their practical panels remain
available. The content files retain their existing draft review statuses. One new production troubleshooting exercise and one new browser
contract project ship. The guided module links the existing API lab.

## Verification

- Baseline production build at the discovered branch produced 13 indexable pages.
- Final lint and typecheck passed. Vitest passed all 263 tests across 40 files.
- The first Chromium run passed 240 checks with 26 skips. The expanded run
  passed 242 with 27 skips and one keyboard-test timing failure. The test
  now waits for the skip link to mount before pressing Tab. It passed three
  consecutive retries. The final rebuilt learning and shell suite passed 19
  checks with one desktop-only check skipped on mobile. Both learning workflows
  passed at desktop and 375 px.
- The starter check produced one pass and one expected failure with the seeded
  defect active, and two passes with the corrected candidate.
- The static build contains 17 public prerendered pages and 99 files. The
  largest asset was about 305 KiB and the main JavaScript entry about 94 KiB
  gzipped. No beacon or beacon CSP origin was present in the default build.
- The npm advisory report returned zero advisories for the current lockfile.

## Latest implementation increment

This increment advances phases 2–12 and 14–17. The catalogue now includes
four additional introductory career modules, the checkout Playwright project
and assessment, four comparisons, and the Kubernetes node incident. It also
adds a read-only simulator terminal, bookmarks, bounded diagram controls,
and the opt-in offline snapshot. No new full-schema lessons were added.

The first QA extension passed 264 unit tests and 247 desktop/mobile Chromium
checks with 29 skips. The intermediate expanded build passed 254 browser
checks with 34 skips and two terminal-test selector failures. The command
input now uses its exact textbox role rather than matching both the input
label and the output's accessible name. Subsequent verification passed 266
unit tests, 265 Chromium browser checks (39 skips), and 26 focused diagram
and CSP checks (14 skips). Firefox 155 and WebKit 26.6 smoke tests passed
for browser checkout, agentic tools and a comparison at 375 px. WebKit
ran with scratch-only Debian dependencies. These are engine tests, not
physical iOS or Safari product tests.

The expanded build produced 29 indexable pages and 124 files, about 3.0 MB
in total, with a largest file of about 337 KiB. A single cold-load sample
using 4× CPU slowdown, a 375 px viewport and 150 ms simulated latency reached
visible headings in 1.78 seconds at the home page, 2.38 seconds at Cloud,
and 1.84 seconds at the checkout browser project. These timing samples are
local browser checks, not production measurements or Lighthouse results.

The optional AI evaluation compared runtime documentation and the upstream
MiniLM model card. It does not claim model downloads, performance or device
measurements.

## Release reliability increment

The QA checkout learning path now runs through a reproducible flaky-test
incident and a release evidence project. Students compare a one-time
checkpoint with a readiness-aware assertion, verify both the corrected
and seeded candidates, and download a synthetic report after a supported
release decision. The dashboard and career page share one ordered activity
catalogue. Its validated backup includes the new completion flags.

The DevOps learning path adds a stateful canary lab and a sourced blue-green
vs canary comparison. The lab requires a fresh candidate-level window for
each stage, records a rollback of the regressed candidate and verifies the
healthy candidate at full traffic. No infrastructure is provisioned.

Lint and type checking passed. All 273 unit tests passed across 42 files.
The downloadable checkout-readiness specification passed all nine checks
across Chromium, Firefox and WebKit at a 375 px viewport. The first Chromium
run had two test failures because a partial accessible name matched both the
baseline and verification tables. The final suite used the exact name and passed 286 Chromium checks with 52
skips. Firefox and WebKit passed canary rollback and portfolio export at
375 px. All four new routes loaded offline.

## Production troubleshooting increment

The DevOps path now links five rollout incidents: CrashLoopBackOff,
ImagePullBackOff, failed readiness, a pending pod and a Service with a
mismatched selector. Each incident uses read-only synthetic evidence,
gates the diagnosis on the relevant observation and requires a fresh
verification after a modeled change. A rollback does not fix the independent
Service selector. The searchable troubleshooting catalogue links these and
the existing checkout, canary and node-outage activities. Local backup
validates the new scenario completion list.

The build generated 39 indexable routes and 142 files, about 3.5 MB
uncompressed. Lint, type checking and 284 unit tests passed. The full
Chromium run recorded 308 passes, 63 skips and one failure from a partial
test locator that also matched the previous page during navigation. The
corrected catalogue test passed in both desktop and mobile reruns.
All 12 focused checks in Firefox 155 and WebKit 26.6 passed at 375 px,
covering the catalogue and five drills in each engine. Chromium also
reloaded the catalogue and all five drills offline.

## Pending work and blockers

- The checkout QA path now covers a full release workflow. Expand QA test data,
  accessibility and performance practice. Continue DevOps with wider failure
  modes and deployment validation. Additional Cloud, AI and Agentic AI depth
  remains planned.
- Phase 13 breadth is pending. Full lesson schema migration, 3D, more
  troubleshooting, non-Kubernetes terminals, deeper workplace scenarios,
  interview and assessment banks, certificates and other tracks remain open.
- Phase 14 local runtime benchmarking awaits a pinned model and device
  measurements. The core release does not depend on it.
- Cloudflare account access, owner-approved public origin and deployment
  approval are required for phase 18 and live analytics validation.
  Companion and sponsor placements require verified owner inputs.
- Native mobile, Microsoft Edge and assistive technology verification are
  additional release gates. Chromium device emulation is not real-device QA.
