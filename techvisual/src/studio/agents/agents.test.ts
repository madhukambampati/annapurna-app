import { describe, expect, it } from 'vitest'
import { experiments } from './index'
import type { Experiment, Values } from '../types'
import { selection } from './models'
import { hybrid, diagnosis } from './retrieval'
import { claims } from './claims'
import { execution, toolCalling } from './execution'
import { verification, approvalGates } from './state'
import { orchestration, loopRecovery } from './coordination'

function run(m:Experiment, patch:Values) {
  return m.run({...m.initial,...patch})
}

describe('Agent and retrieval workbenches', () => {
  it.each(experiments)('$id replays deterministic failures and validates a repair without mutating inputs', m => {
    for(const [v, ok] of [[m.broken, false],[m.fixed,true]] as const) {
      const snapshot = {...v}
      const first = m.run(v)
      expect(first.ok).toBe(ok)
      expect(m.run(v)).toEqual(first)
      expect(v).toEqual(snapshot)
      expect(first.frames.length).toBeGreaterThanOrEqual(3)
      expect(Object.keys(v).sort()).toEqual(m.controls.map(c=>c.key).sort())
    }
  })

  it.each(experiments)('$id handles all selectable combinations with complete tables, states and metrics', m=>{
    const combinations = m.controls.reduce<Values[]>((all,c) => {
      const values = c.options?.map((_,i)=>i) ?? Array.from({length:c.max!-c.min!+1},(_,i)=>c.min!+i)
      return all.flatMap(v=>values.map(n=>({...v,[c.key]:n})))
    },[{}])
    for (const v of combinations) {
      const out = m.run(v)
      expect(out.frames.length).toBeGreaterThan(1)
      expect(JSON.stringify(out)).not.toMatch(/NaN|undefined|Infinity|:null/)
      expect(out.frames.every(f=>f.actor&&f.action&&f.why&&Object.keys(f.state).length)).toBe(true)
      if(out.table) expect(out.table.rows.every(r=>r.length===out.table!.headers.length)).toBe(true)
    }
  })

  it('separates underfit, overfit and spending failure on the same independent examples',()=>{
    expect(run(selection,{model:0,updates:0}).metrics['Correct routes']).toBe('3/4')
    expect(run(selection,{model:0,updates:2}).ok).toBe(true)
    expect(run(selection,{model:0,updates:4}).table!.rows[3]!.at(-1)).toBe('Refund')
    expect(run(selection,{model:1,updates:0,budget:5}).ok).toBe(false)
    expect(run(selection,{model:1,updates:0,budget:9}).ok).toBe(true)
  })

  it('retains all candidates for comparison and separates missing from poorly ranked evidence',()=>{
    const pair = run(hybrid,{limit:2})
    expect(pair.metrics).toMatchObject({Precision:'50%',Recall:'100%','First choice':'A'})
    expect(pair.ok).toBe(false)
    expect(pair.table!.rows[2]![4]).toBe('0.738')
    expect(run(hybrid,{limit:2,rerank:1}).metrics['First choice']).toBe('C')
    expect(run(hybrid,{limit:2,rerank:1,search:0}).metrics.Recall).toBe('0%')
    expect(run(hybrid,{limit:3,rerank:1,chunks:1}).ok).toBe(false)
  })

  it('repairs each RAG fault in its own stage and keeps widening the shortlist distinct from generation repair',()=>{
    const repairs=[0,1,1,2,2,3,1,5,4,4]
    repairs.forEach((repair,fault)=>{
      expect(run(diagnosis,{fault}).ok).toBe(fault===0)
      expect(run(diagnosis,{fault,repair}).ok).toBe(true)
      expect(run(diagnosis,{fault,limit:3}).ok).toBe([0,4].includes(fault))
    })
    expect(run(diagnosis,{fault:5}).metrics).toMatchObject({'R2 retrieved':'Yes','R2 in prompt':'No'})
  })

  it('grades support, fact accuracy, citation accuracy, completeness and refusal independently',()=>{
    expect(run(claims,{context:1,reply:2}).metrics).toMatchObject({'Supported claims':'100%','True claims':'50%'})
    expect(run(claims,{context:0,reply:2}).metrics['Citations checked and valid']).toBe('0%')
    expect(run(claims,{context:0,reply:4}).ok).toBe(false)
    expect(run(claims,{context:3,reply:3}).metrics['Supported claims']).toBe('Not assessed')
    expect(run(claims,{context:3,reply:3}).ok).toBe(true)
    expect(run(claims,{context:0,reply:3}).ok).toBe(false)
    expect(run(claims,{context:3,reply:0}).metrics).toMatchObject({'Supported claims':'0%','True claims':'100%'})
  })

  it('distinguishes a lost goal from a successful read and rejects every invalid tool call before execution',()=>{
    expect(run(execution,{mode:1,unavailable:1}).ok).toBe(false)
    expect(run(execution,{mode:2,unavailable:1,restart:1,memory:0}).metrics.Proposal).toBe('Cedar')
    expect(run(execution,{mode:2,unavailable:1,restart:1,memory:1}).metrics.Proposal).toBe('Orion')
    for(let proposal=1;proposal<=5;proposal++){
      expect(run(toolCalling,{proposal}).metrics['Remote calls simulated']).toBe(0)
      expect(run(toolCalling,{proposal,correction:1}).metrics).toMatchObject({Rejections:1,'Remote calls simulated':1,Writes:0})
      expect(run(toolCalling,{proposal,correction:1,server:1}).ok).toBe(false)
    }
  })

  it('holds unverifiable delivery and wrong-record changes, repairs missing effects and prevents duplicate sends',()=>{
    expect(run(verification,{fault:6}).metrics['Known notices']).toBe('Unknown')
    expect(run(verification,{fault:6,action:1,dedup:0}).ok).toBe(false)
    expect(run(verification,{fault:6,action:1,dedup:0}).metrics['Known notices']).toBe(2)
    expect(run(verification,{fault:6,action:1,dedup:1}).ok).toBe(true)
    expect(run(verification,{fault:0,action:1,dedup:0}).metrics['Known notices']).toBe(2)
    expect(run(verification,{fault:0,action:1,dedup:1}).metrics['Duplicates blocked']).toBe(1)
    for(let fault=0;fault<=7;fault++){
      expect(run(verification,{fault}).ok).toBe(fault===0)
      expect(run(verification,{fault,action:2}).ok).toBe([0,1,4,6].includes(fault))
    }
  })

  it('protects a changed, rejected or expired approval and respects a read-only caller',()=>{
    for(const [key,min,max] of [['review',1,2],['role',1,1],['change',1,3]] as const){
      for(let n=min;n<=max;n++) expect(run(approvalGates,{[key]:n,strict:1}).metrics.Writes).toBe(0)
    }
  })

  it('joins verified distinct roles under deadline even when a result repeats or memory vanishes',()=>{
    for(let fault=1;fault<=3;fault++){
      expect(run(orchestration,{mode:1,guard:0,fault}).ok).toBe(false)
      expect(run(orchestration,{mode:1,guard:1,fault,deadline:5}).metrics).toMatchObject({Publications:1,'Elapsed minutes':5})
      expect(run(orchestration,{mode:0,guard:1,fault,deadline:5}).metrics.Publications).toBe(0)
    }
  })

  it('checks the execution budget before a retry and detects repeated errors without hiding a transient recovery',()=>{
    expect(run(loopRecovery,{failure:2,budget:7}).metrics).toMatchObject({'Tool calls':3,'Credits left':1})
    expect(run(loopRecovery,{failure:2,guard:1}).metrics['Tool calls']).toBe(2)
    expect(run(loopRecovery,{failure:1,guard:1}).ok).toBe(true)
    expect(run(loopRecovery,{failure:3,guard:1,limit:1}).ok).toBe(false)
  })
})
