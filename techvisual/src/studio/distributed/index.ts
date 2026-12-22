import type { Experiment } from '../types'
import { counts } from './counts'
import { race, transactions } from './database'
import { payment, idempotency, refund } from './payments'
import { consistency, kafka } from './replication'
import { breaker, retries } from './resilience'

export const experiments: Experiment[] = [
  counts, payment, idempotency, retries, breaker, race, transactions, consistency, refund, kafka,
]
