import type { Frame, Values } from '../types'

/** Controls are finite, integer and local. A missing, non-finite or out-of-range input
 * must never produce a negative delay, an unbounded trace or an invalid chart. */
export function read(v: Values, key: string, max: number, min = 0) {
  const value = v[key]
  return value === undefined || !Number.isFinite(value)
    ? min : Math.max(min, Math.min(max, Math.round(value)))
}

export function bar(label: string, value: number, max: number) {
  return { label, value, max }
}

export function trace() {
  const frames: Frame[] = []
  const step = (actor: string, action: string, why: string, fields: Omit<Frame, 'actor' | 'action' | 'why'>) =>
    frames.push({ actor, action, why, ...fields })
  return { frames, step }
}

export const stripe: [string, string] = ['Stripe API · Idempotent requests', 'https://docs.stripe.com/api/idempotent_requests']
export const awsRetries: [string, string] = ['AWS Builders’ Library · Making retries safe with idempotent APIs', 'https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/']
export const timeout: [string, string] = ['AWS Builders’ Library · Timeouts, retries and backoff with jitter', 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/']
export const postgres: [string, string] = ['PostgreSQL · Transaction isolation', 'https://www.postgresql.org/docs/current/transaction-iso.html']
export const outbox: [string, string] = ['AWS Prescriptive Guidance · Transactional outbox', 'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html']
