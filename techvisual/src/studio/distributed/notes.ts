/** Explanations and transfer exercises use the exact baseline concept labels. */
export const notes: Record<string, [string, string]> = {
  'Client-server architecture': [
    'A client asks for work and a server performs it. Here the shop screen is the client. A gateway forwards its message to the payment service. If the screen closes, which record can prove whether the work finished?',
    'Lose the reply and stop at the first timeout. Look for L1 in the database while the screen is still waiting for confirmation. The server already saved the debit, so a client error alone cannot establish payment failure.',
  ],
  'HTTP and REST': [
    'HTTP gives programs a way to send requests and replies. REST is a design style that exposes resources, such as orders, through a common interface. Which request could check an order without creating another one?',
    'Read the first line of the status request. GET /orders/18 asks for the state of order 18. A 503 response means the service is unavailable. It leaves the status unknown. Repeating a read is safe here, while repeating a creation request needs a separate guarantee.',
  ],
  'API contracts': [
    'An API contract is a promise about how two programs exchange data. It specifies required fields, units, outcomes and errors. What happens if two calls use the same active payment key but disagree about the amount?',
    'Keep merchant A and K1, wait one hour, then send $120. Expect a conflict and only L1 for $100. The original amount is part of the request the server agreed to recognise. A different contract could report this conflict differently.',
  ],
  'Synchronous vs asynchronous execution': [
    'With synchronous work, the caller waits for the operation to finish before continuing. Asynchronous work can finish later. Can a transfer be saved while the recipient’s inbox is still empty?',
    'Use the transaction with an outbox and stop before publishing. Inspect both balances and the pending event. The transfer committed first. A worker later delivers the notification. A receipt for the transfer alone cannot prove inbox delivery.',
  ],
  Webhooks: [
    'A webhook is a message one system sends to another over HTTP when an event occurs. It saves repeated status checks, but deliveries may be late or repeated. Should a second “refund paid” message issue another refund?',
    'Compare two notifications carrying the same provider event ID and refund reference. Verify authenticity, save the event once and match the paid amount to R9. One local update and no extra payment request are expected. The message reports a past action.',
  ],
  Polling: [
    'Polling means asking a source for updates on a schedule. It can recover changes missed by a webhook. A cursor is a bookmark for the next page of changes. When is it safe to save the new bookmark?',
    'Imagine saving a cursor for page three before storing refunds from page two. A crash can skip page two on restart. Save its changes before advancing, preferably together. Retrying page two must recognise the same refund IDs. Bound the polling rate to protect the provider.',
  ],
  'Event-driven architecture': [
    'In an event-driven system, a service publishes a fact and other services decide how to respond. “Transfer completed” is a fact. “Move $40” requests an action. Why does the distinction matter during replay?',
    'Replay transfer event T7 for the inbox. The consumer should produce a single notification and leave the balances at $110 and $90. Treating the event as another transfer instruction would move money twice.',
  ],
  'Message queues': [
    'A queue stores work until a consumer can handle it. It can absorb a temporary burst while workers catch up. If 120 messages arrive per second and four workers each handle 20, how quickly does the backlog grow?',
    'Compute the total processing rate as 4 × 20 = 80 per second. Starting empty, the queue gains 40 messages per second, or 2,400 in one minute. Six such workers can just keep pace. Draining the old backlog needs extra capacity or fewer arrivals.',
  ],
  'Kafka fundamentals': [
    'Kafka keeps streams of events in named topics. Each topic contains one or more ordered logs called partitions. An offset identifies a position in one partition. Does offset 41 in two different partitions identify the same record?',
    'Write down the topic, partition and offset for each record. Orders partition 0 at 41 and orders partition 1 at 41 are separate positions. A consumer group tracks a next position for each partition. Compare the event IDs separately to establish business identity.',
  ],
  'Producers and consumers': [
    'A producer publishes an event. A consumer reads it and performs work. A producer can publish a second copy and a consumer can also reread the original. Which kind of repeat changes the log?',
    'Compare E7 at positions 41 and 42 with a crash after credit at position 41. A new position indicates a new publish. A second delivery at 41 uses the original position. Both can grant points twice if the receiver ignores the event ID.',
  ],
  'Dead-letter queues': [
    'A dead-letter queue holds records that could not be processed after a limited number of attempts. Moving them aside can unblock other work. What evidence would you keep if a rewards message had no customer reference?',
    'Keep the event ID, source position, safe diagnostic details and attempt count with the failed item. Verify the handoff is durable before advancing the original position. After correcting the cause, replay by ID and confirm one credit. Pause dependent events if they require strict order.',
  ],
  'Duplicate messages': [
    'A duplicate message carries work the receiver has already seen. It can arrive after a successful update if the worker stopped before recording progress. Can one log entry produce two credits?',
    'Publish E7 once, commit after work and crash just after credit. Both deliveries use offset 41. The second adds ten more points because the receiver has no saved event ID. The same source position appearing twice distinguishes replay from a second publish.',
  ],
  Idempotency: [
    'An operation is idempotent when repeating it has the same intended effect as doing it once. The replies can differ. Which quantity should remain unchanged when the customer repeats one purchase?',
    'Lose the first confirmation and keep order-05 on the retry. Two calls should leave the ledger at $100 with one debit. The effect to check is money taken. Counting calls alone would label the safe repeat as a duplicate payment.',
  ],
  'Idempotency keys': [
    'An idempotency key labels one intended operation across attempts. It works within a particular service, account and retention policy. Is keeping the same text enough when a request changes accounts?',
    'Route K1 to merchant B after the first charge for merchant A. The teaching service has a separate record for each merchant, so two debits appear. Restore A and repeat before hour 24. Check the account, operation, payload and expiry together.',
  ],
  Deduplication: [
    'Deduplication recognises a repeat and suppresses an extra effect. The identifier must stay the same across the repeats you intend to catch. Would the customer ID alone make a good key for points awards?',
    'Imagine E7 and E8 are two legitimate awards for the same person. A customer-only rule drops E8. A unique award ID lets both stand. Now publish E7 twice and save its ID with the credit. Expect one E7 credit and one ignored replay.',
  ],
  'At-most-once delivery': [
    'At most once allows a record to be missed. Saving progress before doing the work avoids replay of that position after a crash, at the cost of possible loss. Where is the dangerous interval?',
    'Commit offset 42 and stop before applying the credit for 41. Restart begins at 42. The database has zero credits because the bookmark passed an unfinished record. This may suit disposable measurements and is risky for rewards.',
  ],
  'At-least-once delivery': [
    'At least once allows a message to arrive more than once. The consumer saves progress after durable work. This requires recoverable consumers and records retained until processing succeeds. What if the worker stops after the write?',
    'Use commit after work and crash after adding points. The saved position remains 41. On restart the same event returns. A durable event ID can keep both deliveries safe even though the consumer runs twice.',
  ],
  'Exactly-once processing limitations': [
    'Exactly once must specify which result changes once. Kafka can commit output records and input offsets together. A separate database is outside that transaction. What do you need to prove about a points balance?',
    'Use a late commit, a unique event ID and a crash after credit. Inspect two deliveries but just ten points. The database itself enforces the effect once. A remote email or payment would need its own safeguard at that destination.',
  ],
  'Database transactions': [
    'A transaction is a group of database operations that can succeed or fail as a unit. A commit makes the group permanent. If a service crashes between debit and credit, which balance should survive?',
    'Set the stop point after the debit. With separate statements the saved total is $160. With one transaction the balances return to $150 and $50. Recovery discards the uncommitted debit. No successful transfer was recorded.',
  ],
  ACID: [
    'Atomicity keeps a group together. Consistency protects defined rules. Isolation limits other transactions’ interference. Durability keeps committed work through a crash. Which property prevents half a transfer from being saved?',
    'Interrupt before the credit to test atomicity. Interrupt after commit to test durability. In both cases check that the total stays $200 for consistency. To investigate isolation separately, schedule another reader while the first transaction is unfinished.',
  ],
  'Isolation levels': [
    'An isolation level determines what concurrent work a transaction may observe. PostgreSQL Read Committed refreshes an ordinary query’s snapshot each statement. Repeatable Read keeps the same transaction snapshot. Can two reads disagree?',
    'Read stock, let another transaction commit a sale, then run the same ordinary query again. Read Committed can see the new count. Repeatable Read keeps the earlier view. A stable snapshot alone cannot prevent every cross-row conflict. Serializable may abort a transaction to preserve a serial outcome.',
  ],
  'Race conditions': [
    'A race condition means the timing of operations determines whether the result is correct. A buyer reading old stock can write a stale answer. Can a positive remaining stock count still conceal an error?',
    'Start with two tickets. Let both buyers read two and blindly write one. Two reservations exist but only one ticket disappeared from inventory. Compare the initial and final counts against the number of confirmations.',
  ],
  Concurrency: [
    'Concurrency means several operations are in progress during the same period. They can take turns on one processor. Parallel work actually runs at the same instant. Does overselling require two processors?',
    'List the actions in order as A reads, B reads, A saves and B saves. One processor can run that sequence. With one ticket and blind writes, both buyers see one available and both confirm. The decisions overlapped even though each action ran separately.',
  ],
  Deadlocks: [
    'A deadlock is a cycle of waits where each participant needs something held by another participant in that cycle. Is buyer B waiting for buyer A enough to prove one?',
    'With a single locked ticket, A can finish and release it. Now draw A holding row 7 while waiting for 8 and B holding 8 while waiting for 7. The closed cycle proves deadlock. Acquire both in the same order and retry a transaction the database aborts.',
  ],
  'Optimistic locking': [
    'Optimistic locking lets workers read freely and rejects a write when the saved version changed. It works well when conflicts are uncommon. What if both buyers originally saw version 1?',
    'Overlap the reads. A saves version 2. B’s condition still requires version 1, so zero rows change. B must reread. With one ticket there is no stock left. With two, B can reserve the remaining ticket using the new version.',
  ],
  'Pessimistic locking': [
    'Pessimistic locking protects a decision by taking a lock before reading the value used to decide. A conflicting writer waits. What should the second buyer see after the first commits?',
    'Lock the final ticket using a PostgreSQL locking read in a Read Committed transaction. B waits while A buys it, then sees zero. Keep the lock short. Waiting for a customer to fill in a form while holding it would delay every competing request.',
  ],
  'Strong consistency': [
    'Linearizability is a strong consistency guarantee. Operations appear to happen one at a time in an order that respects real time. What must a read begun after a completed write return?',
    'The leader acknowledged paid at version 2. Without a later write, a fresh read must return paid. An isolated replica with version 1 cannot satisfy that guarantee alone. Quorum overlap is useful evidence of shared copies, but a protocol must still order competing writes.',
  ],
  'Eventual consistency': [
    'Eventually consistent replicas may disagree temporarily. If updates stop and communication and repair continue, the copies converge. Does convergence imply a known maximum delay?',
    'Set normal lag to four seconds and read at seconds one and four. The first read can show pending and the next paid. Four seconds is an input to this model. A real system needs separate measurements or a service guarantee to establish a time bound.',
  ],
  'Distributed transactions': [
    'A distributed transaction coordinates changes across separate systems. With two-phase commit, participants first promise they can commit and then follow a shared decision. What if a payment provider offers only an ordinary refund API?',
    'List who can promise to prepare and wait for a commit decision. The local database can group its own updates. The fictional provider has no prepare operation. Record a pending case and reconcile its separate outcome. Rolling back a local update cannot undo a posted refund.',
  ],
  'Saga pattern': [
    'A saga coordinates a sequence of local transactions. Each step records progress. A later failure can require another action to counter an earlier step. Why keep evidence after each step?',
    'Follow R9 through reserve, provider request and verification. Stop after the provider pays. On recovery use the saved reference to find the receipt and finish the case. Repeating the entire sequence under a new reference could create a second payout.',
  ],
  Compensation: [
    'Compensation is a new business action that offsets an earlier committed action. The original remains in the audit trail. When is releasing a refund reservation safe?',
    'Compare a final rejection with an unavailable status. Only a final rejection here proves the provider cannot settle later. Release the hold and record that action once. An unknown result stays on hold. If the release fails, keep it visible for retry or review.',
  ],
  'Transactional outbox': [
    'A transactional outbox saves a pending message with the business update in one commit. A relay reads pending rows and publishes them. What if the relay crashes after sending but before recording delivery?',
    'Stop after delivery with the outbox enabled. The inbox has a message while the outbox still shows pending. Restart sends T7 again. Enforce a unique event ID at the inbox and verify two deliveries leave one notification.',
  ],
  'State reconciliation': [
    'Reconciliation compares records about one business action and resolves discrepancies using trustworthy evidence. A local copy and a provider receipt may disagree. Is the amount alone enough?',
    'Select the paid order 81 response. The approved case was order 18. Both amounts are $40, yet the intended recipient is unverified. Preserve the reservation, freeze new writes and escalate the mismatch with the two references.',
  ],
  Caching: [
    'A cache keeps a copy for quicker access or temporary use when a service fails. Its age determines whether the copy is acceptable. Which parts of a checkout may rely on older information?',
    'Open the breaker during a catalogue outage. A dated product description can help browsing. A cached price or stock count needs rechecking before a charge. Count stale views separately from fresh provider responses to expose the outage.',
  ],
  'Load balancing': [
    'A load balancer distributes requests across eligible servers. Round robin rotates through the available choices. A server can be reachable yet hold stale data. Can a successful health check guarantee a fresh order status?',
    'Alternate four reads between a leader and a lagging copy before replication finishes. Two leader reads show paid and two replica reads can show pending. Require a minimum version or route sensitive reads to a source with a freshness guarantee.',
  ],
  'Rate limiting': [
    'Rate limiting restricts how much work a caller may send in a period. HTTP 429 means too many requests. A Retry-After header may say when to try again. How should a short deadline affect that decision?',
    'Compare a required two-second wait with 300 ms remaining. The wait cannot fit. End the operation with a temporary error and defer any later permitted request. This differs from the workbench’s 503 example, where the service is unavailable and gives no retry time.',
  ],
  'High availability': [
    'High availability means designing a service to keep working through failures. Redundant servers help only if requests can reach a healthy alternative with enough capacity. Can two copies still share one point of failure?',
    'Cut the link to the leader while the local replica is behind. The local server is running but a version-checked read still fails. Measure successful fresh reads separately from reachable servers and rehearse failover without accepting stale payment claims.',
  ],
  Scalability: [
    'Scalability describes how a system handles growing demand as resources increase. More readers can help a read-heavy service. What if every purchase must still pass through one writer?',
    'Suppose a writer handles 80 purchases per second and 100 arrive per second. Another read replica leaves a deficit of 20 purchases per second, or 1,200 per minute. Measure write capacity and contention before adding readers.',
  ],
  'CAP theorem': [
    'During a network partition, a system cannot guarantee both linearizable results and a successful response to every request at a functioning node. Which promise fails if the isolated region returns its old status?',
    'Cut the link and read at second one. A local answer can say pending after paid was confirmed, violating freshness. Requiring version 2 makes the answer unavailable in this region. A later successful read cannot erase that earlier trade-off.',
  ],
  'SQL NULL vs empty strings': [
    "In PostgreSQL, NULL means missing information. Two single quotes, '', describe recorded text with no characters. Which comparison finds a ticket with no recorded code?",
    "Read the mixed sample. Row 2 matches code IS NULL and row 3 matches code = ''. An equality comparison with NULL yields unknown, so WHERE code = NULL would find neither. Count missing and empty fields separately before cleaning.",
  ],
  'COUNT(*) vs COUNT(column)': [
    'COUNT(*) counts rows. COUNT(code) counts rows with a value in the code column. A repeated value still counts each time. How many tickets and how many recorded codes are there in the mixed sample?',
    'Follow the counters after the second row. The row total increases while the recorded-code total stays at one. By the end there are five tickets and four recorded values. Subtract the two totals to find one missing code.',
  ],
  'COUNT(DISTINCT column)': [
    'COUNT(DISTINCT code) counts each different present code once. A repeated code adds no new value. Does empty text count as a distinct code in PostgreSQL?',
    "The mixed sample contains A, empty text and B as three distinct recorded values. The second A contributes nothing new. Apply NULLIF(code, '') before counting to treat empty text as missing. Two distinct nonempty codes remain.",
  ],
  'Data consistency': [
    'Data is consistent when it satisfies the rules that must hold for the business. A balance can be nonnegative while a transfer still breaks the total. Which evidence catches that problem?',
    'Interrupt the two separate writes after the debit. Both balances remain positive but $110 + $50 gives $160, short of $200. Group the changes in one transaction and retest. Then check the inbox separately because a correct total cannot prove notification delivery.',
  ],
}
