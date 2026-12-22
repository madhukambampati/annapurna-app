# Engineering curriculum audit

Baseline is e8e7554 on techvisual/fresher-roadmaps. The only differences from production cfcf4f1 were four release documents. The production crawl matched the build across 388 sitemap routes, four private pages and 475 assets. Another 27 redirects and an unknown URL behaved as expected.

The original catalogues contain 30 career paths, 21 technologies, 137 lessons, 46 labs, 36 assessments and five programming courses. A name match earns no credit for a practical skill. For example, the original AI evaluation lab scores retrieval and faithfulness on eight cases. It cannot establish whether a write affected the intended customer. The original service-boundaries lab already demonstrates outbox delivery. Reuse those capabilities and add the missing outcome checks.

See CAREER_PATH_AUDIT.md for original sequences and CURRICULUM_COVERAGE.json for the evidence per skill. Depth uses 1 missing, 2 mentioned, 3 basic, 4 partial, 5 strong conceptual, 6 strong practical and 7 production scenario. These are ordinal editorial judgements about teaching material, not measurements of learner competence. A simulated incident is never evidence of production experience.

## Before and after

The matrix has 324 named rows for A–L and 13 additional programming and data rows from benchmark 11. Database transactions appear in G. Cross-domain names intentionally recur. A and C share one function-calling drill. Agent recovery and service recovery use different evidence. The 337 rows map to 336 short exercises, 50 experiments and ten specializations. For each row, currentLearningDepth is the original rating. afterDepth is a conservative editorial floor. Preserve stronger existing coverage. A definition with a worked prediction earns basic coverage. A three-way scenario with specific consequences and a changed condition earns partial coverage. Only the explicitly manipulated quantities listed in src/studio/inventory.ts receive new hands-on credit. Do not infer that every term in a workbench has a separate production scenario.

| Depth | Original entries | After entries |
| --- | ---: | ---: |
| 1 Missing | 32 | 0 |
| 2 Mentioned | 23 | 0 |
| 3 Basic | 48 | 0 |
| 4 Partial | 57 | 124 |
| 5 Strong conceptual | 40 | 38 |
| 6 Strong practical | 118 | 156 |
| 7 Production scenario | 19 | 19 |

An existing career reference means the roadmap assigns the cited lesson, lab or assessment. A missing URL means no directly mapped resource of that kind was credited. Named assessments are related pools and may sample questions. Evidence is checked against e8e7554. URL and implementation status refer to the new branch. For 124 topics the guided decision is still only partial coverage. Independent application in different settings needs more evidence. Examples and rubric explanations cannot establish independent ability to build a system.

## First encounter and transfer

For a learner without previous IT experience, start at the definition, use **Walk me through it** and follow one change with **Next step**. The walkthrough uses the saved example inputs, hides configuration and explains the observed result without awarding credit. Choose **Try it myself** to start the independent experiment. Complete the trace, validate a repair and check your reasoning. A learner who already knows the basics can go straight to the controls.

The 124 branching decisions are under **Learn the terms**. Each has three different consequences and a changed situation. They are optional rehearsal. The 30 project predictions check the original data. The ten downloadable starters also test 24 additional cases such as permission denial, collateral changes and incomplete traces. These exercises provide practice with conditions that a happy-path example misses.

## Where to reproduce the engineering benchmarks

| Question | Experiment or application | Observable result |
| --- | --- | --- |
| 1. Did the agent finish? | /engineering/state-verification | Compare both records and the external receipt with the promise. |
| 2. How reliable are three attempts? | /engineering/pass-at-k and /engineering/consecutive-success | Independent attempts at 75% yield 42.19% for all and 98.44% for any. Shared conditions change those odds. |
| 3. Can we dismiss an occasional failure? | /engineering/incident-investigation and /engineering/duplicate-payment | Contrast a failing test observation with a second durable debit. |
| 4. Did all checks actually run? | /engineering/execution-coverage | Disable 40 checks. Compare coverage with pass rate and then disable all. |
| 5. Which triggers must run? | /engineering/release-gate | Compare a fast suite with coverage of required cases. |
| 6. What changed since approval? | /engineering/requirements-versioning | Compare old expectations with the active policy before promotion. |
| 7. Did the refund settle? | /engineering/refund-reconciliation | Resolve an ambiguous timeout against the provider record. |
| 8. Was the evidence available? | /engineering/rag-diagnosis | Locate the first loss from source through answer. |
| 9. Why did users stop? | /engineering/onboarding and /engineering/conversion-funnel | Compare sample and own-file routes with the same activation denominator. |
| 10. Is the scan sufficient? | /engineering/security-scan and /engineering/cases/devsecops | Distinguish a build dependency from the runtime inventory and untested scope. |
| 11. What does the program return? | /engineering/execution-scope, /engineering/search-cases, /engineering/sql-counts and /engineering/transactions | Inspect local names, output, probes, counts and a transaction boundary. |
