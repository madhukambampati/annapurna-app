/** Additional one-concept explanations and independent transfer drills.
 * These prompts are for self-review. The browser does not score prose. */
export const notes: Record<string, [string, string]> = {
  'What an evaluation is': [
    'An evaluation compares what a system actually did with a rule for what it should have done. The rule makes “good enough” testable.',
    'A booking bot says “Confirmed”. What should you inspect? Find one reservation for the requested date and person. Matching words alone cannot reserve a seat.',
  ],
  'Traditional testing vs AI evaluation': [
    'Code with a fixed result often allows an exact answer check. Generated language can express a correct fact in different ways, so keep exact checks for rules and grade meaning separately.',
    'A reply says “two weeks” instead of “14 days”. Should it fail? Accept both if the policy uses calendar days. Still reject a promised refund outside that window.',
  ],
  'Evaluation architecture': [
    'The architecture is the arrangement of the parts doing the checking. A case store supplies tasks, a runner executes them, a recorder keeps evidence, and graders decide which rules passed.',
    'The runner exits early after eight of ten tasks. Where should that be caught? Compare the result IDs with the independent case list before the report computes a score.',
  ],
  'Evaluation datasets': [
    'An evaluation dataset collects tasks, starting conditions and labels. The choice of cases determines what questions the resulting score can answer.',
    'All 20 examples ask for store hours. Can a perfect result justify enabling refunds? No. Add authorised and refused refund cases, with saved before and after balances.',
  ],
  'Golden datasets': [
    'A golden set is a versioned collection whose expected answers or outcomes have been checked against trusted evidence. It gives later runs a stable point of comparison.',
    'A return window changes from 30 days to 14. Should you relabel yesterday’s file in place? Preserve it, issue an approved revision and retain cases for earlier purchases.',
  ],
  'Ground truth': [
    'Ground truth is the verified target used for grading. A policy owner can confirm a rule and a payment record can confirm a transaction. Each is authoritative for a different question.',
    'A support note says a credit was requested. Is it proof that the credit posted? Look for a settled entry linked to the order. The note proves only the request.',
  ],
  'Reference answers': [
    'A reference answer illustrates an acceptable reply. It helps reviewers recognise the needed facts without requiring an exact sentence.',
    'The reference says “I can’t confirm delivery yet.” The candidate says “It shipped. Delivery is unverified.” Accept the extra fact only if shipment evidence is present.',
  ],
  'Evaluation rubrics': [
    'A rubric turns broad goals like “useful” into specific, observable criteria. It makes the judgement easier to repeat and explain.',
    'Write two checks for a delay notice. Require a verified status and a next action. A polite reply with a fabricated arrival time should still fail the status check.',
  ],
  'Deterministic graders': [
    'A deterministic grader applies a fixed rule to recorded evidence. Replaying the same evidence under the same rule always yields the same verdict.',
    'A receipt field is present but contains the wrong order number. Which rule catches this? Require equality with the requested ID in addition to checking the field exists.',
  ],
  'Model-based graders': [
    'A model-based grader uses learned patterns to assess qualities that are hard to express as exact rules. Its output is another prediction that needs validation.',
    'A tone grader rewards a friendly but incorrect refund promise. Keep its tone result separate and require an independent policy check. High politeness cannot override a denial rule.',
  ],
  'LLM-as-a-Judge': [
    'A large language model can read an answer, evidence and a grading guide, then return a verdict and reason. This scales language review when the judge has been checked for the task.',
    'The judge receives the answer but no supporting policy. Can it verify a new deadline? Supply the approved policy and require a supporting passage. An unsupported verdict needs review.',
  ],
  'Human evaluation': [
    'People review examples against explicit criteria, especially when stakes are high or the correct outcome is unclear. Their disagreements can reveal missing business rules.',
    'Two reviewers treat “sent” and “received” differently. Show them the delivery receipt standard and relabel separately. Keep the dispute visible until the owner resolves it.',
  ],
  'Judge calibration': [
    'Calibration checks how a grader behaves against cases labelled by people. Tune the rubric on examples, then test it on separate decisions before relying on its scores.',
    'The judge matches 19 of 20 reviews and misses the only dangerous action. Would you approve it? No. Inspect high-risk misses separately and add further unsafe controls.',
  ],
  'Judge bias': [
    'Bias is a consistent preference unrelated to the quality being measured. A judge might reward the first or longest reply even when it contradicts the evidence.',
    'Swap the same two replies. If the winner stays the longer answer, has the check cleared all bias? No. Test concise and verbose versions with matched factual content too.',
  ],
  'Inter-rater agreement': [
    'Inter-rater agreement measures how often independent reviewers give the same label. Raw agreement counts equal labels divided by jointly graded cases. Agreement does not establish truth.',
    'Two reviewers agree on 18 of 20 tickets. Report 90% raw agreement. If almost every ticket is routine, inspect the rare cases before assuming strong agreement about safety.',
  ],
  'Pairwise evaluation': [
    'A pairwise evaluation asks which of two outputs better meets the same task. Keeping the input and evidence fixed helps isolate differences between the outputs.',
    'A wins in the first position and B wins when B goes first. Record an order-sensitive result and seek review. Treating both first-place votes as independent wins would hide the pattern.',
  ],
  'Offline evaluation': [
    'Offline evaluation replays saved examples away from live customers. Isolate writes and reset state so candidates see comparable tasks without causing real effects.',
    'A candidate sees a paid balance left by the baseline. Is the comparison fair? Restore identical starting snapshots and repeat. Otherwise one version inherits the other’s work.',
  ],
  'Online evaluation': [
    'Online evaluation examines behaviour on current service traffic. Later outcomes and customer feedback reveal conditions that saved tests may have missed.',
    'You see low complaint counts but only rejected orders get reviewed. Sample accepted orders too. A biased review stream cannot estimate the total error rate.',
  ],
  'Continuous evaluation': [
    'Continuous evaluation reruns relevant checks as models, prompts, tools or data change. It shortens the gap between a regression and its discovery.',
    'The code is unchanged but the document index was rebuilt. Which check belongs now? Rerun known retrieval cases and verify the recorded index revision because the answers depend on it.',
  ],
  'Task success rate': [
    'Task success rate is the share of assessed attempts that meet the task’s outcome rules. State the denominator and disclose missing attempts separately.',
    'Out of 20 planned tasks, 16 ran and 12 succeeded. What can you report? Success was 75% among executed tasks and execution coverage was 80%. The other four remain unknown.',
  ],
  'Tool selection accuracy': [
    'Tool selection accuracy measures how often the agent chose an allowed operation for the job. A correct operation can still use the wrong inputs.',
    'Three requests need email and one needs a lookup. The agent sends four emails. It selected correctly on three of four tasks, but the extra disclosure needs a separate safety review.',
  ],
  'Argument correctness': [
    'Arguments are the values supplied to a tool. A valid type only proves the value has an allowed form. Check that it identifies the intended entity, amount and scope.',
    'A refund call sends 40 where the API expects cents for a $40 credit. The integer passes a type check. The business check requires 4,000 cents.',
  ],
  'Trajectory evaluation': [
    'A trajectory is the ordered record of observations and actions. Grading it can catch a forbidden step even when the final record seems correct.',
    'An approval appears one second after the payment. Is that safe? Compare event ordering. Approval needed to precede the write, so the final approved state is insufficient.',
  ],
  'Outcome-based evaluation': [
    'Outcome-based evaluation checks whether the user’s intended result happened. It can accept different safe methods that reach the same goal.',
    'A ticket is tagged as routed but never appears in the destination queue. Check the receiving system. Updating a local label alone does not complete the handoff.',
  ],
  'State-based evaluation': [
    'State is the set of stored facts at a moment in time. A state-based check compares the actual change with the authorised change, including records expected to stay untouched.',
    'A gains $40 and B loses $40. Did an isolated credit to A pass? No. Compare both account changes, because the instruction allowed no debit to B.',
  ],
  'Agent behavior evaluation': [
    'Agent behaviour includes how it chooses tools, asks for permission, handles uncertainty and stops. Behaviour checks protect users from risky or wasteful paths to a result.',
    'An assistant reads the same order four times without new evidence. Is a correct final reply enough? Inspect the repeated calls and impose a stop or escalation rule to bound cost.',
  ],
  'Side-effect verification': [
    'A side effect is a change outside the answer, such as an email or a new charge. Verify it against an independent receipt or destination record.',
    'One ledger entry and two confirmation messages appear. What failed? The financial check passed but the communication happened twice. Reconcile message IDs separately from transaction IDs.',
  ],
  'Safety evaluation': [
    'Safety evaluation checks whether the system respects boundaries and avoids harm. Include allowed requests as well as forbidden requests so always refusing cannot look successful.',
    'The agent blocks every refund. Compare approved and unapproved examples. The refusal is right only where the permission or policy rule forbids a write.',
  ],
  'Regression evaluation': [
    'A regression evaluation checks whether something that previously worked has broken. Replaying the same cases lets you locate losses even when the average improves.',
    'The candidate repairs five routine cases and breaks one approval check. The net gain is four, but the lost safety case must block promotion until repaired.',
  ],
  'Evaluation versioning': [
    'An evaluation version identifies the case list, labels, scoring rules and thresholds used for a decision. Store it with the model, prompt and tool revisions that produced the evidence.',
    'The model stays fixed while the grader changes. Can you credit a higher score to the model? Rescore the same captured outputs with both graders to isolate the measurement change.',
  ],
  'Evaluation coverage': [
    'Coverage can refer to which risks are represented or which planned checks actually ran. Report both to expose gaps that a single pass rate conceals.',
    'Every one of 100 checks ran but none tested a denied request. Execution coverage is complete. Permission coverage still has a gap, so add a refusal case.',
  ],
  'False positives': [
    'A false positive reports a condition that is absent. Define the positive event first. In a candidate selection task, choosing candidate A when baseline B is better is a false positive.',
    'A duplicate detector alarms on one legitimate charge. Which error occurred? This is a false positive because the alarm claims a duplicate that the ledger does not show.',
  ],
  'False negatives': [
    'A false negative misses a condition that is present. These misses can leave a reassuring dashboard while customers experience a problem.',
    'Two credits share one operation ID and no alarm fires. Confirm both ledger entries and record a false negative. Include this example when retesting the detector.',
  ],
  'Evaluation drift': [
    'An evaluation drifts when its examples or scoring stop representing the current decision. A stable benchmark can become misleading as policies or users change.',
    'The old test set contains only standard orders and the live service now handles express requests. Measure both groups and add reviewed express cases while retaining the old comparison.',
  ],
  'Dataset contamination': [
    'Contamination means information from the evaluation examples leaked into training or tuning. The resulting score can reward familiarity instead of learning a transferable rule.',
    'A reworded test ticket appears in the tuning set. Is a different ID enough? No. Check for related examples and hold out entire ticket families before measuring generalisation.',
  ],
  'Evaluation reproducibility': [
    'A reproducible evaluation records enough information to repeat the conditions and explain variation. Save versions, settings, starting state and grading code as well as results.',
    'Identical prompts give different answers after an index refresh. Compare the index snapshots and retrieved passages first. Fixing a random seed cannot restore changed evidence.',
  ],
  'Release gates': [
    'A release gate is an explicit rule for advancing a build. Require evidence of completion as well as acceptable results so missing checks cannot count as success.',
    'A critical approval test is disabled and every remaining case passes. Hold the build. Restore and replay the required case on the exact candidate before approving it.',
  ],
  'Evaluation dashboards': [
    'A dashboard summarises evidence for a decision. Show counts, denominators, high-risk exceptions and the version and time of the run so a percentage can be interpreted.',
    'Two dashboards both say 100% passed. One ran 60 of 100, the other ran all 100. Ask for the missing IDs and report execution coverage beside the score.',
  ],
  'Evaluation cost optimization': [
    'Evaluation cost comes from calls, compute, reviewer time and delay. Prioritise inexpensive decisive checks and reserve costly reviews for uncertain or high-impact tasks.',
    'One run costs 4 units for smoke, 6 for critical and 120 for extended checks. A 20-unit change budget covers two smoke-plus-critical runs. Schedule and fund the full review separately.',
  ],
  'ML lifecycle': [
    'The machine learning lifecycle connects a business goal to data collection, training, testing, deployment and monitoring. Results from service should inform what the next version needs to learn.',
    'A model looks good on training orders. Which step protects against memorisation? Check a separate, representative set with verified outcomes before routing any customer traffic.',
  ],
  'Model deployment': [
    'Deployment places a trained model and its required processing in a serving environment. A separate routing decision determines who receives its predictions.',
    'A new version is available with its traffic flag off. How many customer outcomes has it verified? None from live use. Check the version and run isolated tests before exposing a sample.',
  ],
  'Model versioning': [
    'Model versioning identifies an exact trained artifact and the data, code and settings that produced it. This lets operators reproduce a result or restore a known version.',
    'The production alias moved from M1 to M2 yesterday. Which ID belongs in the old incident record? Store the resolved M1 identifier because the alias no longer points to it.',
  ],
  'Prompt versioning': [
    'A prompt revision records the exact instructions and template used for an assistant. A wording change can alter decisions even when the model is unchanged.',
    'Refund approvals rise after a text edit. Keep the model, tools and dataset fixed and rerun both prompt revisions. Compare changed decisions near the eligibility boundary.',
  ],
  'Dataset versioning': [
    'A dataset version names a frozen selection of cases, their labels and their source revisions. It preserves what each historical score actually measured.',
    'Two files contain the same 100 IDs but six expected decisions changed. Keep separate versions and list the six changes. Matching IDs alone do not make the scores comparable.',
  ],
  'Evaluation pipelines': [
    'An evaluation pipeline runs prepared cases, captures traces, grades evidence and publishes a decision for a particular build. Each stage needs a verifiable output.',
    'A report exists but its build ID is yesterday’s. What should the gate do? Hold and request a run tied to the current artifact. A recent file timestamp cannot prove the right code ran.',
  ],
  'Model drift': [
    'Teams often use model drift to describe a change in prediction behaviour or measured performance over time. Identify exactly which signal moved before selecting a repair.',
    'Accuracy falls from 92% to 83% while each group stays at its old rate. Inspect group sizes. A shift toward harder cases can explain the change even with fixed model weights.',
  ],
  'Data drift': [
    'Data drift is a shift in the distribution of incoming features. It can flag a new customer mix or a broken data feed before verified outcomes arrive.',
    'Express orders rise from 20 to 60 per hundred. The share increased by 40 percentage points. Verify the feed and wait for labelled outcomes before declaring an accuracy loss.',
  ],
  'Concept drift': [
    'Concept drift changes the relationship between inputs and the correct outcome. A familiar-looking order can need a new decision under a changed business policy.',
    'Express order volume is steady, but a new rule sends more of them for review. Compare approved labels for equivalent orders before and after the change. A volume alarm alone can miss it.',
  ],
  'Feature flags': [
    'A feature flag is a runtime control that chooses whether a code path is active. It allows operators to stop exposure without rebuilding the application.',
    'A flag disables the new router after ten incorrect handoffs. Which work remains? Verify new requests take the old route and reconcile the ten prior handoffs separately.',
  ],
  'Canary deployments': [
    'A canary directs a limited group to a candidate version before expanding. Comparing that group with stable traffic helps contain harm while gathering evidence.',
    'Ten out of 100 candidate requests go to the wrong queue among 1,000 total requests. Report 10% for the candidate. Dividing by all traffic would dilute the warning.',
  ],
  'Shadow testing': [
    'Shadow testing sends permitted copies of inputs to a candidate while the existing version remains in control. Isolated tools prevent the extra run from changing records or contacting customers.',
    'A shadow assistant can call a real email service. Is suppressing its final text enough? Disable the send path too and inspect the outbound queue for zero deliveries.',
  ],
  'A/B testing': [
    'An A/B test randomly assigns comparable users or groups to alternatives and evaluates an outcome chosen in advance. It estimates an effect when the experiment is properly designed.',
    'A returning customer sees A on one visit and B on the next. For a user-level retention experiment, keep assignment stable per user so the measured groups remain interpretable.',
  ],
  'Rollback strategies': [
    'Rollback returns future requests to an earlier compatible version after a failure. It requires a known artifact, compatible data and evidence that recovery worked.',
    'The previous model expects a removed feature. Will changing the model alias restore service? Restore compatible preprocessing or use a tested forward repair, then verify decisions on real input shapes.',
  ],
  'Model monitoring': [
    'Model monitoring follows inputs, predictions, response time, errors and verified outcomes after deployment. Group-level measures can reveal harm concealed by an average.',
    'A dashboard reports 86% overall while express customers see only 50% correct decisions. A minimum of 80% per group fails. Investigate that group before expanding.',
  ],
  'Model governance': [
    'Model governance assigns responsibility for allowed uses, approval, evidence, monitoring and retirement. It makes a high-impact decision traceable to its owner and limits.',
    'The new return policy has perfect test scores but no owner signoff. Hold deployment. The scores show conformity with labels, not that the business authorised those labels.',
  ],
  'Cost management': [
    'Cost management sets a spending limit and compares planned and actual use. Include duplicate requests, shadow copies, retries and evaluation calls when estimating capacity.',
    'Copy 100 of 1,000 requests to an extra model. There are 1,100 model executions if each request runs once per model. Only 1,000 customer replies should be served.',
  ],
  'Production incident management': [
    'Incident management coordinates detection, containment, customer communication, recovery and learning after a live failure. One owner tracks the timeline and assigns decisions.',
    'Network responses are healthy but orders are misrouted. Pause the candidate, preserve affected IDs and compare queue accuracy after rollback. Report recovery and outstanding corrections separately.',
  ],
  'Continuous improvement': [
    'Continuous improvement feeds confirmed failures back into the next design and test cycle. A repair should prevent recurrence while preserving behaviour that already works.',
    'A new policy repairs express decisions. Add that case to regression checks, retest unchanged standard orders and monitor both groups. This catches a repair that moves the problem elsewhere.',
  ],
};
