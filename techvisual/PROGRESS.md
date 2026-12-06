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

## Pending work and blockers

The SDET track remains introductory. Its next implementation task is a
Playwright browser automation module with a controlled checkout fixture,
role-based selectors, assertions and test isolation. Continue with a
local workplace assignment before expanding other career paths.

Offline installation, a virtual terminal, 3D visualization, broader
assessments, full course schema migration, companion links and optional
local AI are pending. Cloudflare production access, actual domain and owner
deployment approval are needed for live analytics verification. Physical
Android/iOS, Safari, Firefox, Edge and real screen readers have not been
verified in this increment.
