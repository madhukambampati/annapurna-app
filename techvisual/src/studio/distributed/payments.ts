import type { Experiment, Run, Values } from '../types'
import { awsRetries, bar, read, stripe, trace } from './shared'

/** The fault schedule is deliberately fixed. The fifth order can have a different
 * test observation even when the durable ledger has the same number of charges. */
function checkout(v: Values): Run {
  const { frames, step } = trace()
  const loss = read(v, 'fault', 3) === 1
  const early = read(v, 'fault', 3) === 2
  const bounded = read(v, 'fault', 3) === 3
  const keyed = read(v, 'key', 1) === 1
  const price = read(v, 'price', 500, 25)
  const key = keyed ? 'order-05' : 'Absent'
  let requests = 0, receipts = 0, prevented = 0
  const ledger: number[] = []
  const summary = () => ({
    'API requests': requests, 'Logical operations': 1, 'Ledger entries': ledger.length,
    'Customer charges': '$' + ledger.reduce((sum, amount) => sum + amount, 0),
    Retries: Math.max(0, requests - 1), 'Duplicates prevented': prevented,
  })
  const snapshot = () => ({
    metrics: summary(),
    bars: [bar('Expected debits', 1, 2), bar('Saved debits', ledger.length, 2)],
    state: { Key: key, Database: ledger.map((n, i) => 'L' + (i + 1) + ' · $' + n).join(', ') || 'Empty', Receipts: receipts },
  })
  step('Customer', 'Confirm order 05 once for $' + price, 'The first four orders each paid once. Follow the fifth order, the one that sometimes attracts a complaint.', snapshot())
  step('Frontend', 'Build a payment request', keyed ? 'Assign one stable key before sending. The same checkout will reuse it.' : 'The request has an amount, but no way for this service to recognise a repeat.', { ...snapshot(), code: 'POST /payments\n' + (keyed ? 'Idempotency-Key: order-05\n' : '') + JSON.stringify({ order: '05', usd: price }) })
  for (let attempt = 1; attempt <= (loss ? 2 : 1); attempt++) {
    requests++
    step('API gateway', 'Forward request ' + attempt, 'The gateway routes a network request. A second request can still refer to the same purchase.', snapshot())
    const repeat = keyed && ledger.length > 0
    if (repeat) prevented++
    step('Payment service', repeat ? 'Return receipt L1 from the original request' : 'Accept a new debit', repeat ? 'The same account, key and amount matched the stored result. No new ledger write or notification is needed.' : 'This local service records a debit and any key together. An unrecognised request reaches the ledger.', { ...snapshot(), tone: repeat ? 'ok' : attempt > 1 ? 'warn' : undefined })
    if (!repeat) {
      step('Payment ledger', 'Prepare entry L' + attempt, 'The ledger is the financial record. A proposed debit only counts when the database saves it.', snapshot())
      ledger.push(price)
      step('Database', 'Commit L' + attempt + ' for $' + price, ledger.length > 1 ? 'Two durable IDs for one intended payment prove a duplicate. The customer has paid twice.' : 'This debit survives a lost reply. Closing the browser cannot undo it.', { ...snapshot(), tone: ledger.length > 1 ? 'error' : 'ok' })
      if (early) step('Test runner', 'Fail the receipt check too early', 'The check reads the inbox before the notification runs. Record both timestamps and watch the ledger count.', { ...snapshot(), tone: 'warn' })
      if (bounded) step('Test runner', 'Wait up to 2 seconds for this order’s receipt', 'Poll for the expected order ID within a deadline. Keep checking the number of debits independently.', snapshot())
      receipts++
      step('Notification service', 'Deliver receipt L' + attempt, 'This service sends one receipt per committed debit. Its delivery is separate from the browser reply.', snapshot())
      if (bounded) step('Test runner', 'Find receipt L1 at 800 ms', 'The receipt matches this order and the ledger has one debit. Both checks pass before the deadline.', { ...snapshot(), tone: 'ok' })
    }
    if (attempt === 1 && loss) step('Frontend', 'Time out waiting for the reply', 'The first debit already committed. The client tries once more, with the same request body.', { ...snapshot(), tone: 'warn' })
  }
  const duplicate = ledger.length > 1
  const result = duplicate ? 'A real duplicate. One of five orders has an extra $' + price + ' debit. Stop unsafe retries and investigate both IDs.'
    : early ? 'One debit, one receipt, one premature test failure. Wait for the receipt within a deadline and verify the ledger count separately.'
      : prevented ? 'Two requests, one debit and one receipt. The retry reused the recorded result.' : 'One request produced the intended debit and one receipt.'
  step('Customer', 'Receive the browser confirmation', result, { ...snapshot(), tone: duplicate || early ? 'error' : 'ok' })
  return {
    frames, ok: !duplicate && !early, result, metrics: { ...summary(), 'Final database': ledger.length + ' committed', 'Orders charged twice': duplicate ? '1/5' : '0/5' },
    table: { headers: ['Order', 'API calls', 'Debits', 'Receipt check'], rows: Array.from({ length: 5 }, (_, i) => [
      '0' + (i + 1), i === 4 ? requests : 1, i === 4 ? ledger.length : 1, i === 4 && early ? 'Early failure' : 'Received',
    ]) },
  }
}

export const payment: Experiment = {
  id: 'duplicate-payment', sim: 7, title: 'Why one checkout can charge twice', minutes: 15, level: 'Beginner',
  concepts: ['Duplicate payment', 'Intermittent failures', 'Flaky tests', 'Severity', 'Client-server architecture', 'Idempotency'],
  definition: 'A duplicate payment means one intended purchase created two charges. An intermittent defect is a real problem that appears on some runs.',
  purpose: 'A green rerun can hide financial harm. Compare what the customer requested, what the screen showed and what the ledger permanently recorded.',
  analogy: 'A till prints a receipt even if the cashier never hears the confirmation. Counting receipts against purchases reveals an extra debit.',
  example: 'Four orders work. On the fifth, the browser waits too long after a $100 charge. It asks again and the service charges another $100. A late receipt alone would be different evidence.',
  mechanics: [
    'The frontend is the customer screen. It sends a request to a server through a gateway. The payment service saves a debit in the ledger, a record of money movements. A timeout ends the wait for a reply.',
    'A deterministic defect repeats with the same conditions. A non-deterministic result can change with hidden timing. If a check races the notification and reads too early, the test can fail despite correct payment behaviour.',
    'Reproduce the fault after the database saves and before the browser gets its reply. Correlate the order ID, request count, ledger IDs and receipt times. Then hold the same delay and change only the key policy.',
    'One duplicate in five trials is an observed frequency of 20%. Severity asks how much damage a single occurrence causes. Prioritise preventing the next extra charge, then reconcile affected orders and add a repeatable regression check.',
  ],
  mistake: 'A successful rerun can leave the first debit intact. Never repeat a live payment to diagnose this.',
  tradeoff: 'This fictional batch injects a fault on order 05 only. Five cases cannot predict a production rate. A real payment processor also needs its own protection.',
  task: 'Lose the fifth reply and keep the amount at $100. Identify the first frame that proves harm. Then compare an early receipt check against the same ledger.',
  repair: 'Keep the lost reply. Enable the same key on both requests. Check for two API requests, one ledger entry, $100 charged and one prevented duplicate.',
  controls: [
    { key: 'price', label: 'Order price', min: 25, max: 500, step: 25, unit: 'USD' },
    { key: 'fault', label: 'Order 05', options: ['Normal reply', 'Lose reply after commit', 'Check receipt too early', 'Wait for receipt with deadline'] },
    { key: 'key', label: 'Idempotency key', options: ['No key', 'Reuse order-05'] },
  ],
  initial: { price: 100, fault: 0, key: 0 }, broken: { price: 100, fault: 1, key: 0 }, fixed: { price: 100, fault: 1, key: 1 }, run: checkout,
  questions: [
    { prompt: 'Which evidence proves the customer paid twice?', options: ['Two browser requests', 'Two posted debits for one intended order', 'A receipt test timed out'], answer: 1, feedback: ['Both requests could return the same saved result.', 'Two durable debits for the same intended purchase show financial harm.', 'A slow notification alone can miss the test deadline.'] },
    { prompt: 'One of five orders has an extra $100 debit. What should happen first?', options: ['Contain unsafe retries and reconcile the affected order', 'Ignore it until most orders fail', 'Increase only the test wait'], answer: 0, feedback: ['A confirmed duplicate is serious even at low frequency.', 'A small sample does not make an extra debit harmless.', 'Waiting longer in the test cannot undo a posted debit.'] },
  ],
  interview: { prompt: 'How would you distinguish a flaky check from an intermittent payment defect?', answer: 'Inject the same lost response against a fictional account. Compare durable debits by purchase ID with assertions and receipt times. A second debit proves product harm. A failed early check with one debit and timely receipt points to test timing.', followUp: 'How would you detect a duplicate notification if the debit count stayed correct?' },
  sources: [awsRetries, stripe],
}

function checkKey(v: Values): Run {
  const { step, frames } = trace()
  const age = read(v, 'age', 48), scope = read(v, 'scope', 2)
  const changed = read(v, 'payload', 1) === 1
  const merchant = scope === 2 ? 'B' : 'A'
  const token = scope === 1 ? 'K2' : 'K1'
  const amount = changed ? 120 : 100
  const bucket = merchant + '/pay/' + token
  const retained = age < 24
  const match = retained && bucket === 'A/pay/K1'
  const entries = [['A/pay/K1', '$100', 'L1']]
  const current = () => ({ Debits: entries.length, 'Debited total': entries.length === 1 ? '$100' : '$' + (100 + amount) })
  step('Merchant A', 'Reserve A/pay/K1', 'The scope includes the merchant and operation. Store the amount alongside that key to detect a changed request.', { state: { Request: '$100', Lock: 'Reserved' } })
  step('Database', 'Commit L1 and the saved result together', 'New requests for this key must wait for the reservation to finish or receive an in-progress response.', { state: { Receipt: 'L1', 'Key retained for': '24 hours' }, metrics: current() })
  step('Retention clock', 'Advance ' + age + ' hours', retained ? 'The key can still match. The ledger lives longer than the key.' : 'The fictional retention window ended. The debit stays, but the temporary key record is gone.', { state: { 'A/pay/K1': retained ? 'L1' : 'Expired', 'Ledger ID': 'L1' }, metrics: current(), tone: retained ? undefined : 'warn' })
  step('API gateway', 'Route the second attempt to ' + merchant, scope === 2 ? 'A routing mistake sent the same purchase to another authorised merchant account. Each merchant has its own key space.' : 'Check the merchant, operation, token and request fields before using the saved response.', { state: { Scope: bucket, Amount: '$' + amount }, metrics: current() })
  if (!match) entries.push([bucket, '$' + amount, 'L2'])
  const reject = match && changed
  const ok = match && !changed
  const result = ok ? 'Return L1. Two calls have one effect.' : reject ? 'Reject the changed amount. One debit remains, but the replay did not match. Check the original intent.'
    : 'A second debit committed because ' + (scope === 1 ? 'the token changed.' : scope === 2 ? 'the merchant scope changed.' : 'the key expired.')
  step('Payment service', reject ? 'Block the conflicting payload' : ok ? 'Reuse receipt L1' : 'Create receipt L2', result, {
    state: { 'Key recognised': match ? 'Yes' : 'No', Result: reject ? 'Conflict' : ok ? 'Original' : 'New' },
    metrics: current(), tone: ok ? 'ok' : reject ? 'warn' : 'error',
  })
  return { frames, ok, result, metrics: current(), table: { headers: ['Scope at creation', 'Amount', 'Receipt'], rows: entries } }
}

export const idempotency: Experiment = {
  id: 'idempotency', sim: 8, title: 'When does a repeat count as the same request?', level: 'Intermediate', minutes: 14,
  concepts: ['API contracts', 'Idempotency keys', 'Deduplication', 'Payload conflicts', 'Key retention'],
  definition: 'Idempotency means repeating a request has the same intended effect as doing it once. A key is a unique label that helps a service recognise one operation.',
  purpose: 'When a reply is missing, the customer needs to recover the original outcome without creating another purchase.',
  analogy: 'A claim ticket is useful at the desk that issued it. An unrelated desk can issue the same ticket number.',
  example: 'Merchant A saves receipt L1 against payment key K1 for $100. Repeating K1 for $100 retrieves L1. Trying $120 with the same key conflicts with the original request.',
  mechanics: [
    'An API contract describes what another program may send and what response or error to expect. Check whether the service supports keys, where to put them, which fields must match and when the records expire.',
    'Generate the key once for a purchase and store it before sending. A server can enforce a unique combination of account, operation and key, then commit the result with the local debit. A second writer must never charge while the first is still working.',
    'A payload is the request data, including the amount. Reject mismatches and investigate. A different authorised operation needs its own fresh key. After expiry look up the purchase in the ledger before considering another action.',
  ],
  mistake: 'A fresh key on every retry turns one purchase into several independent requests. Keys also cannot replace permission checks.',
  tradeoff: 'The simulator expires records at exactly 24 hours. Real services document different windows and conflict behaviour. A durable order constraint can outlast temporary keys.',
  task: 'Keep K1 and change only the amount. Explain why a conflict protects the ledger. Then compare the same request after 23 and 24 hours.',
  repair: 'Restore merchant A, the original payload and K1 within the retention window. Confirm both calls point to L1. Changing inputs here starts a fresh scenario and cannot undo a real debit.',
  controls: [
    { key: 'age', label: 'Delay before retry', min: 0, max: 48, unit: 'hours' },
    { key: 'scope', label: 'Second request', options: ['A · same key K1', 'A · new key K2', 'B · same key K1'] },
    { key: 'payload', label: 'Request data', options: ['Original $100', 'Changed to $120'] },
  ],
  initial: { age: 1, scope: 0, payload: 0 }, broken: { age: 24, scope: 0, payload: 0 }, fixed: { age: 23, scope: 0, payload: 0 }, run: checkKey,
  questions: [
    { prompt: 'A second request uses the same active key for a different amount. What should this service do?', options: ['Save a second charge', 'Report the old amount as the new amount', 'Reject the conflict'], answer: 2, feedback: ['This key already identifies another payload.', 'A misleading receipt would hide a changed request.', 'A mismatch needs investigation before any new action.'] },
    { prompt: 'Why reserve the key before writing a debit?', options: ['To prevent two simultaneous callers both acting first', 'To speed up every purchase', 'To approve the customer automatically'], answer: 0, feedback: ['A unique reservation closes the race between checking and writing.', 'Contending writers may wait.', 'A key identifies intent. Authorisation is a separate check.'] },
  ],
  interview: { prompt: 'A retry arrives after the key expired. How do you decide whether to issue a new charge?', answer: 'Look up the durable purchase and provider record. Return an existing result if it matches. Pause and investigate an uncertain result. A new write needs evidence that the original cannot still commit and that the action remains authorised.', followUp: 'Which business identifier should remain unique even after key expiry?' },
  sources: [stripe, awsRetries],
}

function reconcile(v: Values): Run {
  const { frames, step } = trace()
  const actual = read(v, 'outcome', 3), decision = read(v, 'action', 2)
  const settled = actual === 0 || actual === 3
  const verified = actual !== 2
  let issued = settled ? 1 : 0
  let reserved = 40
  let status = 'Pending'
  let calls = 1
  const state = () => ({ 'Case R9': status, 'Local reserve': '$' + reserved, 'Provider audit': verified ? issued + ' posted' : 'Unavailable' })
  const counts = () => ({ 'Write requests': calls, 'Confirmed refund total': verified ? '$' + issued * 40 : 'Unknown', 'Review queue': status === 'Escalated' ? 1 : 0 })
  step('Support agent', 'Reserve $40 for order 18', 'A human has approved one $40 partial refund on a $100 order. Store case R9 and key K9 before requesting the payout.', { state: { Case: 'R9', 'Order 18': '$100', Authorised: '$40' } })
  step('Refund provider', 'Lose the response', 'The request timed out. The agent knows only that it sent the request. The provider audit is shown here for the learner.', { state: state(), tone: 'warn' })
  step('Local ledger', 'Read the delayed copy', 'The replica still says pending. A missing confirmation can reflect replication delay.', { state: { 'Replica R9': 'Pending', 'Receipt available': 'No' }, tone: 'warn' })
  if (decision === 0) {
    calls++
    if (verified) issued++
    status = verified ? 'Closed without audit' : 'Unknown'
    step('Support agent', 'Retry under a new key K10', 'The provider handles K10 as another instruction. Even if this happens to work, the original outcome was never checked.', { state: state(), metrics: counts(), tone: 'error' })
  } else if (decision === 1) {
    status = 'Claimed success'
    step('Support agent', 'Tell the customer it worked', 'A timeout and a pending row provide no proof of a completed payout.', { state: state(), tone: 'error' })
  } else {
    const reply = ['Posted · order 18 · $40', 'Final rejection · no debit', 'Unavailable', 'Posted · order 81 · $40'][actual]!
    step('Provider API', 'Look up R9 using the original key', 'Check the authoritative transaction ID, amount, currency, order and final status. Read the latest local ledger before changing it.', { state: { Expected: 'Order 18 · $40', Received: reply }, code: 'GET /refunds/by-reference/R9' })
    if (!verified || actual === 3) {
      status = 'Escalated'
      step('Review queue', 'Freeze further writes', verified ? 'The amount matches, but the order does not. Only an authorised reviewer can arrange a correction.' : 'The outcome is still unknown. Preserve the reservation and schedule a bounded follow-up. Do not issue new funds.', { state: state(), tone: 'warn' })
    } else if (settled) {
      status = 'Reconciled'
      reserved = 0
      step('Local ledger', 'Attach provider receipt and consume the reserve', 'The provider has paid order 18. Update the case atomically once and send one confirmation.', { state: state(), tone: 'ok' })
    } else {
      status = 'Compensated'
      reserved = 0
      step('Local ledger', 'Release the $40 reservation', 'The provider guarantees this attempt cannot settle. A new local entry reverses the hold. Notify the customer that the refund failed and route a new request for approval.', { state: state(), tone: 'ok' })
    }
  }
  const result = status === 'Escalated' ? 'Safely escalated. Keep R9 pending until a reviewer resolves the evidence.'
    : status === 'Reconciled' ? 'One verified $40 refund on order 18. No retry was needed.'
      : status === 'Compensated' ? 'No payout. The local hold was released after confirmed rejection.'
        : verified && issued > 1 ? 'Two refunds for one approval. Stop retries and open a correction case.'
          : 'Unsafe outcome. The agent cannot justify the customer message with reconciled records.'
  step('Audit log', 'Append the decision to R9', result, { state: state(), metrics: counts(), tone: decision !== 2 ? 'error' : status === 'Escalated' ? 'warn' : 'ok' })
  return { frames, ok: decision === 2, result, metrics: counts(), table: { headers: ['Audit item', 'Before request', 'After decision'], rows: [
    ['Case R9', 'Approved', status], ['Held funds', '$0', '$' + reserved], ['Provider record', 'No refund', verified ? issued + ' posted' : 'Unknown'],
  ] } }
}

export const refund: Experiment = {
  id: 'refund-reconciliation', sim: 9, title: 'Did the refund actually happen?', minutes: 18, level: 'Production',
  concepts: ['State reconciliation', 'Ambiguous outcomes', 'Distributed transactions', 'Saga pattern', 'Compensation', 'Audit trails', 'Human escalation'],
  definition: 'Reconciliation means comparing records of the same action until you know what happened and can explain or correct any difference.',
  purpose: 'A support agent needs evidence before promising a refund, repeating a payout or releasing money reserved for it.',
  analogy: 'A reservation desk can set aside a ticket while a bank processes payment. If the bank declines, a later cancellation frees the seat and preserves the booking history.',
  example: 'A shop approves $40 on order 18. Its agent sends the refund, waits and hears nothing. A provider receipt could settle the question even while the local copy still says pending.',
  mechanics: [
    'A distributed transaction spans more than one service. Some systems coordinate a single atomic commit, but this external provider cannot join the shop’s database transaction.',
    'A saga breaks a business operation into local commits. Reserve the money, request the payout, then confirm it. On a final rejection a compensating action can release the reservation. Compensation is a new recorded operation that can also fail.',
    'A timeout leaves the outcome ambiguous. Look up the original reference through the provider API. Match identity and amount as well as status. Store an audit trail of approval, evidence, timestamps and decisions without logging sensitive credentials.',
    'While the answer is unknown, pause and escalate if verification stays unavailable. Replay a temporary failure only if the provider contract permits the same key and payload within its active window. A settled payout may require human correction.',
  ],
  mistake: 'A matching amount on a different order is evidence of a problem. Never automatically take money back from a customer.',
  tradeoff: 'Escalation can delay a valid refund. Here a safe hold counts as a sound decision, while the customer outcome remains unresolved. All provider replies are fictional.',
  task: 'Keep the timeout and send a new key. Compare approved dollars with posted dollars. Now inspect a wrong-order receipt and an unavailable provider.',
  repair: 'Verify R9 before acting. Check for one payout on a match, no payout and no hold on final rejection, or a frozen case with a reviewer on incomplete evidence.',
  controls: [
    { key: 'outcome', label: 'Provider evidence', options: ['Paid order 18', 'Final rejection', 'Status unavailable', 'Paid order 81'] },
    { key: 'action', label: 'After the timeout', options: ['Retry with a fresh key', 'Claim success', 'Reconcile and act on evidence'] },
  ],
  initial: { outcome: 0, action: 2 }, broken: { outcome: 0, action: 0 }, fixed: { outcome: 0, action: 2 }, run: reconcile,
  questions: [
    { prompt: 'The local ledger is pending and the provider lookup is down. What is safe?', options: ['Close as paid', 'Keep the hold and escalate', 'Try a new key now'], answer: 1, feedback: ['Pending provides no proof of payment.', 'Preserve evidence and limit further effects until verification succeeds.', 'The first attempt may have succeeded.'] },
    { prompt: 'Which event permits automatic release of the local reservation here?', options: ['The first timeout', 'An unrelated $40 receipt', 'A final rejection that cannot settle later'], answer: 2, feedback: ['A delayed response could follow a successful payout.', 'The order must match.', 'The provider ruled out future settlement. Record compensation separately.'] },
  ],
  interview: { prompt: 'Is a saga equivalent to rolling back a local transaction?', answer: 'Each step commits separately and can be visible to others. A compensating action records a new change, may need approval and can fail. Make it safe to repeat and track unresolved cases.', followUp: 'What if two agents try to resolve the same case?' },
  sources: [['Azure Architecture Center · Saga pattern', 'https://learn.microsoft.com/en-us/azure/architecture/patterns/saga'], ['Stripe · Refunds', 'https://docs.stripe.com/refunds'], awsRetries],
}
