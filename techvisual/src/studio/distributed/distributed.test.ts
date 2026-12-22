import { describe, expect, it } from 'vitest'
import { experiments } from './index'
import { payment, idempotency, refund } from './payments'
import { breaker, retries } from './resilience'
import { race, transactions } from './database'
import { consistency, kafka } from './replication'
import { counts } from './counts'
import coverage from './coverage.json'

describe('distributed systems experiments', () => {
  it('maps all 39 domain G concepts and the four additional data benchmarks', () => {
    expect(new Set(coverage.filter(row => row.domain === 'G').map(row => row.concept)).size).toBe(39)
    expect(coverage.filter(row => row.domain === '11')).toHaveLength(4)
    expect(new Set(coverage.map(row => row.module))).toEqual(new Set(experiments.map(e => e.id)))
  })
  it.each(experiments)('$id has distinct reproducible failure and repair traces', model => {
    const initial = model.run(Object.freeze(model.initial))
    const broken = model.run(Object.freeze(model.broken))
    const fixed = model.run(Object.freeze(model.fixed))
    expect(initial.ok).toBe(true)
    expect(broken.ok).toBe(false)
    expect(fixed.ok).toBe(true)
    expect(broken.result).not.toBe(fixed.result)
    expect(model.run(model.broken).frames).toEqual(broken.frames)
    expect(model.run(model.initial)).toEqual(initial)
    for (const control of model.controls) {
      const values = control.options?.map((_, i) => i) ?? [control.min!, control.max!]
      const outputs = values.map(value => model.run({ ...model.initial, [control.key]: value }))
      expect(new Set(outputs.map(run => JSON.stringify(run))).size, control.label).toBeGreaterThan(1)
      for (const output of outputs) {
        expect(JSON.stringify(output)).not.toMatch(/undefined|NaN|Infinity/)
        expect(output.frames.length).toBeGreaterThan(1)
        for (const frame of output.frames) {
          for (const meter of frame.bars ?? []) {
            expect(meter.value).toBeGreaterThanOrEqual(0)
            expect(meter.value).toBeLessThanOrEqual(meter.max)
          }
        }
      }
    }
  })
})

describe('payment safety', () => {
  it('traces seven actors and proves one duplicate in five without changing the original debit frame', () => {
    const { frames, metrics, table } = payment.run(payment.broken)
    expect(new Set(frames.map(f => f.actor))).toEqual(new Set(['Customer', 'Frontend', 'API gateway', 'Payment service', 'Payment ledger', 'Database', 'Notification service']))
    expect(frames.find(f => f.actor === 'Database')?.state.Database).toBe('L1 · $100')
    expect(metrics).toMatchObject({ 'API requests': 2, 'Logical operations': 1, 'Ledger entries': 2, 'Customer charges': '$200', Retries: 1, 'Duplicates prevented': 0 })
    expect(table?.rows.map(row => row[2])).toEqual([1, 1, 1, 1, 2])
    expect(payment.run(payment.fixed).metrics).toMatchObject({ 'API requests': 2, 'Customer charges': '$100', 'Duplicates prevented': 1 })
  })
  it('distinguishes a timing error in the test from a second ledger write', () => {
    const early = payment.run({ ...payment.initial, fault: 2 })
    expect(early.metrics['Customer charges']).toBe('$100')
    expect(early.ok).toBe(false)
    expect(payment.run({ ...payment.initial, fault: 3 }).ok).toBe(true)
  })
  it('enforces retention boundaries, payload conflicts and merchant scope', () => {
    for (const age of [0, 23, 24, 48]) for (const scope of [0, 1, 2]) for (const payload of [0, 1]) {
      const r = idempotency.run({ age, scope, payload })
      const known = age < 24 && scope === 0
      expect(r.metrics.Debits).toBe(known ? 1 : 2)
      expect(r.ok).toBe(known && !payload)
    }
  })
  it('never authorises a write from a stale local copy or an ambiguous timeout', () => {
    const cases = ['Reconciled', 'Compensated', 'Escalated', 'Escalated']
    cases.forEach((status, outcome) => {
      const run = refund.run({ outcome, action: 2 })
      expect(run.metrics['Write requests']).toBe(1)
      expect(run.frames.at(-1)?.state['Case R9']).toBe(status)
      expect(run.frames.at(-1)?.state['Local reserve']).toBe(status === 'Escalated' ? '$40' : '$0')
      for (const action of [0, 1]) expect(refund.run({ outcome, action }).ok).toBe(false)
    })
    expect(refund.run(refund.broken).metrics['Confirmed refund total']).toBe('$80')
  })
})

describe('bounded calls and protected reads', () => {
  it('applies exponential pauses and cuts off the final delay at the deadline', () => {
    expect(retries.run(retries.fixed).table?.rows).toEqual([[1, 0, 50, '503 busy'], [2, 150, 50, '503 busy'], [3, 400, 120, '200 OK']])
    const stalled = retries.run({ ...retries.fixed, attempts: 5, recover: 1200 })
    expect(stalled.metrics['Time used']).toBe('1000 ms')
    expect(stalled.metrics.Requests).toBe(4)
    expect(retries.run({ ...retries.initial, timeout: 100 }).ok).toBe(false)
    expect(retries.run({ ...retries.fixed, wait: 2 }).table?.rows.map(r => r[1])).toEqual([0, 130, 300])
  })
  it('allows a single half-open probe and reopens after a failed probe', () => {
    const run = breaker.run(breaker.fixed)
    expect(run.metrics).toMatchObject({ 'API calls': 8, 'Blocked locally': 2, 'Provider failures': 2, 'Stale views': 4 })
    expect(run.table?.rows[4]).toEqual([4, 'Half-open probe', 'Closed', 'Fresh'])
    const down = breaker.run({ ...breaker.fixed, outage: 5 })
    expect(down.table?.rows[4]?.[2]).toBe('Open')
    expect(down.table?.rows[7]?.[2]).toBe('Closed')
  })
  it('keeps a stale read in the audit after convergence and refuses an isolated version check', () => {
    expect(consistency.run(consistency.broken).metrics['First read']).toBe('Pending · v1')
    for (const at of [0, 4, 5, 6, 8]) {
      const run = consistency.run({ ...consistency.fixed, split: 1, at })
      expect(run.metrics['First read']).toBe(at < 6 ? 'Unavailable' : 'Paid · v2')
    }
    expect(consistency.run({ ...consistency.broken, at: 4 }).ok).toBe(true)
  })
})

describe('record-level effects', () => {
  it('detects a lost decrement with or without overselling', () => {
    for (const stock of [1, 2, 3]) for (const overlap of [0, 1]) for (const strategy of [0, 1, 2]) {
      const run = race.run({ stock, overlap, strategy })
      const lost = overlap === 1 && strategy === 0
      expect(run.ok).toBe(!lost)
      expect(run.metrics.Stock).toBe(lost ? stock - 1 : Math.max(0, stock - 2))
      expect(run.metrics.Reservations).toBe(lost ? 2 : Math.min(stock, 2))
    }
  })
  it('separates balance rollback, outbox recovery and replay deduplication', () => {
    expect(transactions.run(transactions.broken).metrics['Saved total']).toBe('$160')
    expect(transactions.run(transactions.fixed).metrics).toMatchObject({ 'Saved total': '$200', Notifications: 0 })
    expect(transactions.run({ mode: 1, crash: 2, dedupe: 1 }).metrics.Notifications).toBe(0)
    expect(transactions.run({ mode: 2, crash: 2, dedupe: 1 }).metrics.Notifications).toBe(1)
    expect(transactions.run({ mode: 2, crash: 3, dedupe: 0 }).metrics.Notifications).toBe(2)
    expect(transactions.run({ mode: 2, crash: 3, dedupe: 1 }).metrics).toMatchObject({ Deliveries: 2, Notifications: 1 })
  })
  it('loses an early-committed credit or redelivers a late one, and handles independent republishing', () => {
    expect(kafka.run({ policy: 0, crash: 1, republish: 0 }).metrics['Saved credits']).toBe(0)
    expect(kafka.run(kafka.broken).metrics['Saved credits']).toBe(2)
    for (const crash of [0, 1, 2]) for (const republish of [0, 1]) {
      const run = kafka.run({ policy: 2, crash, republish })
      expect(run.ok).toBe(true)
      expect(run.metrics).toMatchObject({ 'Saved credits': 1, 'Next offset': 42 + republish, Deliveries: 1 + Number(crash > 0) + republish })
    }
  })
  it('distinguishes count rules even when the displayed result happens to match', () => {
    const expected = [[5, 4, 3, 2], [3, 3, 3, 3], [3, 0, 0, 0], [0, 0, 0, 0]]
    expected.forEach((values, data) => values.forEach((returned, formula) => {
      for (let goal = 0; goal < 4; goal++) {
        const run = counts.run({ goal, formula, data })
        expect(run.frames.at(-1)?.state.Returned).toBe(returned)
        expect(run.ok).toBe(goal === formula)
      }
    }))
    expect(counts.run(counts.fixed).table?.rows[2]?.slice(2)).toEqual([3, 2, 2, 1])
  })
})
