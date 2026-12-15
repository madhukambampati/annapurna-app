# Prelaunch QA regression checklist

This checklist maps the audit of `4661c49` to repeatable checks on the preview
branch. Use a fresh browser profile and synthetic records. Neither storage
faults nor deletion should be tested against a learner's real data.

## Release blockers

| ID | Expected behaviour | Regression check |
|---|---|---|
| TVQ-01 | A failed restore preserves the current record and Terraform plan. | Deny writes to progress, confirm an import and reload. |
| TVQ-02 | A blocked deletion identifies remaining data and explains how to clear it. | Block removal of one key, delete and reload. |
| TVQ-03 | An earlier pass, XP and badge survive the rolling history limit. | Submit 101 in another subject, reload, export, delete and restore. |
| TVQ-04 | Damaged or unattainable results cannot replace a backup. | Check unknown keys, invalid dates, scores and topic sums, then restore valid historical and current totals. |
| TVQ-05 | Owner update D-035 makes catalogue searches shareable. | Check valid filters, refresh, back and fast typing. Only the address and navigation request may contain the query. Check asset referrers, title and local saves. |
| TVQ-06 | A rollback allows a corrected redeployment or a reset. | Traverse Kubernetes repair transitions from every reachable state and verify the result again. |
| TVQ-07 | A rejected or empty cluster query earns no task credit. | Try unsupported flags on pods and nodes, reload, then issue valid commands. |
| TVQ-08 | The Fix step requires evidence of the requested outcome. | Restore a token with bad email, run one of two copies, or retrieve irrelevant context, then correct each result. |
| TVQ-09 | Numbers and units appear in the control, assistive value and prediction. | Check minimum, maximum, initial and target values for every model slider. |
| TVQ-10 | The service repair replaces the selector and matches the actual two endpoints. | Inspect labels, select the intended pods, verify and compare identities and ports. |

## Navigation, accuracy and accessibility

| ID | Regression check |
|---|---|
| TVQ-11 | Traverse every secondary skill recommendation with fresh and completed prerequisites. |
| TVQ-12 | Open lessons directly. Check the first missing foundation before advancing. |
| TVQ-13 | Page through filtered results. Compare URLs and totals with the catalogue and check keyboard focus. |
| TVQ-14 | Search with unrecognised non-English text and punctuation. Keep useful spelling suggestions for recognised terms. |
| TVQ-15 | Try both retry controls. Previous results move out of the active attempt, all options clear and focus returns to the first one. |
| TVQ-16 | Deny bookmark writes. Check the immediate warning and export the in-memory copy. |
| TVQ-17 | Select an import and delete before confirming it. Verify that pending and in-flight imports are cancelled. Check the scope of offline and model removal. |
| TVQ-18 | Inspect simultaneous diagram labels, including GET and 404, at desktop and phone widths with reduced motion. |
| TVQ-19 | Try a literal print in each Python workshop, then supply a valid calculation and inspect the trace. |
| TVQ-20 | Reject reserved names and invalid leading zeroes before interpreting the Python subset. |
| TVQ-21 | Follow both address lookup branches. A cached address skips DNS. |
| TVQ-22 | Look up missing and existing pods and nodes by name. Reject unsupported forms. |
| TVQ-23 | Compare namespaced pod queries with cluster-wide node queries. |
| TVQ-24 | Verify before changing a failed rollout. Previously serving replicas remain accounted for. |
| TVQ-25 | Inspect tag evidence and compare the repository before and after correcting the image tag. |
| TVQ-26 | Expand hints in Docker, networking, API and web security labs on narrow screens. Check page and card widths. |
| TVQ-27 | Open hints and solve the six affected incidents on phones. Check long commands in evidence and debriefs. |

## Clarity

| ID | Regression check |
|---|---|
| TVQ-28 | Compare guided learning time with the separate estimates for independent projects. |
| TVQ-29 | Change a correct prediction to an incorrect answer. Check feedback and the continue control together. |
| TVQ-30 | Compare prediction prompts with the scored questions in every lesson. |
| TVQ-31 | Compare the retake message with the available bank size, including the eight fixed pools. |
| TVQ-32 | Open interview filters on each path. Only available kinds and nonempty groups appear. |

## How to repeat

Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test` and
`npm run build` in this directory. With Playwright Chromium installed, run
`npm run test:e2e` for desktop and phone checks. The four CI groups split
that suite. Run `node scripts/phone-budget.mjs dist` with an idle CPU for a
synthetic cold-load comparison. See [progress](PROGRESS.md) for actual runs.
An emulated phone does not establish physical device or screen-reader support.
