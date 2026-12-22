# Career path audit

## Evidence at e8e7554

I loaded all 30 paths through the app’s own Vite modules and evaluated `journey`, `pathCriteria` and `assessmentPool` with empty progress. I checked `CAREER_READINESS` links, expanded each step with `withPrerequisites` and compared every lesson and lab prerequisite against its first occurrence. All checked links resolved and all declared prerequisite lessons preceded their dependent resource. This verifies declared edges. The task-specific omissions below still matter.

The skill map is broader than the checklist. Some prerequisite skills live outside a path’s own list. “External skill” gives one such example, where available. It can already be covered by individual roadmap resources. “Off-step lessons” counts required lessons in the separate completion criteria that the top-level guide omits. The sample shows one of them. A zero does not imply that every related lesson belongs on the path. “Draw / bank” shows the question count for one attempt and the exact eligible bank size. The draws in `src/data/assessmentBank.ts` check recognition and diagnosis through selected answers. Completing them alone cannot establish independent implementation or communication skill.

| Path and linked assessment | Preparation example | First → final milestone | External skill | Off-step lessons | Guided minutes | Draw / bank |
|---|---|---|---|---|---:|---:|
| [qa-engineer](/career-paths/qa-engineer) · [test](/assessments/qa-engineer) | lesson:requirements-acceptance-criteria | Read requirements and design manual test cases → Summarize manual smoke and regression results | programming-basics | 7 · rest-graphql-grpc | 490 | 15 / 138 |
| [qa-automation](/career-paths/qa-automation) · [test](/assessments/qa-automation) | path:qa-engineer | Complete the manual testing foundation first → Run the suite in CI and document a flaky test | load-balancing | 15 · async-programming | 1660 | 15 / 232 |
| [devops](/career-paths/devops) · [test](/assessments/devops) | lesson:linux-filesystem-paths | Work in Linux and Git → Roll out, observe, and recover | sql-basics | 20 · async-programming | 990 | 20 / 231 |
| [cloud](/career-paths/cloud) · [test](/assessments/cloud) | lab:linux-server | Learn Linux and basic networking → Design for failure, monitor it, and show your work | git-basics | 12 · secrets-management | 935 | 20 / 231 |
| [ai-engineer](/career-paths/ai-engineer) · [test](/assessments/ai-engineering) | lesson:variables-types-memory | Learn Python and save your first script → Test and publish a portfolio project | requirements-analysis | 4 · model-context-protocol | 1165 | 15 / 74 |
| [inference-engineering](/career-paths/inference-engineering) · [test](/assessments/inference-engineering) | path:ai-engineer | Trace your first model-server request → Publish a benchmark and a rollback plan | computer-basics | 0 | 705 | 8 / 11 |
| [agentic-ai](/career-paths/agentic-ai) · [test](/assessments/agentic-ai) | path:ai-engineer | Call a model and validate its output → Evaluate failures and publish the agent | sql-basics | 0 | 690 | 15 / 137 |
| [ai-quality](/career-paths/ai-quality) · [test](/assessments/ai-quality) | path:qa-engineer | Define what a good model answer looks like → Publish an evaluation suite and release recommendation | computer-basics | 3 · attention-transformers | 575 | 15 / 151 |
| [platform](/career-paths/platform) · [test](/assessments/platform) | lab:docker | Package and run one service → Document onboarding and recovery | computer-basics | 8 · container-security | 905 | 20 / 172 |
| [sre](/career-paths/sre) · [test](/assessments/sre) | lesson:open-a-website | Trace a shopper’s request → Run an incident and write a postmortem | computer-basics | 10 · container-security | 850 | 20 / 173 |
| [ml-engineer](/career-paths/ml-engineer) · [test](/assessments/ml-engineering) | lesson:control-flow-functions | Prepare data with Python and SQL → Track and report model drift | linux-basics | 6 · data-lakes-warehouses | 580 | 15 / 211 |
| [frontend](/career-paths/frontend) · [test](/assessments/frontend) | lesson:how-browsers-render | Build a responsive page with HTML and CSS → Test and publish the interaction | testing-fundamentals | 5 · git-pull-requests | 440 | 15 / 200 |
| [backend](/career-paths/backend) · [test](/assessments/backend-data) | lesson:control-flow-functions | Build and test one HTTP endpoint → Handle failures and publish the service | security-basics | 10 · rest-graphql-grpc | 745 | 15 / 173 |
| [fullstack](/career-paths/fullstack) · [test](/assessments/fullstack) | path:frontend | Build the UI and define the API contract → Test the journey and package the app | linux-basics | 13 · rest-graphql-grpc | 685 | 20 / 224 |
| [data-engineer](/career-paths/data-engineer) · [test](/assessments/data-engineering) | lesson:sql-tables-joins | Learn SQL and design the output table → Demonstrate recovery and publish evidence | networking-core | 4 · data-lakes-warehouses | 775 | 15 / 105 |
| [data-scientist](/career-paths/data-scientist) · [test](/assessments/data-scientist) | lesson:variables-types-memory | Learn Python with a small order counter → Build a portfolio report and defend your decision | — | 0 | 345 | 15 / 20 |
| [data-analyst](/career-paths/data-analyst) · [test](/assessments/data-analysis) | lesson:sql-tables-joins | Define the question and inspect the data → Publish a brief decision report | — | 6 · sql-transactions-acid | 470 | 15 / 83 |
| [security](/career-paths/security) · [test](/assessments/security) | lesson:open-a-website | Learn access controls and HTTPS → Investigate an alert and write a runbook | cloud-fundamentals | 3 · container-security | 995 | 15 / 134 |
| [network-engineer](/career-paths/network-engineer) · [test](/assessments/networking) | lesson:open-a-website | Trace what happens when a website opens → Troubleshoot a fault and document the network | cloud-fundamentals | 4 · secrets-management | 620 | 15 / 103 |
| [database-engineer](/career-paths/database-engineer) · [test](/assessments/databases) | lesson:sql-tables-joins | Design tables and write joins → Document tuning and recovery | computer-basics | 1 · linux-resource-troubleshooting | 545 | 15 / 33 |
| [mobile](/career-paths/mobile) · [test](/assessments/mobile) | lesson:control-flow-functions | Build a simple screen and learn the app lifecycle → Test on a small screen and document the release | computer-basics | 6 · rest-graphql-grpc | 465 | 15 / 200 |
| [business-analyst](/career-paths/business-analyst) · [test](/assessments/business-analysis) | lesson:requirements-acceptance-criteria | Clarify the problem and stakeholders → Validate the change with evidence | programming-basics | 4 · sql-transactions-acid | 385 | 15 / 138 |
| [fde](/career-paths/fde) · [test](/assessments/forward-deployed) | lesson:requirements-acceptance-criteria | Agree on the problem and a success measure → Demonstrate and hand off the result | computer-basics | 12 · linux-resource-troubleshooting | 815 | 20 / 196 |
| [solutions-architect](/career-paths/solutions-architect) · [test](/assessments/solutions-architecture) | lesson:open-a-website | Collect requirements and set design constraints → Present the design and operating plan | linux-basics | 4 · identity-access-management | 1040 | 20 / 170 |
| [etl-testing](/career-paths/etl-testing) · [test](/assessments/etl-testing) | lesson:sql-tables-joins | Write a source-to-target rule → Prove a daily retry is safe | programming-basics | 0 | 285 | 15 / 15 |
| [aws](/career-paths/aws) · [test](/assessments/aws) | lesson:open-a-website | Locate a report in S3 → Plan for a failed dependency | linux-basics | 0 | 520 | 15 / 15 |
| [azure](/career-paths/azure) · [test](/assessments/azure) | lesson:authn-vs-authz | Locate a report in Blob Storage → Document availability and restore checks | linux-basics | 0 | 520 | 15 / 15 |
| [data-structures](/career-paths/data-structures) · [test](/assessments/data-structures) | lesson:array-operations | Organise a row of records → Design a fair ticket queue | — | 0 | 332 | 15 / 35 |
| [algorithms](/career-paths/algorithms) · [test](/assessments/algorithms) | lesson:array-operations | Find a number and count the work → Recommend a search method | — | 0 | 340 | 15 / 30 |
| [quantum-computing](/career-paths/quantum-computing) · [test](/assessments/quantum-computing) | lesson:bits-and-qubits | Read one bit and count repeated results → Evaluate a quantum computing claim | — | 0 | 345 | 15 / 30 |

The baseline includes Software QA Engineer, QA Automation Engineer and separate frontend, backend, full stack and mobile paths. There is no standalone generic Software Engineer or Product Engineer path. Business Analyst and Forward Deployed Engineer cover some related work. AWS and Azure focus on storage access and recovery. Their 15-question banks reinforce the scope of the named labs, with all 15 questions used in each draw. They do not demonstrate broader provider certification readiness.

## What the activities teach and where to extend them

Each row uses a real activity in the guide. Evidence links point to the original experiment text, quiz and limitations, or to the shared lab definition. The three gap columns describe what to teach or reinforce for the named transfer task. They do not imply that no relevant vocabulary exists elsewhere. The discussion column gives a practical acceptance check missing from the baseline assessment. Treat readiness for that check as unproven until the learner demonstrates it. The extension column identifies the first new exercise linked from each path.

| Path | Activity evidence | Foundation | Intermediate | Advanced | Practical assessment and discussion | First extension |
|---|---|---|---|---|---|---|
| qa-engineer | [Boundary choices for ages 18–65](content/test-design-techniques/en.json) | Expected vs observed behavior | Trace rule revisions to regression cases | Block releases with incomplete evidence | Disable a critical test and defend a release hold | [execution-coverage](/engineering/execution-coverage) |
| qa-automation | [Waiting for a Saved message under variable latency](content/flaky-tests/en.json) | Separate test retries from product retries | Introduce missing assertion controls | Separate duplicate charges from timing noise | Retry after a lost payment reply, inspect the ledger and assign severity | [duplicate-payment](/engineering/duplicate-payment) |
| devops | [Exposure of traffic to a faulty release](content/canary-releases/en.json) | Define a stable denominator | Specify canary controls | Block silent regressions by version | Choose a rollback using observed counts and business impact | [canary](/engineering/canary) |
| cloud | [Independent failure assumption across zones](content/ha-disaster-recovery/en.json) | Measure user-visible availability | Distinguish retries and recovery | Plan around correlated faults | Calculate remaining downtime allowance after two service outages | [service-budgets](/engineering/service-budgets) |
| ai-engineer | [Top-k selection in document retrieval](content/rag/en.json) | Name evidence needed for a claim | Separate absent, stale and misranked context | Verify grounded answers under conflicting records | Trace a false answer to retrieval or generation and retest | [rag-diagnosis](/engineering/rag-diagnosis) |
| inference-engineering | [KV cache and batching on a synthetic 24 GiB device](content/llm-inference-serving/en.json) | Read latency distributions | Count input and generated tokens separately | Gate capacity changes on tails and cost | Compare the cost of two requests with equal replies and different input lengths | [token-cost](/engineering/token-cost) |
| agentic-ai | [Allowed tools and step budgets](content/ai-agent-loop/en.json) | Separate a promise from a durable change | Check target and adjacent records | Recover an ambiguous write | Prove exactly one booking changed and its owner received one notice | [state-verification](/engineering/state-verification) |
| ai-quality | [Prompt changes and sample size](content/llm-evaluation/en.json) | Choose independent or paired evidence | Calibrate rubric decisions against people | Block skipped critical examples | Explain why a matching answer can hide a failed write | [golden-dataset](/engineering/golden-dataset) |
| platform | [Permissions and policy scope](content/rbac-network-policies/en.json) | Identify deployment boundaries | Inventory included artifacts | Require post-fix evidence and revalidation | Decide whether deployment settings and dependencies were checked | [security-scan](/engineering/security-scan) |
| sre | [Build a request dashboard](src/data/skillLabs.ts) | Separate absent data from zero failures | Probe telemetry with a known fault | Operate a watchdog beyond the failure boundary | Stop the worker and prove the monitor detects the stall | [fault-injection](/engineering/fault-injection) |
| ml-engineer | [Accuracy after a deployment](content/mlops-model-drift/en.json) | Choose a held-out baseline | Inspect performance by slice | Distinguish distribution movement from changed labels | Decide whether a traffic shift warrants model rollback | [model-drift](/engineering/model-drift) |
| frontend | [Basket state and component rendering](content/components-and-state/en.json) | Identify user intent before optimizing clicks | Explain local processing and recovery | Define a measurable activation outcome | Compare task completion after changing the wording and keyboard access | [onboarding](/engineering/onboarding) |
| backend | [Payment API failure and retries](content/retries-circuit-breakers/en.json) | Identify a logical operation | Scope a retry key to a request | Use reconciliation after partial commits | Replay a charge with a mismatched payload and explain the safe response | [idempotency](/engineering/idempotency) |
| fullstack | [Token handling in an API](content/api-auth/en.json) | Separate a success message from stored state | Reuse intent across UI retries | Reconcile a stale client after timeout | Demonstrate how a lost response affects user experience and the ledger | [duplicate-payment](/engineering/duplicate-payment) |
| data-engineer | [Producer rate vs processing lag](content/kafka-consumer-lag/en.json) | Distinguish event ID and offset | Place acknowledgement after durable writes | Deduplicate during replay after a crash | Stop the worker after a credit and check whether a replay adds points twice | [kafka-duplicates](/engineering/kafka-duplicates) |
| data-scientist | [Threshold choice over eight sample scores](content/churn-thresholds/en.json) | Separate observations from independent units | Report uncertainty with the sample size | Check inference when multiple attempts share a cause | Explain how a small sample affects the uncertainty around a success rate | [sample-uncertainty](/engineering/sample-uncertainty) |
| data-analyst | [Regional filters and sales totals](content/power-bi/en.json) | Recognise NULL, blank and repeated rows | Declare a funnel denominator | Distinguish selection bias from improvement | Reconcile a distinct count with the row count before advising on conversion | [sql-counts](/engineering/sql-counts) |
| security | [Package source selection](content/supply-chain-security/en.json) | Separate scan scope from a risk score | Check affected versions and reachability | Assign ownership for unscanned code | Verify remediation and describe uncertainty without claiming complete safety | [security-scan](/engineering/security-scan) |
| network-engineer | [Diagnosing a fictional connection fault](content/network-troubleshooting/en.json) | Identify where request time is measured | Read parent and child spans | Distinguish a slow hop from missing instrumentation | Trace the delay and avoid adding up overlapping operations | [distributed-trace](/engineering/distributed-trace) |
| database-engineer | [Waiting transactions on a hot row](content/sql-locks-deadlocks/en.json) | Relate a read to its snapshot | Distinguish checks from atomic writes | Detect conflicting transactions under retries | Run two updates together and explain how each repair protects the ticket count | [race-condition](/engineering/race-condition) |
| mobile | [Restoring form state on return](content/mobile-app-lifecycle/en.json) | Separate user intent from button presses | Handle interrupted clients | Reconcile duplicate submissions during a retry | Preserve input after a timeout and explain how to retry safely | [retry-timeout](/engineering/retry-timeout) |
| business-analyst | [Examples and agreement in requirements](content/requirements-acceptance-criteria/en.json) | Version the expected result | Connect business rule changes to cases | Guard against stale release evidence | Reconcile two acceptance rules before approving a release | [requirements-versioning](/engineering/requirements-versioning) |
| fde | [Polling and webhooks for 5,000 records](content/webhooks-integrations/en.json) | Declare a business outcome | Bind client requirements to evidence | Recheck stale evaluations after a policy change | Explain why a previously valid demo now fails the customer contract | [requirements-versioning](/engineering/requirements-versioning) |
| solutions-architect | [Architecture choices and team count](content/architecture-decisions/en.json) | Locate the durable system of record | Separate replicas from committed state | Specify compensation across services | Design a handoff that copes with delayed reads and failed writes | [eventual-consistency](/engineering/eventual-consistency) |
| etl-testing | [Amounts change from dollars to cents](content/data-quality-lineage/en.json) | Track missing outputs, including NULLs | Prove which validations actually ran | Detect green pipelines with disabled checks | Ignore a misleading pass rate and reconcile expected and executed assertions | [execution-coverage](/engineering/execution-coverage) |
| aws | [Storage service policy and action](content/identity-access-management/en.json) | Distinguish identity and workload scope | Separate verified settings from missing configuration | Require explicit evidence after changes | Review launch evidence for coverage gaps without assuming cloud access | [security-scan](/engineering/security-scan) |
| azure | [Storage type matched to a workload](content/cloud-storage-types/en.json) | Distinguish data access from management | Define service recovery objectives | Relate dependency failures to customer availability | Apply a simulated service outage budget to a storage recovery plan | [service-budgets](/engineering/service-budgets) |
| data-structures | [Insert and prioritize jobs in a heap](content/priority-heaps/en.json) | Trace variable changes in a loop | Identify when a search can discard half its candidates | Defend worst-case work across key positions | Compare lookup strategies and explain how ordering changes the choice | [search-cases](/engineering/search-cases) |
| algorithms | [Count probes during linear and binary searches](content/search-complexity/en.json) | Trace names and output before counting steps | Choose a distribution for average work | Separate preprocessing and repeated lookup cost | Justify the search method for repeated lookups on an initially unsorted list | [search-cases](/engineering/search-cases) |
| quantum-computing | [Shared flips in a three-bit vote](content/quantum-noise/en.json) | Separate a probability from a sample | Explain dependence across repetitions | Avoid unwarranted confidence from a small sample | State which independence assumptions a shared hardware fault breaks | [consecutive-success](/engineering/consecutive-success) |

## Accuracy and sequencing risks

- No broken readiness or completion links surfaced per path above. A link check cannot establish current technical accuracy. This review sampled a task and question or lab definition per path. Vendor tools, provider-specific assumptions and external documentation still require periodic review.
- The original `llm-evaluation/sim.ts` uses an independent two-proportion margin. An evaluation on the same inputs for two candidates can be paired. Its uncertainty depends on how often the two candidates disagree. The AI Quality extension should require the learner to state the sampling design.
- The original `ha-disaster-recovery` example states independence explicitly. The Cloud, SRE and Quantum extensions need shared-failure counterexamples before learners generalize an independent estimate.
- The QA Automation guide delegates the first step to the manual QA checklist. The drill should preserve that sequence. A completed checklist and a passed assessment remain separate evidence.
- The legacy estimate totals scheduled guided time. It intentionally counts repeat practice and reserves 90 minutes per guided project session and 30 minutes per other activity except nested paths. It excludes separate completion requirements and independent build ranges. See `src/data/journey.ts` and `src/pages/careers/GuidedRoadmap.tsx`. The broader planning estimate must keep those concepts distinct.
- The Computer Science courses have focused, coherent subject goals. Keep optional crossovers to algorithm analysis or correlated failure experiments separate from any employment-oriented specialization criteria.

## Implementation boundary

The original path IDs, follow flag, completion criteria, assessment scores and roadmap checklist remain in the original progress store. Shared engineering modules use separate local records. A learner can reuse a completed experiment across specializations. Returning learners retain their original completion without automatic credit for the new work. Career recommendations are onward links, never mandatory circular prerequisites.

## Added planning and validation evidence

The career directory lists the specializations separately and supports private filtering by role or module. The 27 role and provider paths link to a practical check, a workplace case, a portfolio assignment and a specialization. The three subject courses instead offer one related engineering lab and check. Read the following times as planning estimates for a learner starting from scratch. Completion times vary. Independent portfolio construction and optional discussion practice are extra.

### Total career activity budget

`pathWorkload` takes the union of the guide, any nested checklist, completion requirements and their lesson prerequisites. The displayed estimate uses actual incident and workplace minutes alongside lesson and lab estimates. Project sessions allow 90 minutes each and assessments and interviews allow 30 minutes each. See [the calculation](src/studio/paths/workload.ts) and [its registry cross-checks](src/studio/paths/graph.test.ts). Repeating a session remains part of the old scheduled estimate. Each activity appears only once below. The two budgets measure different schedules and must never be added together.

| Original ID | Unique activities | Outside steps including prerequisites | Project sessions | First-pass minutes | Optional specialization |
|---|---:|---:|---:|---:|---|
| qa-engineer | 27 | 11 | 1 | 685 | [ai-quality](/specializations/ai-quality) |
| qa-automation | 67 | 26 | 5 | 1934 | [ai-quality](/specializations/ai-quality) |
| devops | 72 | 34 | 2 | 1794 | [llmops](/specializations/llmops) |
| cloud | 70 | 31 | 1 | 1665 | [sre](/specializations/sre) |
| ai-engineer | 46 | 8 | 2 | 1264 | [ai-engineer](/specializations/ai-engineer) |
| inference-engineering | 22 | 0 | 1 | 640 | [llmops](/specializations/llmops) |
| agentic-ai | 27 | 2 | 1 | 732 | [agent-reliability](/specializations/agent-reliability) |
| ai-quality | 27 | 8 | 1 | 729 | [ai-quality](/specializations/ai-quality) |
| platform | 52 | 18 | 2 | 1299 | [devsecops](/specializations/devsecops) |
| sre | 63 | 33 | 1 | 1422 | [sre](/specializations/sre) |
| ml-engineer | 40 | 18 | 2 | 1130 | [llmops](/specializations/llmops) |
| frontend | 28 | 10 | 1 | 723 | [product-engineer](/specializations/product-engineer) |
| backend | 46 | 19 | 3 | 1247 | [distributed-systems](/specializations/distributed-systems) |
| fullstack | 48 | 22 | 2 | 1227 | [distributed-systems](/specializations/distributed-systems) |
| data-engineer | 42 | 12 | 2 | 1155 | [distributed-systems](/specializations/distributed-systems) |
| data-scientist | 12 | 1 | 1 | 375 | [llm-evaluation](/specializations/llm-evaluation) |
| data-analyst | 29 | 13 | 1 | 785 | [product-engineer](/specializations/product-engineer) |
| security | 53 | 14 | 0 | 1250 | [devsecops](/specializations/devsecops) |
| network-engineer | 41 | 19 | 0 | 923 | [observability](/specializations/observability) |
| database-engineer | 30 | 12 | 1 | 794 | [distributed-systems](/specializations/distributed-systems) |
| mobile | 29 | 11 | 1 | 748 | [distributed-systems](/specializations/distributed-systems) |
| business-analyst | 26 | 9 | 0 | 645 | [product-engineer](/specializations/product-engineer) |
| fde | 51 | 19 | 2 | 1368 | [llm-evaluation](/specializations/llm-evaluation) |
| solutions-architect | 49 | 7 | 1 | 1295 | [distributed-systems](/specializations/distributed-systems) |
| etl-testing | 12 | 1 | 1 | 315 | [ai-quality](/specializations/ai-quality) |
| aws | 21 | 1 | 1 | 550 | [devsecops](/specializations/devsecops) |
| azure | 21 | 1 | 1 | 550 | [sre](/specializations/sre) |
| data-structures | 11 | 0 | 1 | 332 | Subject lab only |
| algorithms | 10 | 0 | 1 | 340 | Subject lab only |
| quantum-computing | 10 | 0 | 1 | 345 | Subject lab only |

### Specializations

All 50 engineering experiments occur in at least one specialization. `sequenceFor` expands the shared dependency map before each milestone and deduplicates previous work. Foundation lesson credit comes from the original progress records. Each lab earns separate validation and knowledge-check credit. Each track adds a simulated workplace investigation and one guided capstone. Hours for these new checklists do not change legacy badges or the guided time on the original path. The three AI Quality, AI Application and SRE checklists deepen existing paths. The remaining seven provide new directions from existing foundations.

| Specialization | Base roadmap | Foundations | Labs | Total tasks | Guided minutes | Suggested next roadmap |
|---|---|---:|---:|---:|---:|---|
| [AI Agent Reliability Engineer](/specializations/agent-reliability) | agentic-ai | 4 | 16 | 38 | 450 | sre |
| [LLM Evaluation Engineer](/specializations/llm-evaluation) | ai-quality | 2 | 14 | 32 | 380 | data-scientist |
| [AI Quality Engineer](/specializations/ai-quality) | ai-quality | 4 | 17 | 40 | 483 | qa-automation |
| [LLMOps Engineer](/specializations/llmops) | ml-engineer | 8 | 15 | 40 | 551 | inference-engineering |
| [Site Reliability Engineer](/specializations/sre) | sre | 5 | 11 | 29 | 396 | platform |
| [Distributed Systems Engineer](/specializations/distributed-systems) | backend | 8 | 12 | 34 | 494 | solutions-architect |
| [Observability Engineer](/specializations/observability) | sre | 6 | 11 | 30 | 416 | devops |
| [AI Application Engineer](/specializations/ai-engineer) | ai-engineer | 5 | 10 | 27 | 371 | agentic-ai |
| [Product Engineer](/specializations/product-engineer) | business-analyst | 4 | 10 | 26 | 373 | frontend |
| [DevSecOps Engineer](/specializations/devsecops) | security | 8 | 14 | 38 | 539 | platform |

The [graph tests](src/studio/paths/graph.test.ts) check manifests, order, prerequisite resolution, side links, timing and application references. The [page tests](src/studio/paths/TrackPage.test.tsx) check access, shared completion state, export and restore, and private rehearsal. [Browser regression coverage](e2e/engineering-tracks.spec.ts) checks dependency order, saved work and layout after reload. See the separate test log for actual executed suites. These checks establish mechanical behavior. Independent learner performance, hiring outcomes and external subject review remain unverified.
