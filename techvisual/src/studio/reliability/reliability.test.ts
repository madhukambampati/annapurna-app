import { describe, expect, it } from 'vitest'
import { experiments } from './index'
import { classification, distribution, repeated, sampleGroup, wilson95 } from './statistics'
import { pass, streak, uncertainty } from './probability'
import { confusion, threshold } from './classification'
import { agent, estimate, tokens } from './agent'
import { dashboard, distributed } from './observability'
import { budgets, faults, incident } from './operations'
import { scope, search } from './fundamentals'

describe('Reliability experiments', () => {
  it.each(experiments)('$id replays deterministically, rejects the fault and validates the repair', e => {
    const original = e.run(e.initial)
    const repaired = e.run(e.fixed)
    expect(repaired.ok).toBe(true)
    expect(e.run(e.broken).ok).toBe(false)
    expect(e.run(e.initial)).toEqual(original)
    expect(e.run(e.fixed).frames[1]).toEqual(repaired.frames[1])
    for (const c of e.controls) {
      const limits = c.options ? c.options.map((_,i) => i) : [c.min!, c.max!]
      for (const edge of limits) {
        const run = e.run({...e.fixed, [c.key]: edge})
        expect(run.frames.length).toBeGreaterThan(1)
        expect(JSON.stringify(run)).not.toMatch(/NaN|Infinity|undefined|null/)
        for (const f of run.frames) for (const b of f.bars ?? []) {
          expect(b.value).toBeGreaterThanOrEqual(0)
          expect(b.value).toBeLessThanOrEqual(b.max)
        }
      }
    }
  })
  it('reconciles group counts with all 64 equally likely outcomes for three 75% attempts', () => {
    const p = repeated(.75,3)
    expect(p.all).toBe(27/64)
    expect(p.any).toBe(63/64)
    expect(pass.run(pass.initial).metrics).toMatchObject({ 'Pass@k':'98.44%', 'Pass^k':'42.19%' })
    expect(pass.run({...pass.fixed,success:96}).ok).toBe(false)
    expect(pass.run({...pass.fixed,rule:0}).ok).toBe(false)
  })
  it('conditions on prior failures and uses different rates for sequential steps', () => {
    expect(repeated(.75,3,1)).toEqual({all:.75,any:.75,afterFailure:0,afterSuccess:1})
    expect(repeated(.75,3,.5).afterFailure).toBe(.375)
    expect(repeated(1,3).afterFailure).toBeNull()
    expect(repeated(0,3).afterSuccess).toBeNull()
    expect(streak.run({...streak.fixed, success:80, write:90}).metrics['Lookup then write']).toBe('72.00%')
  })
  it('compares groups of distinct archived runs using combinations', () => {
    const {any,all} = sampleGroup(4,2,2)
    expect(all).toBeCloseTo(1/6)
    expect(any).toBeCloseTo(5/6)
    expect(sampleGroup(10,8,10)).toEqual({all:0,any:1})
    expect(() => sampleGroup(10,4,11)).toThrow(RangeError)
    expect(() => repeated(1.1,5)).toThrow(RangeError)
  })
  it('reports Wilson limits and never clears a flagged high-harm outcome', () => {
    const {low,high} = wilson95(3,4)
    expect(low).toBeCloseTo(.300642,5)
    expect(high).toBeCloseTo(.954413,5)
    expect(wilson95(300,400).low).toBeGreaterThan(.7)
    expect(wilson95(0,10).low).toBe(0)
    expect(wilson95(10,10).high).toBe(1)
    expect(() => wilson95(0,0)).toThrow(RangeError)
    expect(uncertainty.run({...uncertainty.fixed,severe:1}).ok).toBe(false)
  })
  it('distinguishes undefined precision from zero recall and detects a costly miss', () => {
    expect(classification(0,0,5,95)).toEqual({accuracy:.95,precision:null,recall:0,f1:0})
    expect(classification(4,2,2,2).f1).toBeCloseTo(2/3)
    expect(confusion.run(confusion.broken).metrics.Precision).toBe('Not assessed')
    expect(threshold.run(threshold.initial).metrics).toMatchObject({Penalty:17, Precision:'66.67%',Recall:'50.00%'})
    expect(threshold.run({...threshold.fixed,slots:6}).ok).toBe(false)
    expect(threshold.run({...threshold.fixed,cutoff:45}).ok).toBe(false)
  })
  it('keeps population variance distinct from percentile rank and protects against missing telemetry', () => {
    expect(distribution([])).toBeNull()
    expect(distribution([3,1])).toEqual({mean:2,variance:1,p50:1,p95:3,p99:3})
    expect(dashboard.run(dashboard.initial).metrics).toMatchObject({Mean:'164.0 ms', P95:'900 ms'})
    expect(dashboard.run(dashboard.broken).metrics).toMatchObject({Coverage:'90.00%',P95:'100 ms'})
    const empty = dashboard.run({...dashboard.fixed,loss:2})
    expect(empty.metrics.P95).toBe('Not assessed')
    expect(empty.ok).toBe(false)
    expect(dashboard.run({...dashboard.fixed,slow:1,ms:1500}).ok).toBe(false)
  })
  it('separates parallel duration, broken context and late completion', () => {
    expect(distributed.run(distributed.initial).metrics['User wait']).toBe('230 ms')
    const late = distributed.run(distributed.broken)
    expect(late.metrics).toMatchObject({'Trace count':2,'Parent status':504,'User wait':'430 ms'})
    expect(late.frames.at(-1)?.actor).toBe('Tax')
  })
  it('requires the right entity, all assertions and a verified message', () => {
    expect(agent.run({...agent.fixed,target:1}).metrics).toMatchObject({'P8 after':'Tuesday','P7 after':'Monday'})
    expect(agent.run({...agent.fixed,say:1}).ok).toBe(false)
    expect(agent.run({...agent.fixed,checks:2}).ok).toBe(false)
    expect(agent.run({...agent.fixed,worker:1}).ok).toBe(false)
  })
  it('bills generated tokens on every sequential attempt', () => {
    expect(estimate(1000,100,1,false)).toMatchObject({cost:.0028,duration:2180})
    expect(estimate(1000,100,2,true).total).toBeCloseTo(.0032)
    expect(tokens.run(tokens.initial).metrics['10,000 tasks']).toBe('$28.00')
  })
  it('compares customer commitments against a separate recovery budget', () => {
    expect(budgets.run(budgets.initial).metrics).toMatchObject({SLA:'Met',MTTR:'25 min',MTBF:'21575.0 min','Budget left':'-6.80 min'})
    expect(budgets.run({...budgets.fixed,failures:0}).metrics.MTBF).toBe('Not assessed')
    expect(budgets.run({...budgets.fixed,age:6}).ok).toBe(false)
  })
  it('rejects both stuck alarms, late detection and missed work', () => {
    expect(faults.run({...faults.fixed,detector:2}).ok).toBe(false)
    expect(faults.run({...faults.fixed,detector:1}).ok).toBe(false)
    expect(faults.run({...faults.fixed,limit:3}).ok).toBe(false)
    expect(faults.run({...faults.fixed,spare:0}).metrics['Missing jobs']).toBe(2)
  })
  it('reproduces one in five, rejects containment as full repair and rejects a missing trigger', () => {
    const defect=incident.run({...incident.broken,source:0})
    expect(defect.metrics).toMatchObject({'Original affected':'1 / 5','New attempts':6,'New charges':6,'New excess':'$100'})
    expect(incident.run({...incident.fixed,delay:400}).ok).toBe(false)
    expect(incident.run({...incident.fixed,action:1}).ok).toBe(false)
    expect(incident.run(incident.fixed).metrics).toMatchObject({'New attempts':6,'New charges':5})
  })
  it('captures scope snapshots without rewriting earlier output', () => {
    const normal=scope.run(scope.fixed)
    expect(normal.frames.find(f=>f.action==='Return 15')?.state).toMatchObject({'Outer total':10,'Local total':15,Output:'10'})
    expect(normal.metrics['Printed lines']).toBe('10 then 15')
    expect(scope.run(scope.broken).metrics['Printed lines']).toBe('10 then 10')
  })
  it('computes exact uniform successful search costs from the existing race engine', () => {
    expect(search.run(search.initial).table?.rows).toEqual([['linear',1,'4.00',7,0],['binary',1,'2.43',3,0]])
    for (const size of [0,1,2]) {
      expect(search.run({...search.broken,size}).metrics['Binary misses on present files']).toBeGreaterThan(0)
    }
  })
})
