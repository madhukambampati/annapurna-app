import { it, expect, describe } from 'vitest';
import { search } from '../platform/search/search';
import { SEARCH_CATALOG } from '../data/searchCatalog';
import { emptyProgress, exportProgress, importProgress, parseProgress } from '../platform/progress/model';
import { catalog, coverage, decisions, audit, conceptNotes, experiments, lessonBridges, progressIds } from './inventory';
import { modules, requires } from './catalog';
import { tracks } from './paths';
import { studioDocs } from './discovery';
import { applied } from './titles';
import { projects, starter } from './projects';
import { incidents } from './cases';
import { firstRun } from './firstRun';
import { requested } from './types';
import ids from './ids.json' with {type:'json'};
import bridges from './bridges.json' with {type:'json'};

describe('studio manifest',()=>{
  it('resolves each audited skill to a teaching prompt, source and hands-on route',()=>{
    expect(catalog()).toEqual(modules);
    expect(lessonBridges()).toEqual(bridges);
    expect(progressIds).toEqual(ids);
    expect(coverage()).toHaveLength(337);
    expect(new Set(audit.map(a=>a.domain+'/'+a.concept)).size).toBe(audit.length);
    for(const row of audit){
      expect(row.depth).toBeGreaterThanOrEqual(1);
      expect(row.depth).toBeLessThanOrEqual(7);
      const notes=conceptNotes(row)!;
      expect(notes?.length,row.concept).toBe(2);
      for(const line of notes)expect(line.length,row.concept).toBeGreaterThan(30);
      expect(modules.find(m=>m.id===row.module)?.study[row.concept],row.concept).toBeTruthy();
    }
  });
  it('gives every previously introductory topic a decision, consequences and a transfer exercise',()=>{
    const cases=coverage().filter(row=>row.afterDepth<5);
    expect(cases.length).toBe(124);
    expect(Object.keys(decisions).sort()).toEqual(cases.map(c=>c.concept).sort());
    for(const row of cases){
      const d=decisions[row.concept]!;
      expect(d.situation.length,row.concept).toBeGreaterThan(45);
      expect(d.transfer.length,row.concept).toBeGreaterThan(45);
      expect(d.options).toHaveLength(3);
      expect(new Set(d.options.map(o=>o[0])).size).toBe(3);
      expect(new Set(d.options.map(o=>o[1])).size).toBe(3);
      expect(d.options[d.best]).toBeDefined();
      for(const [action,outcome] of d.options){
        expect(action.trim()).toBeTruthy();
        expect(outcome.trim().length,row.concept).toBeGreaterThan(20);
      }
    }
  });
  it('provides boundary checks in each local starter and preserves the three graded predictions',()=>{
    expect(Object.values(projects).flatMap(p=>p.edgeCases)).toHaveLength(24);
    for(const project of Object.values(projects)){
      const code=starter(project);
      expect(project.tests).toHaveLength(3);
      expect(project.edgeCases.length).toBeGreaterThan(0);
      const cases=JSON.parse(code.split('const tests = ')[1]!.split('\nfor (const')[0]!);
      expect(cases).toEqual([...project.tests,...project.edgeCases].map(([input,result])=>
        result==='RangeError'?{input,throws:result}:{input,expected:result}));
    }
  });
  it('indexes modules, projects and investigations without loading them from the home route',()=>{
    expect(studioDocs).toHaveLength(83);
    for(const doc of studioDocs){
      const matches=search(SEARCH_CATALOG,doc.title);
      expect(matches.map(hit=>hit.doc.url),doc.title).toContain(doc.url);
    }
  });
  it('covers each numbered simulation once and includes every module in a route to practice',()=>{
    expect(experiments.filter(e=>e.sim).sort((a,b)=>a.sim-b.sim).map(e=>e.id)).toEqual(requested);
    for(const e of experiments){
      expect(tracks.some(t=>t.modules.includes(e.id)),e.id).toBe(true);
      for(const key of requires[e.id]??[])expect(modules.some(m=>m.id===key)).toBe(true);
    }
  });
  it.each(experiments)('preserves the initial state and offers a reproducible repair for $id',m=>{
    for(const [inputs,expected] of [[m.broken,false],[m.fixed,true]] as const){
      const before={...inputs};
      const run=m.run(inputs);
      expect(run.ok).toBe(expected);
      expect(inputs).toEqual(before);
      expect(m.run({...before})).toEqual(run);
      expect(run.frames.length).toBeGreaterThan(0);
      expect(Object.keys(inputs).sort()).toEqual(m.controls.map(c=>c.key).sort());
    }
    const [question,reflection]=firstRun[m.id]!;
    expect(question).toMatch(/\?$/);
    expect(reflection.length).toBeGreaterThan(45);
    const initial=m.run(m.initial);
    expect(initial.frames.length).toBeGreaterThan(1);
    for(const control of m.controls){
      for(const v of control.options?.map((_,i)=>i)??[control.min??0,control.max??100]){
        const run=m.run({...m.initial,[control.key]:v});
        expect(run.frames.length).toBeGreaterThan(0);
        expect(JSON.stringify(run)).not.toMatch(/\bNaN\b|\bundefined%/);
      }
    }
    expect(m.run(m.initial)).toEqual(initial);
    expect(m.questions.length).toBeGreaterThanOrEqual(2);
    for(const q of m.questions){
      expect(q.options[q.answer]).toBeTruthy();
      expect(new Set(q.feedback).size).toBe(3);
    }
    expect(m.sources.length).toBeGreaterThan(0);
    for(const [,url] of m.sources)expect(new URL(url).protocol).toBe('https:');
  });
  it.each(applied)('verifies support for $path',a=>{
    if(a.kind==='case'){
      const item=incidents[a.id]!;
      expect(item.suspects[item.cause]).toBeDefined();
      expect(item.responses[item.safe]).toBeDefined();
      expect(modules.some(m=>m.id===item.module)).toBe(true);
    }else{
      const p=projects[a.id]!;
      expect(p.tests.length).toBeGreaterThanOrEqual(3);
      for(const id of p.modules)expect(modules.some(m=>m.id===id)).toBe(true);
      for(const [,want] of p.tests)expect(starter(p)).toContain(want);
    }
  });
  it('reads pre-studio exports unchanged, round-trips earned work and rejects unknown keys',()=>{
    const now=new Date();
    const legacy={...emptyProgress(),careerPath:'aws'};
    for(const progress of [legacy,{...legacy,studio:progressIds}]){
      expect(importProgress(exportProgress(progress,now),now)).toMatchObject({ok:true,progress});
    }
    expect(parseProgress({...legacy,studio:['lab:fake','lab:pass-at-k','lab:pass-at-k',42]}).studio).toEqual(['lab:pass-at-k']);
  });
});
