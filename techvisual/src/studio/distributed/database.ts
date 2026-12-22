import type { Experiment, Run, Values } from '../types'
import { bar, outbox, postgres, read, trace } from './shared'

function reserve(v: Values): Run {
  const { frames, step } = trace()
  const strategy = read(v, 'strategy', 2), overlap = read(v, 'overlap', 1) === 1
  const initial = read(v, 'stock', 3, 1)
  let stock = initial, version = 1
  const bookings: string[] = []
  const live = () => ({ Stock: stock, Version: version, Reservations: bookings.length })
  const snapshot = () => ({ stock, version })
  const inspect = (who: string) => {
    const seen = snapshot()
    step('Buyer ' + who, 'Read ' + stock + ' remaining', strategy === 2 ? 'Lock this row before deciding whether to sell. A competing writer must wait.' : 'Save a copy of the number of items and the row version at read time.', {
      state: live(), code: 'SELECT stock, version FROM tickets WHERE id = 7' + (strategy === 2 ? ' FOR UPDATE' : ''),
    })
    return seen
  }
  const commit = (who: string, seen: ReturnType<typeof snapshot>) => {
    if (strategy === 1 && seen.version !== version) {
      step('Buyer ' + who, 'Reject the stale update', 'The version condition matched zero rows. Read again and repeat the stock check.', {
        state: { 'Expected version': seen.version, 'Saved version': version, 'Rows changed': 0 },
        code: 'UPDATE tickets SET stock = stock - 1, version = version + 1\nWHERE id = 7 AND stock > 0 AND version = ' + seen.version, tone: 'warn',
      })
      seen = inspect(who)
    }
    if (seen.stock === 0) {
      step('Buyer ' + who, 'Decline this reservation', 'The latest count is zero. No item can be promised.', { state: live(), tone: 'ok' })
      return
    }
    const old = seen.version !== version
    stock = seen.stock - 1
    version++
    bookings.push(who)
    step('Buyer ' + who, 'Save ' + stock + ' remaining and confirm', old ? 'B reused a stale count. Two reservations now appear as one stock change.' : 'This transaction commits its reservation and inventory change together. Any row lock is released.', {
      state: live(), tone: old ? 'error' : 'ok',
      bars: [bar('Stock consumed', initial - stock, 3), bar('Reservations', bookings.length, 3)],
    })
  }
  step('Booking service', 'Read the reservation rule', 'Two buyers each want one ticket. Verify that every confirmation removes one ticket from inventory.', {
    state: { ...live(), Policy: ['Blind write', 'Check version', 'Lock row'][strategy]!, Timing: overlap ? 'Overlapping' : 'Sequential' },
  })
  const a = inspect('A')
  const b = overlap && strategy !== 2 ? inspect('B') : null
  if (overlap && strategy === 2) step('Buyer B', 'Wait for A to release row 7', 'A holds a conflicting lock. This one-way wait has no cycle.', { state: { Holder: 'A', Waiting: 'B' } })
  commit('A', a)
  commit('B', b ?? inspect('B'))
  const ok = initial - stock === bookings.length
  const result = ok ? 'Every confirmed reservation consumed exactly one item.' : bookings.length > initial ? 'Two buyers reserved the last item. One promise cannot be met.' : 'Inventory is wrong even without an oversale. One decrement was lost.'
  step('Inventory audit', 'Compare promises with stock', result, { state: { 'Starting stock': initial, ...live() }, tone: ok ? 'ok' : 'error' })
  return { frames, ok, result, metrics: { ...live(), 'Confirmed buyers': bookings.join(', ') } }
}

export const race: Experiment = {
  id: 'race-condition', sim: 12, title: 'Two buyers, one remaining ticket', minutes: 15, level: 'Intermediate',
  concepts: ['Race conditions', 'Concurrency', 'Optimistic locking', 'Pessimistic locking', 'Isolation levels', 'Deadlocks'],
  definition: 'Concurrent operations overlap in time. A race condition occurs when their timing changes whether the result is correct.',
  purpose: 'Separate reads and writes can each look valid while together promising more items than exist.',
  analogy: 'Two clerks read the same seating chart. Each confirms the last seat before seeing the other clerk’s mark.',
  example: 'Both buyers see one item. Each calculates zero remaining. The database ends at zero with two confirmations. Testing only that stock never goes negative misses the problem.',
  mechanics: [
    'Under PostgreSQL Read Committed, each ordinary query sees a snapshot of committed data. Another writer can commit between two statements. Writing a number calculated from an old read can erase a change.',
    'Optimistic locking reads a version and includes that version in the update condition. Every writer must advance it. If no row changes, check the latest data again. Pessimistic locking uses SELECT FOR UPDATE inside a transaction to make conflicting writers wait.',
    'One wait is normal. A deadlock is a cycle, for example when A holds row 7 and wants 8 while B holds 8 and wants 7. Take locks in consistent order. Roll back and retry the whole aborted transaction within limits.',
    'For this simple sale, UPDATE tickets SET stock = stock - 1 WHERE id = 7 AND stock > 0 can reserve atomically. Confirm only when one row changed and the transaction committed.',
  ],
  mistake: 'A nonnegative inventory count alone cannot detect a lost decrement. Check that the starting stock minus the remaining stock equals confirmed sales.',
  tradeoff: 'Optimistic checks save waiting when collisions are rare but may force retries. Row locks can queue many writers. The trace assumes two transactions, one item type and no external side effects.',
  task: 'Try two starting tickets with overlapping reads and a blind write. Find the lost decrement even though both buyers could have been served.',
  repair: 'Keep the overlap. With one ticket compare a version check and a row lock. Identify which buyer rereads or waits. Each run should confirm just one buyer.',
  controls: [
    { key: 'stock', label: 'Starting inventory', min: 1, max: 3, unit: 'tickets' },
    { key: 'overlap', label: 'Timing', options: ['A finishes before B', 'Both try to read first'] },
    { key: 'strategy', label: 'Write strategy', options: ['Blind write', 'Optimistic · check version', 'Pessimistic · lock row'] },
  ],
  initial: { stock: 1, overlap: 0, strategy: 0 }, broken: { stock: 1, overlap: 1, strategy: 0 }, fixed: { stock: 1, overlap: 1, strategy: 1 }, run: reserve,
  questions: [
    { prompt: 'Start at two. Both buyers read two, then blindly write one and confirm. What is wrong?', options: ['One decrement disappeared', 'One buyer must have been denied', 'Nothing since stock is positive'], answer: 0, feedback: ['Two reservations should leave zero.', 'Blind updates can both succeed.', 'Positive stock is misleading when two items have sold.'] },
    { prompt: 'A conditional update reports zero changed rows. What next?', options: ['Send a receipt', 'Read again before deciding', 'Remove the version check'], answer: 1, feedback: ['No reservation was recorded.', 'The row may have changed or stock may be gone.', 'A blind retry can overwrite the latest value.'] },
  ],
  interview: { prompt: 'Would you always lock before reading?', answer: 'For a simple counter I would first try a conditional update and check the affected row count. For a decision across several rows I would consider ordered locks or serializable transactions with retries, then measure contention.', followUp: 'How would a payment API call inside a locked transaction affect other buyers?' },
  sources: [postgres, ['PostgreSQL · Row locks and deadlocks', 'https://www.postgresql.org/docs/current/explicit-locking.html']],
}

function transfer(v: Values): Run {
  const { frames, step } = trace()
  const mode = read(v, 'mode', 2), crash = read(v, 'crash', 3)
  const atomic = mode > 0, reliable = mode === 2, dedupe = read(v, 'dedupe', 1) === 1
  let a = 150, b = 50, pending = false, notifications = 0, deliveries = 0
  const state = () => ({ 'A · saved': '$' + a, 'B · saved': '$' + b, 'Outbox T7': pending ? 'Pending' : 'Empty', Notifications: notifications })
  const metrics = () => ({ 'Saved total': '$' + (a + b), Deliveries: deliveries, Notifications: notifications })
  const save = () => ({ state: state(), metrics: metrics(), bars: [bar('A balance', a, 200), bar('B balance', b, 200)] })
  step('Transfer service', 'Move $40 from A to B', 'Start with $200 in total. One completed transfer needs one notification.', { ...save(), state: { ...state(), 'Unique inbox IDs': dedupe ? 'On' : 'Off', Policy: ['Autocommit', 'Transaction', 'Outbox'][mode]! } })
  if (!atomic) a -= 40
  step('Account A', 'Subtract $40', atomic ? 'The working balance is $110. Other readers still see $150 until commit.' : 'Autocommit makes this first change visible immediately.', {
    ...save(), state: { ...state(), 'A · working': '$110' }, code: (atomic ? 'BEGIN;\n' : '') + 'UPDATE accounts SET balance = balance - 40 WHERE id = \'A\';',
  })
  if (crash === 1) {
    step('Database', 'Recover after a crash', atomic ? 'The unfinished transaction never committed. Recovery preserves both original balances.' : 'The debit already committed. Recovery cannot invent the missing credit.', { ...save(), tone: atomic ? 'ok' : 'error' })
  } else {
    a = 110
    b += 40
    pending = reliable
    step('Database', 'Save the credit' + (reliable ? ' and the event' : ''), reliable ? 'The transfer and an instruction to publish T7 commit together.' : 'The balances are correct. No durable instruction to send the notification exists yet.', {
      ...save(), code: "UPDATE accounts SET balance = balance + 40 WHERE id = 'B';" + (reliable ? "\nINSERT INTO outbox(event_id) VALUES ('T7');" : '') + (atomic ? '\nCOMMIT;' : ''),
    })
    if (crash === 2) step('Transfer service', 'Stop before publishing T7', reliable ? 'A separate worker can find the saved instruction after restart.' : 'The balance transfer survived but the notification was lost.', { ...save(), tone: reliable ? 'warn' : 'error' })
    if (crash !== 2 || reliable) {
      for (let i = 0; i < (crash === 3 && reliable ? 2 : 1); i++) {
        deliveries++
        if (!dedupe || notifications === 0) notifications++
        step('Inbox', 'Receive event T7', i === 0 ? 'Create a local inbox notification. A protected inbox stores the event ID with that row.'
          : dedupe ? 'The inbox already recorded T7. Skip the replay.' : 'The inbox accepted T7 again and created a duplicate notification.', { ...save(), tone: notifications > 1 ? 'error' : 'ok' })
        if (i === 0 && crash === 3) step('Publisher', 'Stop after delivery', reliable ? 'T7 is still pending. The relay will resend it after recovery.' : 'The inbox received the event, but there is no recovery log to replay here.', { ...save(), tone: 'warn' })
      }
      pending = false
    }
  }
  const rollback = atomic && crash === 1
  const ok = rollback ? a === 150 && b === 50 && notifications === 0 : a === 110 && b === 90 && notifications === 1
  const result = rollback ? 'Safe rollback. The transfer did not complete. Neither balance changed and no notification was sent.'
    : a + b !== 200 ? 'The two balances lost $40. The statements committed separately.'
      : !notifications ? 'Balances match, but the notification is missing.' : notifications > 1 ? 'The publisher recovered but the inbox counted a replay twice.' : 'Transfer complete. The balance total is $200 and one notification exists.'
  step('Auditor', 'Check balances and inbox', result, { ...save(), tone: ok ? 'ok' : 'error' })
  return { frames, ok, result, metrics: metrics(), table: { headers: ['Record', 'Before', 'After'], rows: [['A', '$150', '$' + a], ['B', '$50', '$' + b], ['Inbox', 0, notifications]] } }
}

export const transactions: Experiment = {
  id: 'transactions', sim: 13, title: 'Save a transfer and its notification', minutes: 17, level: 'Intermediate',
  concepts: ['Database transactions', 'ACID', 'Data consistency', 'Transactional outbox', 'Event-driven architecture', 'Message queues'],
  definition: 'A database transaction groups related changes so they all become permanent together or none do. A commit saves the group. A rollback discards unfinished changes.',
  purpose: 'Money can disappear if a debit survives a crash but the matching credit does not. A second failure can hide a completed transfer from another service.',
  analogy: 'A clerk files both sides of a transfer and a dispatch slip in one folder. The next shift checks outstanding slips, even if the original clerk went home.',
  example: 'Moving $40 between balances of $150 and $50 should leave $110 and $90. If the clerk stops between updates, keeping $150 and $50 is safer than leaving $110 and $50.',
  mechanics: [
    'ACID names four properties. Atomicity keeps the group together. Consistency preserves declared rules and relies on correct application logic. Isolation limits interference from concurrent work. Durability keeps a successful commit through a crash under the stated storage guarantees.',
    'PostgreSQL Read Committed takes a fresh snapshot for each ordinary query. Repeatable Read uses a stable transaction snapshot but can allow conflicting decisions on different rows. Serializable requires committed results compatible with some serial order. Retry the whole transaction on a serialization failure.',
    'A transactional outbox stores an event with the transfer in one database transaction. A relay later sends it through a queue. A consumer creates the notification asynchronously, so the original caller can finish before the inbox updates.',
    'If the relay stops after sending and before marking the row sent, it may repeat a delivery. Store the event ID and the inbox change together under a uniqueness rule.',
  ],
  mistake: 'Wrapping two balance changes in one transaction still leaves a gap before a separate message send.',
  tradeoff: 'An outbox adds storage, relay delay and cleanup. Here one local inbox row represents a notification. Sending external email needs separate safeguards. A safe rollback counts as preserved integrity.',
  task: 'Crash after the debit and inspect the total. Then group the balances but crash before sending. Find a failure that checking only the balance total would miss.',
  repair: 'Use a transaction with an outbox. Stop the publisher after delivery and deduplicate T7 at the inbox. Verify two deliveries create one notification.',
  controls: [
    { key: 'mode', label: 'Save policy', options: ['Separate statements', 'One balance transaction', 'Transaction with outbox'] },
    { key: 'crash', label: 'Stop service', options: ['No interruption', 'After debit', 'Before publishing', 'After delivery'] },
    { key: 'dedupe', label: 'Inbox handling', options: ['Record every event', 'Deduplicate event ID'] },
  ],
  initial: { mode: 1, crash: 0, dedupe: 0 }, broken: { mode: 0, crash: 1, dedupe: 0 }, fixed: { mode: 2, crash: 1, dedupe: 1 }, run: transfer,
  questions: [
    { prompt: 'A crash follows the debit inside an uncommitted transaction. What remains?', options: ['$110 and $50', '$150 and $50', '$110 and $90'], answer: 1, feedback: ['This would leave half a transfer.', 'No change committed, so both original balances survive.', 'The credit never ran.'] },
    { prompt: 'A relay sends T7 twice after restarting. Which design keeps one inbox row?', options: ['A faster relay', 'Mark sent before delivery', 'A unique T7 stored atomically with the notification'], answer: 2, feedback: ['A faster relay still has a failure window.', 'A crash after marking can lose the message.', 'The repeated ID conflicts in the same database operation.'] },
  ],
  interview: { prompt: 'Why put the event in the same database as the transfer?', answer: 'The local transaction can commit both or neither. This avoids losing the intent to publish after a committed transfer. A relay can still redeliver, so the consumer also needs a durable identity check.', followUp: 'How would you monitor a relay that silently stopped?' },
  sources: [['PostgreSQL · Transactions', 'https://www.postgresql.org/docs/current/tutorial-transactions.html'], postgres, outbox],
}
