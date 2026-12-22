import { describe, expect, it } from 'vitest'
import type { Values } from '../types'
import { experiments } from './index'
import { onboarding, funnel } from './experience'
import { local } from './privacy'
import { design, doubles } from './quality'
import { access, scan } from './security'

describe.each(experiments)('$id model', model => {
  it('runs all controls within bounds and distinguishes the broken and repaired states', () => {
    const all = model.controls.reduce<Values[]>((rows, control) => {
      const max = control.options ? control.options.length - 1 : control.max!
      const values: number[] = []
      for (let value = control.min ?? 0; value <= max; value += control.step ?? 1) values.push(value)
      return rows.flatMap(row => values.map(value => ({ ...row, [control.key]: value })))
    }, [{}])
    const fixed = model.run(model.fixed)
    expect(fixed.ok).toBe(true)
    expect(model.run(model.broken).ok).toBe(false)
    expect(model.run(model.initial)).toEqual(model.run({ ...model.initial }))
    for (const control of model.controls) {
      expect(() => model.run({ ...model.initial, [control.key]: NaN })).toThrow(RangeError)
      expect(() => model.run({ ...model.initial, [control.key]: -1 })).toThrow(RangeError)
    }
    for (const inputs of all) {
      const out = model.run(inputs)
      expect(out.frames.length).toBeGreaterThanOrEqual(3)
      expect(out.frames.flatMap(f => f.bars ?? []).every(b => b.max > 0 && b.value >= 0 && b.value <= b.max)).toBe(true)
      expect(out.table?.rows.every(row => row.length === out.table?.headers.length)).toBe(true)
      expect(JSON.stringify(out)).not.toMatch(/NaN|Infinity|undefined/)
    }
    expect(model.run(model.fixed)).toEqual(fixed)
  })
})

it('separates undiscovered faults, confirmed issues and the test-only parser warning', () => {
  expect(scan.run(scan.broken).metrics).toMatchObject({ Confirmed: 0, 'Hidden faults': 3, Unchecked: 3 })
  expect(scan.run({ ...scan.broken, scope: 3 }).metrics).toMatchObject({ Confirmed: 3, 'Hidden faults': 0 })
  expect(scan.run({ ...scan.fixed, scope: 2 }).ok).toBe(false)
  expect(scan.run(scan.fixed).frames[1]!.state).toMatchObject({ 'Raw matches': 1, 'Test-only matches': 1 })
})

it('blocks missing and mismatched approvals independently and keeps the allowed change', () => {
  const wrong = [0,1,2].map(review => access.run({ ...access.fixed, review }).metrics['Wrong writes'])
  expect(wrong).toEqual([2, 1, 0])
  expect(access.run({ ...access.fixed, amount: 500 }).table?.rows.map(row => row[2])).toEqual([500,80,80,80,80,80,80])
  expect(access.run({ ...access.fixed, access: 1 }).ok).toBe(false)
})

it('isolates keyboard, error recovery and disclosure barriers from wording', () => {
  expect(onboarding.run(onboarding.broken).metrics.Blocked).toBe(5)
  expect(onboarding.run({ ...onboarding.fixed, layout: 0 }).metrics.Blocked).toBe(2)
  expect(onboarding.run({ ...onboarding.fixed, error: 0 }).metrics.Blocked).toBe(1)
  expect(onboarding.run({ ...onboarding.fixed, privacy: 0 }).metrics.Blocked).toBe(1)
})

it('holds on incorrect assignment totals, inadequate samples or lower returns', () => {
  expect(funnel.run(funnel.broken).metrics).toMatchObject({ 'B reported activation': '42.5%', 'Gain interval': 'Withheld' })
  expect(funnel.run({ ...funnel.fixed, measure: 1 }).metrics['B reported activation']).toBe('42%')
  expect(funnel.run({ ...funnel.fixed, sample: 0 }).ok).toBe(false)
  expect(funnel.run({ ...funnel.fixed, returns: 14 }).ok).toBe(false)
  expect(funnel.run({ ...funnel.fixed, returns: 15 }).ok).toBe(true)
  expect(funnel.run(funnel.fixed).metrics['Gain interval']).toBe('2.17 to 5.83 pp')
})

it('models rejected input, diagnostic leaks, persistence and bounded chunks without actual I/O', () => {
  expect(local.run({ ...local.broken, size: 1 }).frames[3]!.state).toMatchObject({ 'Checks passed': 'Not assessed' })
  expect(local.run({ ...local.fixed, data: 1 }).metrics['Names sent separately']).toBe(3)
  expect(local.run({ ...local.fixed, data: 2 }).metrics['Saved locally']).toBe('6 MiB')
  expect(local.run(local.fixed).frames[1]!.state).toMatchObject({ Reads: 6, 'Peak input': '1 MiB' })
  expect(local.run({ ...local.fixed, worker: 0 }).ok).toBe(false)
})

it('tests code with 109 checks, catching three mutants through different input families', () => {
  const scores = [0,1,2,3].map(suite => design.run({ ...design.fixed, suite }).metrics['Mutation score'])
  expect(scores).toEqual(['0%', '66.67%', '66.67%', '100%'])
  expect(design.run(design.fixed).metrics['Checks per candidate']).toBe(109)
  expect(design.run({ ...design.fixed, code: 3 }).frames[2]!.state['Property violations']).toBe(51)
  expect(design.run({ ...design.fixed, code: 2 }).frames[3]!.state).toEqual({ Original: 30, Swapped: 20, Combined: 40 })
})

it('distinguishes a simulated status, mock and duplicate or missing database write', () => {
  const rows = [0,1,2,3].map(layer => doubles.run({ ...doubles.broken, layer }).metrics['Stored rows'])
  expect(rows).toEqual(['Untested','Untested',2,2])
  expect(doubles.run({ ...doubles.fixed, fixture: 0 }).ok).toBe(false)
  expect(doubles.run({ ...doubles.fixed, service: 0 }).metrics.Reopened).toBe('Pending')
  expect(doubles.run(doubles.fixed).metrics).toMatchObject({ Requests: 2, 'Stored rows': 1, Reopened: 'Paid' })
})
