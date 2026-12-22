import type { Experiment, Run, Values } from '../types'
import { bar, postgres, read, trace } from './shared'

function readStatus(v: Values): Run {
  const { step, frames } = trace()
  const lag = read(v, 'lag', 8), at = read(v, 'at', 8)
  const split = read(v, 'split', 1) === 1, route = read(v, 'route', 2)
  // The link reopens at second 6. A queued update arrives on reopening if its ordinary
  // lag has elapsed. Ties are ordered update first, read second.
  const arrival = Math.max(split ? 6 : 0, lag)
  const isolated = split && at < 6
  const requiresLeader = route === 1 || (route === 2 && at < arrival)
  const blocked = requiresLeader && isolated
  const stale = !requiresLeader && at < arrival
  const observed = blocked ? 'Unavailable' : stale ? 'Pending · v1' : 'Paid · v2'
  const snapshot = (t: number) => ({
    Time: t + ' s', Leader: 'Paid · v2', Replica: t < arrival ? 'Pending · v1' : 'Paid · v2',
    Link: split && t < 6 ? 'Cut' : 'Connected',
  })
  step('Checkout', 'Confirm the order', 'A single authorised leader accepts the payment. The reader is in a different region.', { state: { Leader: 'Pending · v1', Replica: 'Pending · v1' } })
  step('Leader', 'Commit paid · v2', 'Store the new version and return its number to the buyer. A copy in another region can still be behind.', { state: { Leader: 'Paid · v2', Replica: 'Pending · v1', 'Minimum version': 2 } })
  const times = Array.from(new Set(split ? [at, arrival, 6] : [at, arrival])).sort((a, b) => a - b)
  if (split) step('Network', 'Lose the link between regions', 'The remote reader can reach its local copy but cannot ask the leader until second six.', { state: snapshot(0), tone: 'warn' })
  for (const t of times) {
    if (split && t === 6) step('Network', 'Restore the link', 'Regional copies can exchange updates again.', { state: snapshot(t) })
    if (t === arrival) step('Replica', 'Apply version 2', 'The delayed copy has caught up. Future reads agree unless another update changes the order.', { state: snapshot(t), tone: 'ok' })
    if (t !== at) continue
    if (route === 2) step('Read router', 'Require version 2 or newer', t < arrival ? 'The local copy is behind. Ask the leader for the version the buyer already saw.' : 'The local copy is current enough for this session.', { state: snapshot(t) })
    step('Order screen', 'Read at second ' + t, blocked ? 'The leader is unreachable. Show a temporary wait message rather than inventing an outcome.'
      : stale ? 'The local copy still says pending even though the write finished.' : 'This reader received the committed status.', {
      state: { ...snapshot(t), Route: requiresLeader ? 'Leader' : 'Replica', Display: observed },
      tone: blocked ? 'warn' : stale ? 'error' : 'ok',
    })
  }
  const result = blocked ? 'A safe refusal preserved freshness but missed the goal of showing the buyer a current status. Retry the read after reconnection.'
    : stale ? 'The first read was stale. Later convergence cannot change what the buyer already saw.' : 'The buyer saw version 2 on the first read.'
  const metrics = { 'Replica current at': arrival + ' s', 'First read': observed, 'Leader requests': requiresLeader ? 1 : 0 }
  return { frames, ok: !stale && !blocked, result, metrics, table: { headers: ['Moment', 'Leader', 'Replica'], rows: [
    ['Before payment', 'Pending', 'Pending'], ['At read · ' + at + ' s', 'Paid', at < arrival ? 'Pending' : 'Paid'], ['After sync', 'Paid', 'Paid'],
  ] } }
}

export const consistency: Experiment = {
  id: 'eventual-consistency', sim: 14, title: 'Why a paid order still says pending', level: 'Advanced', minutes: 16,
  concepts: ['Eventual consistency', 'Strong consistency', 'Read-your-writes', 'CAP theorem', 'High availability', 'Load balancing', 'Scalability'],
  definition: 'A replica is a copy of data. Eventual consistency means the copies converge when updates stop and communication and repair can continue.',
  purpose: 'A buyer who reads an old status may pay twice. Choose which copy can safely answer, especially when the link between regions fails.',
  analogy: 'Two service desks share a register. One records payment immediately. The other sees the change only when the next page arrives.',
  example: 'The leader confirms version 2 at second zero. A nearby replica gets it at second four. A lookup at second one can still return version 1.',
  mechanics: [
    'A load balancer spreads requests across servers. More read replicas can serve more readers and provide redundancy, but lag is the delay before a copy catches up. Adding replicas cannot remove a bottleneck at the single writer.',
    'Linearizability is a strong guarantee. Operations behave as if they took effect one at a time, respecting real-time order. Here one stable leader serves current reads. Read-your-writes is a narrower guarantee for a session. Require at least the version returned by that user’s write.',
    'A network partition prevents some servers from communicating. CAP says that under a partition a system cannot guarantee both linearizability and a successful response to every request at a nonfailed node. A local reply can be stale. Waiting can preserve freshness but sacrifice availability.',
    'High availability in practice also involves redundancy, failover, health checks and tested recovery. CAP availability is a formal property, distinct from a measured uptime percentage.',
  ],
  mistake: 'The copies agreeing eventually does not guarantee the first read was fresh. Never treat an old pending value as permission to repeat a payment.',
  tradeoff: 'The model has one stable writer, a single delayed copy and no competing updates. Link recovery occurs before a read at second six. Real leaders can fail and replicas can lag longer.',
  task: 'Read the local copy one second after the payment with four seconds of lag. Then cut the link and require version 2. Which run returns a stale status, and which refuses?',
  repair: 'Use the version check with a connected leader. With a partition, repeat only the status read after second six. Verify the first read in each repaired run says paid.',
  controls: [
    { key: 'lag', label: 'Normal replica delay', min: 0, max: 8, unit: 'seconds' },
    { key: 'at', label: 'Read after commit', min: 0, max: 8, unit: 'seconds' },
    { key: 'split', label: 'Regional link', options: ['Connected', 'Cut until second 6'] },
    { key: 'route', label: 'Read policy', options: ['Local replica', 'Leader only', 'Require version 2'] },
  ],
  initial: { lag: 1, at: 2, split: 0, route: 0 }, broken: { lag: 4, at: 1, split: 0, route: 0 }, fixed: { lag: 4, at: 1, split: 0, route: 2 }, run: readStatus,
  questions: [
    { prompt: 'Version 2 arrives after four seconds. At second two, what does a local-only read see?', options: ['Version 2', 'Version 1', 'No record ever existed'], answer: 1, feedback: ['The local copy has not applied the change.', 'Version 1 remains readable until the update arrives.', 'An old row already exists.'] },
    { prompt: 'A remote region cannot reach the leader and only holds version 1. A user needs version 2 now. What preserves freshness?', options: ['Report temporary unavailability', 'Add an identical stale reader', 'Return version 1 as current'], answer: 0, feedback: ['The region cannot provide the required version yet.', 'Another stale copy adds capacity but no new evidence.', 'The reply would violate the required version.'] },
  ],
  interview: { prompt: 'Does read-your-writes guarantee every reader has the latest data?', answer: 'It protects a session from losing sight of its own changes. Another session can still see an earlier version. Linearizability requires a global order compatible with real time.', followUp: 'Which parts of a shop can safely tolerate stale reads?' },
  sources: [['PostgreSQL · Log shipping and standby servers', 'https://www.postgresql.org/docs/current/warm-standby.html'], ['Gilbert and Lynch · Brewer’s conjecture and the feasibility of consistent, available, partition-tolerant web services', 'https://www.comp.nus.edu.sg/~gilbert/pubs/BrewersConjecture-SigAct.pdf']],
}

function consume(v: Values): Run {
  const { frames, step } = trace()
  const policy = read(v, 'policy', 2)
  const crash = read(v, 'crash', 2), duplicate = read(v, 'republish', 1) === 1
  const end = duplicate ? 43 : 42
  let next = 41, reads = 0, writes = 0, ignored = 0, restarted = false
  const metrics = () => ({ Deliveries: reads, 'Saved credits': writes, 'Replays ignored': ignored, 'Next offset': next })
  const snapshot = () => ({ state: metrics(), bars: [bar('Deliveries', reads, 3), bar('Credits', writes, 3)] })
  const rows: (string | number)[][] = []
  step('Producer', 'Append credit event E7 at offset 41', 'One logical event should give a customer ten points exactly once. The group’s saved position is 41.', { ...snapshot(), state: { ...metrics(), Policy: ['Commit early', 'Commit late', 'Commit late and deduplicate'][policy]! } })
  if (duplicate) step('Producer', 'Publish E7 again at offset 42', 'An application repeated the same business event. It has a new position but the same event ID.', { state: { 'Offset 41': 'E7', 'Offset 42': 'E7' } })
  // At most one restart plus one extra source record.
  for (let i = 0; i < 3 && next < end; i++) {
    const offset = next
    reads++
    step('Consumer', 'Read E7 at offset ' + offset, 'Reading a record alone does not advance this group’s saved restart point.', snapshot())
    const commit = () => {
      next = offset + 1
      step('Kafka', 'Save next offset ' + next, policy === 0 ? 'An early commit skips this record on restart, even if work is unfinished.' : 'After a successful database commit, advance the group’s next position.', snapshot())
    }
    if (policy === 0) commit()
    const lost = !restarted && crash === 1
    const skip = policy === 2 && writes > 0
    if (!lost) {
      if (skip) ignored++
      else writes++
      step('Rewards database', skip ? 'Ignore recorded ID E7' : 'Add ten points', skip ? 'The unique event ID and credit share a transaction. A repeated ID creates no new credit.'
        : writes > 1 ? 'The same event granted points again.' : 'The credit is durable. Kafka cannot reverse this separate database transaction.', { ...snapshot(), tone: writes > 1 ? 'error' : 'ok' })
    }
    rows.push([offset, 'E7', lost ? 'Interrupted' : skip ? 'Ignored' : '+10', writes * 10])
    if (!restarted && crash !== 0) {
      restarted = true
      step('Consumer', 'Crash and resume at ' + next, next === offset ? 'The saved position still points to this record. Kafka will deliver it again.' : 'The saved position is already past this record.', { ...snapshot(), tone: 'warn' })
    } else if (policy !== 0) commit()
  }
  const ok = writes === 1 && next === end
  const result = ok ? 'One E7 credit worth ten points. The saved offset is past the final record.' : writes === 0 ? 'Skipped credit. The early commit moved past unfinished work.' : 'E7 granted ' + (writes * 10) + ' points. A replay reached an unprotected database.'
  step('Rewards audit', 'Match one event to one credit', result, { ...snapshot(), tone: ok ? 'ok' : 'error' })
  return { frames, ok, metrics: metrics(), result, table: { headers: ['Offset', 'Event ID', 'Effect', 'Points'], rows } }
}

export const kafka: Experiment = {
  id: 'kafka-duplicates', sim: 15, title: 'Replay a Kafka record without paying twice', minutes: 17, level: 'Advanced',
  concepts: ['Kafka fundamentals', 'Producers and consumers', 'Duplicate messages', 'Deduplication', 'At-most-once delivery', 'At-least-once delivery', 'Exactly-once processing limitations', 'Dead-letter queues'],
  definition: 'Kafka stores an ordered stream of records in each partition. A producer writes a record. A consumer reads it and can save a position called an offset for its group to resume from.',
  purpose: 'If the consumer stops between updating a rewards database and saving its position, the same event can grant points twice.',
  analogy: 'A clerk enters vouchers from a numbered ledger. A bookmark marks the next line. A separate list of redeemed voucher IDs catches both reread lines and repeated vouchers.',
  example: 'E7 appears at position 41. The customer receives ten points before the consumer stops. If the saved next position is still 41, the restarted consumer reads E7 again.',
  mechanics: [
    'Committing the next offset before work gives at-most-once processing of this record in this model. A crash can skip the work. Committing after work supports at-least-once processing when records remain available and the consumer eventually recovers.',
    'An offset identifies a position within one partition. An application can publish one business event at two different offsets. Use the stable event ID to prevent a duplicate effect. Save the unique ID and the points in one transaction.',
    'Kafka transactions can coordinate Kafka outputs and input offsets. Consumers using read_committed ignore aborted writes. This does not include an independent rewards database or payment provider.',
    'For a persistently invalid record, retain evidence, bound retries and consider a dead-letter queue for review. Ensure the handoff is durable before advancing. Skipping an event can break required ordering.',
  ],
  mistake: 'Producer-side retry protection cannot deduplicate a separate consumer’s database changes. Counting deliveries is different from counting customer credits.',
  tradeoff: 'The model has one partition, one group, one restart and a durable record of event IDs. Retain those IDs for the replay window. Real streams also require retention, rebalance and ordering policies.',
  task: 'Crash before the credit with an early commit. Then crash after the credit with a late commit. Compare lost points with duplicate points.',
  repair: 'Commit late and save the business ID atomically. Add a second copy of E7 at another offset. Verify three deliveries after a post-credit crash still grant only ten points.',
  controls: [
    { key: 'policy', label: 'Consumer policy', options: ['Commit before work', 'Commit after work', 'Commit after · unique event ID'] },
    { key: 'crash', label: 'First delivery', options: ['No crash', 'Crash before credit', 'Crash just after credit'] },
    { key: 'republish', label: 'Source log', options: ['E7 at position 41', 'E7 at 41 and 42'] },
  ],
  initial: { policy: 1, crash: 0, republish: 0 }, broken: { policy: 1, crash: 2, republish: 0 }, fixed: { policy: 2, crash: 2, republish: 0 }, run: consume,
  questions: [
    { prompt: 'The group saved 42 before processing 41. A crash precedes the credit. What resumes?', options: ['41 because the credit is missing', 'The whole stream', '42, leaving 41 unfinished'], answer: 2, feedback: ['Kafka cannot inspect the independent database.', 'This group already has a valid saved position.', 'The committed number is the next position to read.'] },
    { prompt: 'The same event is published at offsets 41 and 42. Which unique constraint can protect the rewards table?', options: ['One row per business event ID', 'One row per offset', 'One row per customer forever'], answer: 0, feedback: ['Both records share E7.', 'The positions differ, so both writes would pass.', 'Legitimate future awards for the customer would be blocked.'] },
  ],
  interview: { prompt: 'What does exactly once mean across Kafka and an external database?', answer: 'Define the effect first. Kafka can commit output records and input offsets together. For an external credit, atomically record the business ID with the credit and allow redelivery. Check that retries change the balance once.', followUp: 'What happens if a replay is older than the retained list of event IDs?' },
  sources: [['Apache Kafka · Message delivery semantics', 'https://kafka.apache.org/documentation/#semantics'], postgres],
}
