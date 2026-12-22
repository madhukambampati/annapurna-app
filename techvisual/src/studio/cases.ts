export interface Incident {
  module: string;
  system: string[];
  ticket: string;
  log: string;
  metrics: string;
  record: string;
  // Each diagnosis and first response includes diagnostic feedback.
  suspects: [string,string][];
  responses: [string,string][];
  cause: number;
  safe: number;
  prevention: string;
  verify: string;
}
export const incidents:Record<string,Incident>={
  'agent-reliability': {
    module:'state-verification',system:['Support bot','Refund API','Payments ledger'],
    ticket:'Finance needs a status for order 72 before the customer calls again. The assistant promised $40. Repeating a settled credit would cost another $40.',
    log:'09:01 tool=refund order=72 key=R7 status=202 job=18\n09:02 assistant="Refund paid"\n09:04 worker job=18 rejected reason=approval_missing',
    metrics:'One accepted job. Zero settlement events. One completed reply.',
    record:'Primary ledger at 09:15 shows no credit for order 72 or key R7. Provider audit marks job 18 terminal, with no external transfer.',
    suspects:[['A slow balance screen','The authoritative job failed before settlement.'],['The bot equated acceptance with completion','202 only confirmed that work entered a queue. No approval meant no write.'],['Two transfers offset each other','The provider has no transfer records.']],
    responses:[['Issue a new payment immediately','A new key bypasses duplicate checks and approval is still absent.'],['Close the ticket because the API accepted it','A queue receipt cannot prove settlement.'],['Correct the message, obtain approval and reconcile R7 before resubmission','Finance can confirm whether this provider permits reusing a rejected operation or requires an explicitly linked new attempt.']],
    cause:1,safe:2,prevention:'Model pending, rejected and settled separately. Require a durable receipt matched to customer, amount and order before claiming success.',
    verify:'Replay a rejected and an approved job. Require zero transfers for the first and exactly one $40 credit and one receipt for the second.',
  },
  'llm-evaluation': {
    module:'evaluation-pipeline',system:['Support requests','Case selector','Evaluation report'],
    ticket:'An operations lead sees complaints rise from 4 to 8 per 100 tickets after the new agent launched. The release report promises a better result.',
    log:'baseline sample=all selected=100 pass=91\ncandidate sample=answered selected=80 pass=78\nexcluded=20 reason=no_final_answer',
    metrics:'Old report 91%. New report 97.5%. Eighteen of the twenty omitted tickets required an answer.',
    record:'The manifest lists the same 100 ticket IDs. Two omitted tickets correctly awaited human approval. The rest timed out.',
    suspects:[['The score dropped unreturned tickets','Filtering after generation excluded the failures before scoring.'],['All exclusions were correct refusals','Only two were appropriate deferrals.'],['There were fewer support requests','The two manifests contain the same 100 IDs.']],
    responses:[['Restore the manifest, grade deferrals separately and rerun both versions','Join on expected IDs before grading and review harmful omissions separately.'],['Increase the release threshold to 97%','Changing the threshold does not restore excluded failures.'],['Automatically fail every deferral','Two requests must wait for approval.']],
    cause:0,safe:0,prevention:'Freeze the cohort before inference. Show coverage, acceptable abstentions and severe outcomes by slice alongside the average.',
    verify:'Inject one missing reply. The denominator must stay at 100 and the missing-reply alert must fire. Compare the same prompt and grader versions.',
  },
  'ai-quality': {
    module:'execution-coverage',system:['Change trigger','Suite runner','Release gate'],
    ticket:'A refund policy change is waiting for approval. The team needs proof that all duplicate-credit checks ran before the rollout.',
    log:'manifest expected=100 critical=12\nrunner filter=smoke executed=60 failures=0\ngate failed_count=0 verdict=green',
    metrics:'60 passed. 40 absent, including 5 critical. Runner heartbeat is fresh.',
    record:'A workflow edit removed the required policy suite from the trigger. Every executed test has an assertion record.',
    suspects:[['A broken assertion in each test','Assertion records exist for all selected cases.'],['Telemetry outage','The selection manifest itself lists only 60.'],['A trigger stopped selecting the required suite','The workflow excluded 40 tests before execution.']],
    responses:[['Report 100% ready','That percentage covers executed checks only.'],['Hold, restore the trigger and enforce required case IDs','Verify execution and assertions for critical cases independently of pass rate.'],['Rerun only failed checks','No failed check exists to rerun.']],
    cause:2,safe:1,prevention:'Version the required manifest independently of runner output. A missing critical result blocks release even if optional coverage meets target.',
    verify:'Disable a critical case in a dry run. Expect a blocked gate. Restore it and require all 100 final results.',
  },
  llmops: {
    module:'canary',system:['Booking API','Model router','Tool validator'],
    ticket:'Some customers cannot reserve a seat. The 10% rollout was intended to improve response time without changing bookings.',
    log:'control model=A prompt=9 args={seats:2} accepted\ncanary model=B prompt=9 args={seats:"two"} rejected type=integer',
    metrics:'Control 0/900 schema errors. Canary 18/100. Both cohorts have normal latency.',
    record:'The same held-out booking request succeeds with A and fails with B under the same schema and prompt. No reservation was stored on rejection.',
    suspects:[['Database lock contention','The rejection precedes the database call.'],['A tool argument regression in B','The new output does not satisfy the integer contract.'],['A broken prompt in both groups','Version 9 still works in the control.']],
    responses:[['Bypass validation','An invalid quantity could reach a real booking.'],['Complete rollout to collect more data','That exposes more customers to a demonstrated regression.'],['Route back to A, reconcile rejected bookings and test B offline','Preserve the trace and replay the failing requests safely.']],
    cause:1,safe:2,prevention:'Include multilingual quantities and numeric strings in versioned contract checks. Guard canaries on completed reservations as well as response time.',
    verify:'Compare A and repaired B on identical examples. Require valid quantities and one reservation per confirmed request before a small monitored rollout.',
  },
  sre: {
    module:'incident-investigation',system:['Synthetic client','Login service','Monitor'],
    ticket:'The support queue is filling with sign-in failures. The dashboard has stayed green since the morning maintenance window.',
    log:'08:59 login probe ok\n09:00 scheduler paused for maintenance\n09:26 manual probe 503 dependency unavailable',
    metrics:'Expected one sample per minute. Zero in the last 25 minutes. The dashboard substitutes zero errors for empty windows.',
    record:'Support and an independent synthetic request both reproduce the outage. Other applications still send fresh data.',
    suspects:[['The green tile has no recent evidence','The scheduler stopped and the chart interprets no samples as no failures. The underlying 503 still needs diagnosis.'],['Only a stale user session','A new synthetic session fails too.'],['The service recovered','The last successful probe predates the customer reports.']],
    responses:[['Close the alert','There is still a failing manual check.'],['Declare an incident, restore probing and inspect the unavailable dependency','Treat monitoring blindness separately from service recovery.'],['Clear the dashboard history','Erasing evidence cannot restore service.']],
    cause:0,safe:1,prevention:'Add an independent heartbeat watchdog. Render stale data as unknown and require a successful probe after maintenance.',
    verify:'Pause the test scheduler and expect a missing-data alarm. Resume with a known failure and verify red before restoring the service and observing green.',
  },
  'distributed-systems': {
    module:'refund-reconciliation',system:['Returns desk','Payments provider','Settlement ledger'],
    ticket:'Order 64 has a $90 credit limit. Finance found $180 in settled credits. Determine whether a second customer request occurred.',
    log:'t=0 submit order=64 key=A\nt=1 provider settled tx=12 response lost\nt=3 retry order=64 key=B settled tx=13',
    metrics:'One return. Two requests. Two distinct provider transfers, $90 each.',
    record:'Provider deduplication is scoped to merchant and key for 24 hours. Both requests were seconds apart and shared a merchant.',
    suspects:[['A stale summary screen','Both external transfers settled.'],['The provider expired the key','The second request arrived within seconds.'],['The retry has a fresh operation identity','The provider cannot know that key B repeats A.']],
    responses:[['Stop retries and reconcile both transfers with finance','Authorised compensation needs its own audit record and an independent duplicate guard.'],['Delete the second ledger line','Hiding a row cannot reverse a settled transfer.'],['Send key C','Another fresh key could add a third credit.']],
    cause:2,safe:0,prevention:'Persist an operation identity before sending. Treat timeout as unknown, query the provider, and match amount and order before a bounded retry.',
    verify:'Lose a reply after settlement. The retry must refer to the same operation and yield one credit, including after a worker restart.',
  },
  observability: {
    module:'agent-trace',system:['Agent planner','Address tool','Worker pool'],
    ticket:'The oldest unanswered ticket is 12 minutes old. A support worker has spent the entire period trying to confirm one address.',
    log:'trace T7 span 1 lookup("D4") 404\ntrace T7 span 2 lookup("D4") 404\ntrace T7 span 3 lookup("D4") 404',
    metrics:'240 tool calls for one ticket. Each lookup takes 30 ms. No change to the ticket state.',
    record:'D4 is not in the directory. The workflow maps every 404 to retry and has no step limit.',
    suspects:[['Slow individual database reads','Each call is short. Count the repeats.'],['No transition out of a permanent miss','The agent keeps attempting the same lookup without new evidence.'],['A traffic spike','These spans belong to one ticket.']],
    responses:[['Raise the step budget','The workflow already has no bound.'],['Add a worker for each retry','More capacity does not change the loop condition.'],['Stop repeated identical misses and ask for corrected input','Escalation frees the worker. Keep the trace for diagnosis.']],
    cause:1,safe:2,prevention:'Track identical action, arguments and unchanged state. Bound calls, time and spend. Alert on attempts per resolved ticket.',
    verify:'Replay D4. Expect one permanent miss followed by clarification. A transient outage may retry only within budget.',
  },
  'ai-engineer': {
    module:'rag-diagnosis',system:['Policy library','Search index','Answer generator'],
    ticket:'A customer returned goods after 25 days because the assistant quoted 30 days. The current policy permits 14.',
    log:'library revision=8 valid_from=01-Dec\nindex checkpoint=7 last_sync=30-Nov\nretrieved policy-v7 rank=1 answer="30 days"',
    metrics:'All 10 sampled answers cite v7. Zero v8 passages exist in the index.',
    record:'The import rejected v8 because a metadata column changed. Its text in the source library says 14 days.',
    suspects:[['A failed import left the index stale','The model followed retrieved text, but that text is obsolete.'],['The model invented the number','30 days is supported by the old source.'],['The ranker buried v8','It cannot rank a document missing from the index.']],
    responses:[['Repair ingestion, invalidate old context and retest date-sensitive cases','Check active policy dates and escalate uncertain requests until freshness returns.'],['Increase the retrieval count','More old documents cannot supply v8.'],['Mark every cited answer correct','A citation can refer to an obsolete rule.']],
    cause:0,safe:0,prevention:'Compare source and index revisions, alert on stale checkpoints and preserve effective dates for historical questions.',
    verify:'Use two dated orders on opposite sides of the change. Require the applicable source and answer for each. Remove v8 and check for abstention.',
  },
  'product-engineer': {
    module:'onboarding',system:['Project import','Local scanner','Readiness card'],
    ticket:'A team relied on “100% launch ready” and skipped a test run. The imported demo project had no tests. The team needs a truthful report.',
    log:'rules supplied=20 eligible=6 passed=6\ntest runner unavailable\nsummary percent=100 label=launch_ready',
    metrics:'6 of 20 rules executed. No test evidence. Four of five observed users interpreted the label as full approval.',
    record:'The card divides passes by executed rules. Missing evidence and excluded checks are behind an unlabeled icon.',
    suspects:[['All 20 rules passed','Only six executed.'],['Users entered the wrong project','The report itself overstates its scope.'],['A limited score is presented as an overall decision','A perfect fraction within a subset does not support a launch claim.']],
    responses:[['Change 100 to 95','An arbitrary discount remains misleading.'],['Show 6 of 6 executed passed, 14 unassessed and the next check','Separate the evidence from the readiness decision.'],['Add a disclaimer only on another page','Users decide from this screen.']],
    cause:2,safe:1,prevention:'Make scope, untested areas and limitations part of the summary. Test understanding with keyboard and screen-reader users as well as pointer users.',
    verify:'Ask new participants what remains unknown. Check 0/0, partial and full evidence at mobile widths without relying on colour.',
  },
  devsecops: {
    module:'security-scan',system:['Source lockfile','Build package list','Advisory reviewer'],
    ticket:'A fictional parser warning has a high severity rating. The launch team must decide whether to block the current runtime artifact.',
    log:'scanner match name=paper-parser version=1.2 workspace=docs\nbuild runtime id=release-78\npackage report paper-parser=2.4',
    metrics:'One source match. Zero affected versions in the verified runtime package inventory. Build-time use has not been reviewed.',
    record:'The fictional advisory covers versions below 2.0. The docs builder runs 1.2 separately. The runtime package list and tested artifact have the same digest.',
    suspects:[['The scanner invented the dependency','The older version exists in the docs workspace.'],['The runtime attribution is wrong','A real source finding was attached to a different shipped artifact. Build exposure needs separate review.'],['The runtime definitely contains 1.2','The inspected release lists 2.4.']],
    responses:[['Record the runtime evidence and separately restrict and update the builder','Verify scope again after rebuilding. An exception needs an owner and expiry.'],['Disable all dependency warnings','That would hide unrelated genuine findings.'],['Call both environments safe','The builder remains unassessed.']],
    cause:1,safe:0,prevention:'Attach a software bill of materials to each artifact, distinguish runtime and build dependencies and require evidence-backed exceptions.',
    verify:'Rebuild and compare the inventory to the actual artifact. A known affected local fixture must still raise the warning.',
  },
  checkout: {
    module:'test-doubles',system:['Cart form','Order service','Draft store'],
    ticket:'After a slow checkout, a buyer sees an empty order and starts again. Support needs a safe way to restore the draft.',
    log:'submit order=34\ndraft.clear()\nresponse timeout\nrestore draft=empty',
    metrics:'One submission, no confirmation on screen. Provider status initially unknown.',
    record:'The server later shows order 34 accepted. The UI clears the draft when sending, before it sees confirmation.',
    suspects:[['The browser discards all data on timeout','The trace shows an explicit clear action.'],['The buyer never submitted','The server accepted the order.'],['The draft is cleared too early','The client failed to preserve recoverable state during an ambiguous outcome.']],
    responses:[['Submit a new order automatically','This can duplicate the accepted order.'],['Reconcile 34 and restore only non-sensitive fields if needed','Show pending while checking status and clear the saved draft after confirmation.'],['Store card details permanently','That introduces unnecessary privacy and security risk.']],
    cause:2,safe:1,prevention:'Model submitting, pending and confirmed states. Keep only essential non-sensitive drafts with expiry and a clear action.',
    verify:'Simulate a timeout before and after acceptance. Preserve the cart when unsent and never submit a second accepted order.',
  },
  delivery: {
    module:'kafka-duplicates',system:['Orders topic','Fulfilment worker','Warehouse'],
    ticket:'One paid order has two dispatch numbers after a restart. The warehouse wants to prevent a repeat without losing valid orders.',
    log:'offset=81 event=E2 dispatch=D1\nworker terminated before offset commit\noffset=81 event=E2 dispatch=D2',
    metrics:'One unique event ID. Two deliveries. Two warehouse writes.',
    record:'The topic contains one event. The offset checkpoint still pointed to 81 at restart. The warehouse accepted both calls.',
    suspects:[['A replay repeated the side effect','The worker restarted after the write and before acknowledging progress.'],['Two different purchases','The same offset and ID appear twice.'],['The broker lost the event','The record was delivered twice.']],
    responses:[['Acknowledge first and hope','A crash after acknowledging but before writing could lose an order.'],['Add partitions','Partition count does not make the external action atomic.'],['Deduplicate at the warehouse boundary before committing progress','Pass a stable fulfilment key and atomically record it with the write.']],
    cause:0,safe:2,prevention:'Treat replay as normal. Track event identity separately from delivery attempts and reconcile downstream receipts.',
    verify:'Crash after dispatch but before acknowledgement. Expect a replay with the same receipt. A new order must still dispatch.',
  },
};
