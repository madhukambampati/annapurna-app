/** The first paragraph asks a concrete prediction. The second explains how to check it. */
export const notes: Record<string,[string,string]> = {
  'Probability fundamentals': [
    'Probability describes how likely an event is, on a scale from zero to one. If each request succeeds with probability 0.75, how many failures should you expect across 100 requests?',
    'Expect 25 failures because each has failure probability 1 − 0.75 = 0.25. This is an average over many batches. An individual batch need not contain exactly 25.'
  ],
  'Independent events': [
    'Events are independent when learning one result does not change the chance of the other. With independent 75% attempts, what chance follows three consecutive failures?',
    'The next chance is still 75%. Compare the recovery rate after failures with the overall rate. A persistent outage can break the independence assumption.'
  ],
  'Conditional probability': [
    'A conditional probability uses only cases satisfying a stated condition. Of 100 workflows, 80 reached approval and 60 were approved. What share passed once they reached approval?',
    'Use 60 of the 80 eligible cases, or 75%. The 60% rate across all workflows also includes 20 that never reached the decision.'
  ],
  'Correlated failures': [
    'Failures are positively correlated when seeing one makes another more likely. Two providers both use the same unavailable identity service. Will switching providers restore access?',
    'Check the failing stage in each trace. Both attempts stop at identity verification, so switching providers alone cannot restore service. Test independent failure paths before claiming redundancy.'
  ],
  'Consecutive success probability': [
    'A successful streak means every run in a particular group succeeds. What are the odds of three consecutive wins at a fixed independent rate of 75%?',
    'Set three attempts and no shared outcomes. The chances shrink from 75% to 56.25% to 42.19% because another win is required at every step. Finding a streak anywhere in a longer series is a different question.'
  ],
  'Pass@k': [
    'Pass@k asks whether a group of k attempts includes at least one success. When would one usable answer from three attempts be sufficient?',
    'If a reliable verifier can select one safe draft before any action, one win qualifies. At 75% independent success, all three miss with probability 1.5625%, leaving 98.4375% with at least one win.'
  ],
  'Pass^k': [
    'Pass^k requires all k attempts to succeed on the same task. A replay returns correct, wrong, correct. Which metric would reject the group?',
    'Pass^3 rejects it because the second result failed. Pass@3 accepts it. For repeated unattended actions, inspect each resulting state and check for harmful side effects as well.'
  ],
  'Accuracy': [
    'Accuracy is the fraction of all decisions that were correct. Would 95% accuracy be enough if only five of 100 orders were duplicates?',
    'Allow every order. The 95 valid ones count as correct, but all five duplicates escape. Check the duplicate row and the harm from those five decisions before accepting the score.'
  ],
  'Precision': [
    'Precision asks how many raised warnings were genuine. A team reviews eight flagged orders and confirms six duplicates. What share of the queue was useful?',
    'Six out of eight gives 75%. The other two were false alarms. With an empty review queue this fraction has no denominator, so precision is unassessed.'
  ],
  'Recall': [
    'Recall asks how many real cases were detected. The ledger has ten duplicates but only six were flagged. How many escaped?',
    'Four escaped, so recall is 6 divided by 10, or 60%. Inspect the unflagged orders too. Looking only at the alerts would hide all four misses.'
  ],
  'F1 score': [
    'F1 combines precision and recall into one balance measure. Four correct alerts, two false alerts and two missed cases give which score?',
    'Double the correct alerts and divide by that count plus both kinds of error. That gives 8 / 12, about 66.67%. Adding more correctly ignored valid orders leaves F1 unchanged.'
  ],
  'Confusion matrix': [
    'A confusion matrix compares a decision with independently established truth. Where does a valid order that was stopped belong?',
    'Use the valid row and the flagged column. It is a false positive. Confirm that the four cell counts add up to every independently labelled order exactly once.'
  ],
  'Success rate': [
    'Success rate counts accepted outcomes among the trials you defined. An agent completed eight of ten tasks, but two needed a second call. Should the denominator be ten or twelve?',
    'For task success, use ten tasks, giving 80%. Record twelve calls separately to measure resource use. Combining tasks and calls changes the question.'
  ],
  'Failure rate': [
    'Failure rate counts observed failures among eligible trials. Of 100 scheduled cases, 60 ran and three failed. Is failure rate 3%?',
    'Among executed cases the failure rate is 3 / 60 = 5%. Report the other 40 as missing. Calling those successes would make an incomplete evaluation look safer.'
  ],
  'Sample size': [
    'Sample size counts the observations supporting an estimate. Can four runs with three wins support the same confidence as 400 runs with 300 wins?',
    'Compare one group of four with 100 independent groups. The observed rate stays 75% while the interval narrows. Repeating a stored result cannot supply independent evidence.'
  ],
  'Confidence intervals': [
    'A confidence interval gives a range of plausible rates under a sampling model. Does a 75% observation from four trials demonstrate a rate above 70%?',
    'The 95% Wilson interval is roughly 30% to 95%. It includes 70%, so this sample does not establish the improvement. The 95% describes the method over repeated samples.'
  ],
  'Statistical significance': [
    'A result is statistically significant when the evidence crosses a threshold set in advance under a stated null model. Does an interval of 61% to 69% support a goal above 70%?',
    'A two-sided 5% score test using the corresponding 95% Wilson interval indicates a difference in the wrong direction. Decide separately whether the size of that change matters in practice.'
  ],
  'Variance': [
    'Variance measures spread by averaging squared distances from a mean. Which complete two-request window is more variable, 10 and 30 ms or 20 and 20 ms?',
    'Both means are 20 ms. The first window has population variance (100 + 100) / 2 = 100 ms². Both distances in the second window are zero.'
  ],
  'Outliers': [
    'An outlier is a value unusually far from others. In a hundred requests, one took four seconds while the rest took 80 ms. Which summary might miss it?',
    'Nearest-rank P99 still shows 80 ms because the delay is in slot 100. Inspect the maximum and its trace. Verify the measurement before treating the user impact as noise.'
  ],
  'Severity-weighted metrics': [
    'A weighted penalty assigns different harm to different mistakes. Which costs more when one missed duplicate counts eight points and one false alarm counts one?',
    'One missed duplicate costs more than five false alarms, 8 versus 5. Try the same comparison with a two-point miss. The preferred trade-off changes, so document how the weights were agreed.'
  ],
  'Risk-based evaluation': [
    'Risk-based evaluation gives priority to likely or harmful failures. Should a model with higher average accuracy ship after an unauthorized transfer?',
    'Block the transfer path, preserve the failing case and validate the permission check. A rare irreversible action may justify a hard release rule even when the overall score improves.'
  ],
  'Averages vs percentiles': [
    'The mean shares total time equally across requests. A percentile asks how long a particular fraction waited at most. Can a 164 ms mean conceal a 900 ms P95?',
    'Use 92 requests at 100 ms and eight at 900 ms. Their total is 16,400 ms. Slot 95 is inside the slow group, so it records the delay the mean conceals.'
  ],
  'P50, P95 and P99': [
    'Sort response times from fastest to slowest. Nearest-rank percentiles select the first position reaching the requested share. With 90 observed timings, which slots give P50, P95 and P99?',
    'Round each rank upward. Use slots 45, 86 and 90 respectively, counting from one. Another estimator may interpolate, so record the method with the dashboard.'
  ],
  'Error budgets': [
    'An error budget is the amount of poor service a goal permits. A 30-day period has 43,200 minutes. How much remains at 99.9% after two 20-minute outages?',
    'The allowance is 0.1% of 43,200, or 43.2 minutes. Subtract 40 minutes to get 3.2. Check remaining risk before starting another rollout.'
  ],
  'SLI, SLO and SLA': [
    'A service level indicator measures what happened. A service level objective sets an internal target. A service level agreement records the commitment to a customer. Can the target fail while the agreement holds?',
    'Try 99.8% measured availability against a 99.9% objective and a 99.5% agreement on the same clock. The internal objective fails while the agreement holds. Real contract windows and exclusions can differ.'
  ],

  'Reliability engineering': [
    'Reliability engineering makes a service meet user expectations through measurable goals and tested safeguards. A server stayed up all day while checkout failed. What should you measure?',
    'Count confirmed purchases among eligible attempts and break down failed stages. A running process can still lose orders, so monitor a user outcome beside process health.'
  ],
  'Resilience': [
    'Resilience describes how a system withstands disruption and recovers. A frozen worker starts again, but two expected receipts are missing. Has the system recovered?',
    'Compare completed receipts with the schedule. Replay safe missing jobs or reconcile their state. New successes alone leave the earlier gaps unresolved.'
  ],
  'Availability': [
    'Availability is the fraction of time or eligible requests for which a service is usable. How does one hour down affect a 30-day time-based measure?',
    'Subtract 60 from 43,200 minutes. Dividing 43,140 by 43,200 gives about 99.861%. A peak-hour outage may affect far more users than an overnight outage of equal length.'
  ],
  'Fault tolerance': [
    'Fault tolerance keeps a service useful despite a failed component. If each of two workers can handle 60 jobs per minute, can one failure be tolerated at 100 jobs per minute?',
    'Only 60 jobs per minute can finish after the loss. The backlog grows by 40 per minute. Test surviving capacity before relying on the spare.'
  ],
  'Failure modes': [
    'A failure mode is a particular way a system can go wrong. Is a connection failure before submission the same as a missing reply after a write?',
    'Compare the request receipt and durable record. A committed write with a missing reply already changed state. Reconcile that operation before repeating it.'
  ],
  'Silent failures': [
    'A silent failure leaves required work undone without an obvious error. If a worker should produce one receipt a minute, how would you catch two quiet minutes?',
    'Compare an independently generated schedule with receipt IDs. Two gaps require investigation even if the worker reports no exceptions.'
  ],
  'Partial failures': [
    'A partial failure means some work succeeds while another required part fails. A charge appears in the ledger but its notification fails. Which action is safe to repeat?',
    'Verify the ledger entry and notification history separately. Retry only the missing notification with duplicate protection. Repeating checkout could charge the customer again.'
  ],
  'Cascading failures': [
    'A cascading failure spreads through dependencies. Three layers each allow an original request and two retries. How many calls could reach a failing dependency?',
    'Up to 3 × 3 × 3 = 27 calls per original operation if all retries occur. Limit retries at one layer and impose a shared deadline to reduce amplification.'
  ],
  'Intermittent failures': [
    'An intermittent failure occurs on some attempts. One of five checkouts produced a duplicate. How could you separate a flaky assertion from real customer harm?',
    'Reproduce the late reply and inspect independently committed charges. Two actual charges for one intent prove a product problem. One observed case gives limited frequency evidence but warrants immediate containment.'
  ],
  'Fault injection': [
    'Fault injection deliberately introduces a controlled problem to test a response. What should happen if one simulated worker stops reporting for two minutes?',
    'With a two-minute threshold the independent detector should alert at minute two. Check that healthy minutes stay quiet and that the missing work is recovered.'
  ],
  'Chaos engineering fundamentals': [
    'Chaos engineering tests a specific resilience prediction under a limited disruption. What would make a worker-stall experiment safe and informative?',
    'State the expected receipt rate, limit the drill to one fictional worker and define an automatic stop. Check both detector controls before injecting the stall, then compare recovery against the baseline.'
  ],
  'Positive and negative controls': [
    'A control gives a detector a case with a known answer. Why test both a known fault and a healthy case?',
    'The known fault must trigger detection. The healthy case must stay quiet. An alarm permanently switched on passes the first test but fails the second.'
  ],
  'Canary checks': [
    'A canary check is a small, predictable test operation that signals trouble early. How can a team detect a stalled route without handling a real customer order?',
    'Send a harmless labelled probe through the path and verify its unique completion receipt by a deadline. A missing receipt reveals a problem even when the health endpoint answers.'
  ],
  'Synthetic monitoring': [
    'Synthetic monitoring runs scheduled artificial journeys to measure service health. What does it add when there are no users overnight?',
    'A known scheduled check supplies evidence even during idle periods. Compare scheduled and returned IDs to detect a silent scheduler. Keep probes separate from customer revenue and activity counts.'
  ],
  'Health checks': [
    'Health checks answer specific operational questions. A process responds to a ping while its queue stops draining. Should you mark it ready for more work?',
    'Inspect end-to-end progress and dependencies. A liveness check can pass while readiness fails. Stop routing new work to the stalled worker and test recovery separately.'
  ],
  'Heartbeats': [
    'A heartbeat is a periodic sign that a component is active. The latest heartbeat arrived at 09:01. What does a two-minute watchdog see at 09:03?',
    'Heartbeat age reaches two minutes, so an inclusive threshold triggers. Check whether the worker failed or only its reporting path failed before deciding to replace it.'
  ],
  'Watchdog mechanisms': [
    'A watchdog is a separate timer that reacts when expected progress stops. Why keep it outside the worker being watched?',
    'Pause the worker and its reports together. A timer inside that frozen worker could stop too. An independent clock can still flag the absent heartbeat and start recovery.'
  ],
  'Timeout management': [
    'A timeout limits how long a caller waits. With 1,000 ms total, two 400 ms waits and one 150 ms pause, can another 400 ms attempt fit?',
    'The caller has used 950 ms and has only 50 ms left. Stop or use a shorter safe operation. Timing out does not prove a remote write was cancelled.'
  ],
  'Retry strategies': [
    'A retry strategy specifies which failed requests may repeat and when to stop. Should a missing payment confirmation trigger a fresh payment request?',
    'Check whether the first operation committed. Reuse the original idempotency key under the provider’s contract for a safe repeat, or reconcile manually if the outcome remains ambiguous.'
  ],
  'Exponential backoff': [
    'Exponential backoff increases the wait after each failed attempt to reduce pressure. With a 100 ms initial pause and a multiplier of two, how much time do three pauses consume?',
    'The pauses are 100, 200 and 400 ms, consuming 700 ms before counting request time. Apply a cap and an overall deadline.'
  ],
  'Jitter': [
    'Jitter varies retry timing across callers. Why might fixed 100 ms pauses fail when a thousand clients receive the same error together?',
    'Identical waits can synchronize the next burst. Compare the spread of retry times after adding bounded random delays. The reproducible teaching sequence illustrates staggering without guaranteeing a specific traffic reduction.'
  ],
  'Circuit breakers': [
    'A circuit breaker stops repeatedly calling a failing dependency. Once it opens, what evidence should allow normal traffic to resume?',
    'After a cooldown, admit a limited half-open probe. A success can close the breaker under this policy. A failure reopens it. Skipped calls do not count as successful dependency checks.'
  ],
  'Graceful degradation': [
    'Graceful degradation preserves a safe subset of service while something is unavailable. What should checkout display when a payment outcome is unknown?',
    'Keep the order visible as pending, provide its reference and reconcile payment state. Avoid claiming success or inviting another payment while the first may still settle.'
  ],
  'Fallback strategies': [
    'A fallback uses an alternative path after a dependency fails. Would sending the same uncertain payment to a second provider be a safe fallback?',
    'The first provider may already have charged the customer. A second provider might have no knowledge of that charge. Prefer a pending state and verification before choosing another payment path.'
  ],
  'Recovery mechanisms': [
    'Recovery restores useful service and accounts for work affected by a fault. A queue is moving again after failover. What evidence is still needed?',
    'Compare intended job IDs with completed outcomes and duplicate counts. Replay only safe missing work. A healthy new queue cannot explain what happened to earlier in-flight actions.'
  ],
  'Incident response': [
    'Incident response coordinates actions to protect customers during a disruption. Which takes priority after a confirmed duplicate charge, a full explanation or limiting further harm?',
    'Contain the risky retry, retain evidence and communicate the affected scope. Verify new ledger outcomes while the incident team investigates previous charges and the failure mechanism.'
  ],
  'Root cause analysis': [
    'Root cause analysis connects symptoms to contributing mechanisms that can be tested. Is “the reply was slow” a complete explanation for two charges?',
    'Delay a reply with and without stable operation identity. If both runs time out but only fresh-key retries duplicate the charge, the unsafe retry is a preventable contributor.'
  ],
  'Blameless postmortems': [
    'A blameless postmortem records impact, timeline and conditions that allowed an incident. Which follow-up is more useful than telling a developer to be careful?',
    'Assign a named team to add a delayed-response regression test before rollout. Require a one-charge ledger assertion and a review date. The test makes prevention verifiable.'
  ],
  'Disaster recovery': [
    'Disaster recovery restores service and data after severe disruption. A restore finishes in ten minutes but loses an hour of changes. Did a 30-minute recovery target and five-minute loss limit both hold?',
    'The recovery time objective held. The recovery point objective failed. Verify a restored record against the last confirmed write instead of checking only when the service started.'
  ],
  'MTTR and MTBF': [
    'Mean time to restore averages outage duration. Mean time between failures here estimates operating time per failure. Two 20-minute outages occur in 43,200 minutes. What are both means?',
    'MTTR is 40 / 2 = 20 minutes. MTBF is (43,200 − 40) / 2 = 21,580 operating minutes under this convention. With zero observed failures report the observation period rather than inventing a mean.'
  ],
  'Logging': [
    'A log records an event that happened at a particular time. Which fields would help distinguish a slow lookup from a missing reply?',
    'Record the operation ID, timestamp, service and outcome for start and finish. Compare completion with the caller’s deadline. A later completion explains why the caller timed out despite downstream success.'
  ],
  'Structured logging': [
    'Structured logs put event details in named fields. How could an operator find all checkout timeouts without searching through message wording?',
    'Filter records by service and outcome fields, then group by trace ID. Keep field names and units consistent. Avoid storing private payloads in those records.'
  ],
  'Metrics': [
    'A metric summarizes observations as numbers. During a minute 200 requests arrive and six fail. What should a dashboard show?',
    'Show 200 requests per minute and a 3% failure rate. The count gives scale and the rate gives context. Compare with expected receipts before assuming all events arrived.'
  ],
  'Distributed tracing': [
    'Distributed tracing follows one request through several services. How do you decide which parallel lookup delayed checkout?',
    'Match the parent request with its timed child operations. The branch that finishes last can control the wait. Check start times and client deadlines before adding any durations.'
  ],
  'OpenTelemetry fundamentals': [
    'OpenTelemetry is a set of standards and tools for collecting and exporting traces, logs and metrics. What can split a trace even if both services record successful work?',
    'Drop the caller’s context at a service boundary. The receiver may create a fresh root span. Restore propagation and confirm a common trace ID and the intended parent.'
  ],
  'Trace IDs': [
    'A trace ID groups timed operations belonging to one trace. What would you expect to match between stock and tax calls made under one checkout?',
    'With propagation enabled, both share the checkout trace ID but have different span IDs. A different root can indicate a lost context boundary.'
  ],
  'Correlation IDs': [
    'A correlation ID links events belonging to a larger business operation. What can connect an original checkout request with a retry that starts another trace?',
    'Use the stable order or operation ID in both sets of records. Distinguish each request with a separate trace. A shared business ID alone does not prevent duplicate writes.'
  ],
  'Spans': [
    'A span records one timed operation in a trace. Two parallel children take 160 and 200 ms. How much time do they add to a parent waiting for both?',
    'If they start together the wait is 200 ms. Adding both would double-count the overlap. With 20 ms before and 10 ms after, the user waits 230 ms.'
  ],
  'Dashboards': [
    'A dashboard places related measurements together to support a decision. If reported latency drops suddenly, which panel should you check before declaring success?',
    'Compare observed request counts against an independent receipt counter. If the late batch disappeared, the faster result could reflect missing data.'
  ],
  'Alerts': [
    'An alert draws attention to a condition that needs action. Which rule detects eight slow requests among 100 when the mean stays below 300 ms?',
    'Set the latency alarm to P95. With 92 requests at 100 ms and eight at 900 ms, P95 is 900 ms and the mean is 164 ms. Also check error and missing-data signals.'
  ],
  'Alert fatigue': [
    'Alert fatigue develops when frequent low-value alarms make important warnings harder to notice. Which notification should interrupt the on-call engineer?',
    'Prioritize a sustained user-impact or missing-evidence condition with an action the responder can take. Group duplicate alerts and send routine diagnostics to a dashboard. Verify that the critical condition still pages.'
  ],
  'Missing telemetry': [
    'Telemetry means measurements sent from a running system. If a gateway counted 100 requests but the dashboard received 90, what can you conclude?',
    'Measurement coverage is 90%. Compare event IDs and time windows to isolate the missing ten. The observed error fraction alone cannot describe all 100 requests.'
  ],
  'Silent monitoring failures': [
    'Monitoring fails silently when the system stops producing evidence and no alert follows. What should happen when the entire dashboard feed disconnects?',
    'Show the rates as unassessed and raise a missing-data alert from an independent monitor. A graph at zero would incorrectly suggest perfect performance.'
  ],
  'Agent execution traces': [
    'An agent execution trace records observable choices, tool calls and results in order. Which evidence is needed when a support agent says a parcel moved?',
    'Compare the approved parcel, chosen operation, accepted job ID, committed board state and final message. A fluent reply can be inconsistent with any of those records.'
  ],
  'Tool call traces': [
    'A tool call trace records which external capability an agent requested, with what arguments and outcome. The correct tool receives P8 instead of P7. Where did the failure begin?',
    'The argument was wrong before the worker ran. Compare the requested parcel with approval scope, then verify both records. Enforce that scope before applying a change.'
  ],
  'Token usage monitoring': [
    'Token usage monitoring counts text pieces read and produced by model calls. Each task makes two calls with 1,000 input and 100 output tokens each. Which totals matter?',
    'Record 2,000 input and 200 output tokens per task. Keep cached reads separate for pricing. Counting only the final response hides the first call.'
  ],
  'Cost monitoring': [
    'Cost monitoring compares actual resource use with an agreed budget. At $0.0028 per call, what happens if 10,000 tasks each require two billed calls?',
    'The batch costs $56, up from $28 for one call each. Check retries and calls per task before blaming a change in traffic or token prices.'
  ],
  'Latency monitoring': [
    'Latency monitoring measures elapsed time from a defined start to a defined finish. Why might customers complain when the first word arrives quickly?',
    'Compare time to the first token with time to the last. At 20 ms per generated token, 300 tokens add six seconds even before including the initial read.'
  ],
  'Error monitoring': [
    'Error monitoring tracks failed operations and their causes. A parent records a timeout but the child later returns a result. Which event counts as a customer failure?',
    'Count the timed-out parent in the customer error rate. Track the late child separately for diagnosis. A later successful result cannot retroactively deliver the missed response.'
  ],
  'Business outcome monitoring': [
    'Business outcome monitoring checks whether the intended real-world result occurred. Is one accepted rescheduling request equal to one correctly rescheduled parcel?',
    'Read the dispatch board independently. Require the requested date for P7, no change to P8 and an accurate confirmation. A queued job can still fail or target the wrong parcel.'
  ],
  'Evaluation execution tracking': [
    'Evaluation execution tracking records which required assertions actually ran. If the verifier stops after checking the requested parcel, which evidence is missing?',
    'The unchanged neighbour and the accuracy of the final message remain unchecked. Compare assertion IDs with the plan before accepting the visible pass count.'
  ],
  'Expected vs executed checks': [
    'Expected checks come from a plan. Executed checks are the ones that returned evidence. Three planned checks produce one pass and no failures. Is the evaluation complete?',
    'Only one in three ran, about 33.33% execution coverage. Treat the remaining two as missing. Running all three can expose a hidden side effect despite the earlier perfect observed rate.'
  ],
  'Variables and memory': [
    'A variable is a name that refers to a value in memory. What happens to total when Python evaluates total = total + 2 with a starting value of 10?',
    'Python first reads the old value and calculates 12. It then makes total refer to 12. Printing is a separate instruction, so no output appears yet.'
  ],
  'Stored value vs printed output': [
    'A displayed number records what the program printed at that moment. If the program prints 10 and then updates the total to 15, does the first printed line change?',
    'The first line stays 10. A second print reads the new value and adds 15 to the output. Compare the output history with the current binding.'
  ],
  'Execution order': [
    'Execution order is the sequence in which a program actually performs instructions. Does defining a function immediately run its indented body?',
    'The definition records the function. The caller later transfers control to its body and waits for the return. Follow the line numbers from the definition to the first outer assignment.'
  ],
  'Loops and conditions': [
    'A loop repeats work for each item. A condition decides whether to run a particular instruction. Which entries in 2, −1 and 3 reach an addition guarded by count > 0?',
    'The loop visits all three entries. Only 2 and 3 pass the positive-number condition, so 5 is added in total. Skipping the addition does not end the loop.'
  ],
  'Functions and return values': [
    'A function packages reusable instructions. Its return value goes back to the caller. If the function returns 15 and the caller ignores it, what gets printed by the final outer print?',
    'The outer total is still 10. Store the result in the caller to print 15. The return instruction transfers a value without printing it.'
  ],
  'Scope': [
    'Scope determines where a name can be used. Can a function’s local total become 15 while the caller’s total remains 10?',
    'Yes. The parameter and outer name have separate bindings. Pause at return to inspect both, then step back to the caller to see whether it stores the result.'
  ],
  'Linear search vs binary search': [
    'Linear search checks entries in order. Binary search compares a middle entry and discards half of a sorted range. On files 1 through 7, which finds file 1 first?',
    'Linear search reads 1 immediately. Binary search reads 4, 2 and then 1. Now try file 4 to see the order reverse.'
  ],
  'Algorithm complexity': [
    'Algorithm complexity describes how required work grows with input size. What happens to worst-case search checks as a sorted shelf grows from 7 to 15 to 31 files?',
    'A full linear scan needs 7, 15 and 31 checks. Middle checks need at most 3, 4 and 5. Each extra halving handles roughly twice as many files.'
  ],
  'Best, average and worst cases': [
    'Best and worst cases describe extremes. An average depends on how likely each request is. What is the average cost of a successful scan of seven equally likely files?',
    'Add the possible costs from one through seven and divide 28 by seven. The mean is four checks, between a best of one and a worst of seven. A workload concentrated on the first file changes the mean.'
  ]
}
