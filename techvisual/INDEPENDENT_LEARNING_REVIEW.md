# Can learners solve a new problem on their own?

**Baseline** · [9d5a511](https://github.com/madhukambampati/annapurna-app/commit/9d5a51170dedc217f2462bb3f99145e760fe139a) · 27 career paths, three subject courses and five programming languages. This is a review of the teaching material and completion rules. No first-time learner has been observed as part of this review. The proposed challenges below are study prompts, not additional published activities.

## What a completion record can tell us

- The programming [editor challenges](src/programming/challenges.ts) try several inputs. For example, the shift challenge checks a total of exactly eight hours. The [guided course](src/programming/progression.ts) requires four writing tasks. The extra challenges are optional. An [eight-question attempt](src/programming/FinishCourse.tsx) samples reasoning across levels. A project tick reports that the learner checked their own work.
- [Roadmap criteria](src/data/pathCriteria.ts) combine specific activities with the [assessment associated by path ID](src/data/assessments.ts). [Completion logic](src/data/completion.ts) distinguishes lab tasks, recorded scores and project checklists. Passing one lab shows what happened on those inputs. Reusing the skill under a changed requirement needs separate evidence.
- Python is the first trial. Use the [shop exercises](https://techvisual-fresher-roadmaps.techvisual.pages.dev/programming/python?unit=build) alongside existing lessons. Compare the learner's explanation, their code and a test they chose independently. Keep any gap in one of these visible even if the course is complete.

## Five programming courses

Each link opens an existing optional project. Give the change request **after** the original exercise. Use a clean local file and fictional data. The last column is for the reviewer.

| Course and existing evidence | Skill still to demonstrate | Change request and acceptance check |
|---|---|---|
| [Python](https://techvisual-fresher-roadmaps.techvisual.pages.dev/programming/python?unit=project-expense-tracker) tracks the first receipt over budget | Adapt a loop and distinguish zero from a missing answer | Apply separate budgets per category. With fuel 300 and toll 200, spend 300 on fuel, 50 on toll, then 1 on fuel. Only fuel goes over on receipt 3. Empty input has no overspend. |
| [Java](https://techvisual-fresher-roadmaps.techvisual.pages.dev/programming/java?unit=project-banking) blocks repeated in-memory transfers | Preserve a business rule across a restart | Restore a fictional ledger from a saved snapshot. Replaying a committed ID leaves both balances unchanged. A new valid ID moves money once and the sum stays fixed. |
| [JavaScript](https://techvisual-fresher-roadmaps.techvisual.pages.dev/programming/javascript?unit=project-weather-dashboard) converts supplied temperatures | Coordinate responses arriving out of order | Replace the fixed lookup with two local promises. Select town A then B, resolve B first, then A. The result still names B and shows B's reading even at zero degrees. |
| [TypeScript](https://techvisual-fresher-roadmaps.techvisual.pages.dev/programming/typescript?unit=project-typed-api-client) checks a room response at runtime | Validate a new data shape before using it | Add a room capacity. Reject four available seats in a room of three, a missing capacity and text in place of a number. Zero available in a room of three is valid. |
| [Rust](https://techvisual-fresher-roadmaps.techvisual.pages.dev/programming/rust?unit=project-task-processor) checks totals and two worker threads | Handle a failed worker without announcing partial success | Supply one worker with a simulated error. The coordinator reports failure, joins both workers and publishes no final total. The unchanged healthy run still passes. |

## Where to test transfer across the 30 paths

The first column gives the exact slug under `/career-paths/`. The second links a task on that guide and describes the evidence it supplies. The next two columns name a gap in the evidence and a way to test it. Use a fresh fixture, local mock, drawing or written decision where the current simulation has fixed inputs. Do not run these exercises on live systems.

### Software delivery and operations

| Path | Guided evidence | Skill to check | Independent exercise and expected evidence |
|---|---|---|---|
| qa-engineer | [Refund mapping](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/map-refunds) tests $50 and $51 | Turn a rule into boundary tests | Change the rule to “review at $25 or more.” Write cases before running them. $24.99 bypasses review, $25 and $25.01 require it. |
| qa-automation | [Parallel runs](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/parallel-runs) isolates shared carts | Distinguish instability from a real defect | Give two parallel workers separate carts and seed a wrong total in one. Both reports survive, only the bad cart fails and the result repeats in reverse order. |
| devops | [Deployment pipeline](https://techvisual-fresher-roadmaps.techvisual.pages.dev/projects/cicd-container-pipeline) requests a tagged build and rollback | Verify recovery from a new release | In a local mock, make the new version start but fail checkout. Stop promotion, restore the previous image and demonstrate a successful order on that version. |
| cloud | [Recovery](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/managed-recovery) separates zone failure from deleted data | Reason about data loss | A write at 10:10 disappears at 10:15. The replica also lost it. Identify which of the 10:00 and 10:12 snapshots contains it and which later writes need replay. |
| platform | [Kubernetes deployment](https://techvisual-fresher-roadmaps.techvisual.pages.dev/projects/kubernetes-app-deploy) calls for configuration and probes | Design safe defaults for another team | Hand over two app configurations. A missing required setting must block the bad rollout while the working release continues to serve requests. |
| sre | [Dashboard](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/request-dashboard) isolates a slow operation | Detect a monitoring blind spot | A chart shows no errors and zero requests during a known busy interval. Use a separate test request to distinguish a collection outage from failed service. Document the two possible results. |
| security | [Role review](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/role-review) checks a read-only role and an expired session | Test ownership as well as identity | Make a decision table for two fictional teams. An active reader sees only their own team's reports, cannot write and loses access at expiry. Verify each denial. |
| network-engineer | [VPN](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/vpn-monitor) restores a missing remote route | Separate name resolution from reachability | A remote name fails but the same service is reachable at its known address. Check the resolver record, preserve the route and verify the corrected name from both networks. |
| solutions-architect | [Private network](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/private-network) restricts office access | Revise a design under a new constraint | A second office needs HTTPS access. Draw routes and access rules. Verify both offices can connect, an unrelated source cannot and no extra port opens. |
| aws | [S3 access](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/aws-s3-access) separates listing from reading for one role | Transfer a narrow grant | Add a second reporting prefix for another team. List allowed actions and resources. Each role can read its own report, neither can write or read the other's. Scope remains S3 object access. |
| azure | [Blob access](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/azure-blob-access) distinguishes management and data permissions | Check the scope of a role assignment | Move reports into a new container. Show which data role the app identity needs there and why a generic Reader grant is insufficient. Payroll and writes stay denied. |

### AI and data

| Path | Guided evidence | Skill to check | Independent exercise and expected evidence |
|---|---|---|---|
| ai-engineer | [Documentation assistant](https://techvisual-fresher-roadmaps.techvisual.pages.dev/projects/rag-assistant) asks for citations and abstention | Diagnose stale evidence | Supply conflicting return policies with effective dates. For a dated order, cite the policy in force. Remove that policy and show why the assistant should ask for evidence. |
| inference-engineering | [Serving lab](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/inference-serving) compares batching with a serial baseline | Account for rejected work | Compare two runs with 100 requests each. One completes 100, the other completes 85 faster. Under a maximum of two rejections, disqualify the second even if its latency looks better. |
| agentic-ai | [Tool project](https://techvisual-fresher-roadmaps.techvisual.pages.dev/projects/tool-using-agent) specifies approvals and loop limits | Reconcile an uncertain outcome | A write times out after approval. Given a mock ledger with that operation already recorded, confirm the intended entity and amount, issue no second write and flag any mismatch for review. |
| ai-quality | [Evaluation](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/ai-evaluation) grades support for claims in eight cases | Separate faithfulness from useful completion | A reply quotes the correct price but ignores the requested delivery date. Score support and task completion separately. Add an example with an invented date that must fail support. |
| ml-engineer | [Training lab](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/ml-training) removes a leaking feature | Define the prediction instant | Predict late deliveries at dispatch. Remove actual arrival time and any field derived from it. Show the score before and after on the same held-out orders. |
| data-engineer | [Pipeline replay](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/pipeline-replay) retries an identical file | Accept a correction without duplication | Process version 2 of an order before version 1, then replay version 2. Exactly one row remains with the newer amount and its source version. |
| data-scientist | [Checkout experiment](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/checkout-experiment) tests missing exits and cost | Recognise a biased denominator | Both variants have 1,000 assignments and 100 purchases. B records only 800 visits. Explain why 100/800 is misleading and hold the release until missing records are reconciled. |
| data-analyst | [Sales analysis](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/sales-analysis) cleans orders before grouping them | Recognise duplicates introduced by a join | Join a $20 order to two matching customer rows. Show the inflated $40 total, resolve the duplicate key and reconcile the result to $20. |
| database-engineer | [Database lab](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/database) checks index selection | Measure read and write trade-offs | Add frequent inserts to a local lookup workload. Compare the same query, result rows and insert times before and after indexing. Justify retaining or removing the index against a stated target. |
| etl-testing | [Reconciliation](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/etl-reconciliation) checks keys, amounts and replay | Detect errors hidden by equal totals | Swap two unequal amounts while preserving IDs and the total. The report should flag both rows by ID and pass after correction and replay. |

### Applications, product work and subject courses

| Path | Guided evidence | Skill to check | Independent exercise and expected evidence |
|---|---|---|---|
| frontend | [Order details](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/detail-route) handles a deep link and retry | Preserve user input after failure | Recreate a short editable form. Simulate a timeout. The value survives, the error is announced and a keyboard user can retry successfully. |
| backend | [Order service](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/rest-orders) verifies validation and restart | Prevent duplicate writes | Replay a successful request after losing its reply. Return the same receipt and show only one stored order. Reusing the same key with a different quantity must not alter it. |
| fullstack | [Checkout](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/responsive-checkout) wires a responsive form | Keep the page and the server consistent | The page shows a price of 4 but the service now quotes 5. Require renewed confirmation before saving. Three items produce one receipt for 15 after confirmation. |
| mobile | [Release](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/mobile-release) restores a draft after process death | Preserve a draft across a format change | Rename a field in a local saved draft. Upgrade twice and show the original text exactly once. An empty draft still opens without an error. |
| business-analyst | [Refund interview](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/map-refunds) resolves an approval threshold | Clarify interacting requirements | Add “VIPs skip review” and “high-value refunds always require review.” Identify the conflict, ask the owner to set precedence and cover all four combinations in a decision table. |
| fde | [API testing](https://techvisual-fresher-roadmaps.techvisual.pages.dev/labs/api-testing) exercises errors and pagination | Adapt a client to a customer's interface | A mock partner sends two overlapping pages of orders. Reconcile unique IDs, demonstrate a failed second page and disclose an incomplete result until retry succeeds. |
| data-structures | [Ticket dispatch](https://techvisual-fresher-roadmaps.techvisual.pages.dev/projects/ticket-priority) orders equal priorities by arrival | Update a waiting item | Escalate the last ticket above the others. It leaves first, is never dispatched twice and the remaining ties preserve arrival order. |
| algorithms | [Search audit](https://techvisual-fresher-roadmaps.techvisual.pages.dev/projects/search-audit) separates sorting and lookup work | Decide when preparation pays off | Sorting costs 30 comparisons. Each linear search costs 8 and each sorted lookup costs 3 in this example. Show a tie after six searches and a saving after seven. |
| quantum-computing | [Measurement project](https://techvisual-fresher-roadmaps.techvisual.pages.dev/projects/quantum-evidence) counts mismatched bit pairs | Distinguish observation from explanation | Given counts 410, 90, 90, 410 for 00, 01, 10, 11, calculate 180 mismatches in 1,000 shots. Explain why those counts alone cannot determine which device component caused them. |

## Moderated Python study · proposed protocol

Use the same preview throughout the study. The linked branch alias can advance between sessions, so record the unique preview hostname and open that hostname for both sessions. Progress belongs to a single browser profile and origin. For example, the branch alias cannot read attempts made on a unique preview hostname.

Use two or three volunteers with no prior coding experience for a first round of usability observations. Try at least one physical phone and one laptop. Allow assistive technology and the learner's preferred spoken language. Use an empty browser profile on the study device and synthetic values. Do not collect names, contact details, recordings, code, account data or browser identifiers. Do not clear anyone's normal profile.

1. **Start without coaching.** Say “Imagine you want to learn Python from the beginning. Show me where you would start.” Observe whether the learner finds the first lesson, can describe an input and can run a changed example. Ask “What changed in memory? What appeared on screen?” Let the learner stop and return between sessions.
2. **Learn at the learner's pace.** Ask the learner to reach the shop practice and work through the stock and discount tasks. Ask for a prediction before running. Allow help during learning and note which concept required it. Do not rush a novice into advanced tasks. For later sessions, use checkout and returns only after the learner can explain a loop, a condition and a function.
3. **Immediate transfer.** After stock and discount, open a blank [Python editor](https://techvisual-fresher-roadmaps.techvisual.pages.dev/programming/python?unit=editor) and remove any sample. Read only this brief. “A customer requests a positive number of seats. If enough seats are left, sell the whole request. Otherwise sell none. Print the remaining seats. Give the starting count and request names so you can try other values.” Ask the learner to choose a test. Then try the checks below without showing the expected answers.
4. **Delayed transfer, 24–48 hours later.** Before reopening previous answers, start with a blank editor. “A box holds at most 12 books. A delivery arrives. Accept the entire delivery only if it fits. Print the number of books now in the box.” Ask the learner to explain how equality changes the result. Record any practice between sessions. For advanced learners, ask them to add a rejected order to their checkout tests and prove stock is unchanged.
5. **Diagnose and explain.** Show a version that rejects an exact fit. Ask “Which input exposes this mistake? What rule did the program get wrong? How would you prove the repair?” Have the learner retest the boundary and one neighbouring case. For a capstone, ask another person to follow the README and reproduce a failing and repaired case with the supplied local tests. Record an unavailable computer as an access barrier.
6. **Offer help after the independent attempt.** Ask whether they want a hint. First restate the business rule, then point to the relevant lesson, then demonstrate a different example only if requested. After any intervention, record a separate assisted attempt. A passed rerun with a hint cannot replace the first observation.

| Reviewer only | Within limit | Exact fit | Over limit |
|---|---|---|---|
| Seats available, seats requested → remaining | 8, 3 → 5 | 8, 8 → 0 | 8, 9 → 8 |
| Books already packed, books delivered → packed | 7, 4 → 11 | 7, 5 → 12 | 7, 6 → 7 |

For each session use an anonymous paper tally. Record the task, device class, stage reached, first obstacle, prediction, three observed outputs, repair and explanation. Mark each observation **independent**, **assisted**, **unresolved** or **not attempted**. Record compiler feedback separately from opening a hint, consulting an example or receiving guidance. An independent solution must work on new inputs and the learner must explain the boundary in their own words. A keyboard problem or an unsupported Python instruction is a product issue to investigate separately.

Before reusing the approach elsewhere, review immediate and delayed attempts separately. If the same step repeatedly needs prompting, revise the explanation or controls and try another fresh problem with new learners. If only the delayed task fails, improve retrieval practice before extending the sequence. Record observed counts with their denominators, including missed follow-ups. A small study can identify blockers but cannot establish professional readiness across all courses.


### Observation sheet for one volunteer

Copy onto paper, one sheet per learner. Use the same sheet on the second day. Do not put identifying information on it.

| Observation | Day one | Day two |
|---|---|---|
| Device class and task | | |
| First step the learner found without help | | |
| First point of confusion | | |
| Prediction and explanation before running | | |
| Test the learner chose | | |
| Within, exact and over limit outputs | | |
| Error the learner found and repaired | | |
| What the learner explained in their own words | | |
| Feedback, hint or assistance used | | |
| Independent, assisted, unresolved or not attempted | | |
| One improvement to test next time | | |
