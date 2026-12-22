// Build and test only. UI routes load individual packs.
import type { Coverage, Decision, Experiment } from './types';
import type { Module } from './catalog';
import { groups } from './catalog';
import { CAREER_PATHS } from '../data/careers';
import { guidedRoadmap } from '../data/guidedRoadmaps';
import { findLesson, lessonPath } from '../lessons/registry';
import { findLabEntry } from '../data/labIndex';
import { findAssessment } from '../data/assessments';
import { applied } from './titles';
import { tracks } from './paths';

const packs = import.meta.glob<{experiments:Experiment[]}>('./{product,reliability,agents,evals,distributed}/index.ts',{eager:true});
const notes = import.meta.glob<Record<string,[string,string]>>('./*/notes.ts',{eager:true,import:'notes'});
const practiceByPack = import.meta.glob<Record<string,Decision>>('./*/decisions.json',{eager:true,import:'default'});
export const decisions:Record<string,Decision> = Object.assign({},...Object.values(practiceByPack));
const files = import.meta.glob<Coverage[]>('./*/coverage.json',{eager:true,import:'default'});
export const audit=Object.values(files).flat();
export function conceptNotes(row:Coverage) {
  const path=Object.keys(files).find(key=>files[key]?.includes(row));
  return path ? notes[path.replace('coverage.json','notes.ts')]?.[row.concept] : undefined;
}
export function lessonBridges(){
  return catalog().filter(m=>m.lessons.length).map(({id,title,minutes,lessons})=>({id,title,minutes,lessons}));
}
export const experiments=Object.values(packs).flatMap(p=>p.experiments);
export const progressIds = [...experiments.flatMap(e=>['lab:'+e.id,'check:'+e.id]),...applied.map(a=>a.kind+':'+a.id)].sort();
export function catalog():Module[]{
  return (Object.keys(groups) as (keyof typeof groups)[]).flatMap(group=>
    packs['./'+group+'/index.ts']!.experiments.map(({id,title,minutes,definition,level,sim,concepts})=>({
      group,id,title,minutes,summary:definition,level,sim,concepts,
      study:Object.fromEntries(Object.entries(files).flatMap(([path,rows])=>rows.filter(row=>row.module===id)
        .map(row=>[row.concept,path.split('/')[1]!] as const))),
      lessons:[...new Set(audit.filter(row=>row.module===id&&row.lesson).map(row=>row.lesson!))].sort(),
    })));
}

// Only award a new practical depth for direct manipulation of the named
// quantity or invariant. Other rows retain a conservative evidence floor.
const demonstrated = new Set([
  'Pass@k','Pass^k','Consecutive success probability','Correlated failures','Sample size','Confidence intervals',
  'Confusion matrix','Precision','Recall','F1 score','Task success rate','Tool selection accuracy',
  'Argument correctness','Side-effect verification','Agent execution traces','Agent behavior evaluation',
  'Execution budgets','Step limits','Loop detection','Inter-rater agreement','Judge bias','Pairwise evaluation',
  'Expected vs executed checks','Critical regression evaluations','Evaluation coverage','Evaluation versioning',
  'Silent failures','Fault injection','Distributed tracing','Error budgets','Model drift','Canary deployments',
  'Hybrid search','Context precision','Context recall','Knowledge freshness','Retrieval failures','Generation failures',
  'Idempotency keys','Race conditions','State reconciliation','Circuit breakers','Database transactions',
  'Eventual consistency','Duplicate messages','Activation','Conversion funnels','Browser-local processing',
  'Mutation testing','SQL NULL vs empty strings','COUNT(*) vs COUNT(column)','COUNT(DISTINCT column)',
  'Stored value vs printed output','Linear search vs binary search','Scope',
]);
export function coverage(){
  const paths=CAREER_PATHS.map(({id})=>{
    const map=guidedRoadmap(id);
    return {id,keys:new Set<string>([...(map?.preparation??[]),...map?.steps.flatMap(s=>s.resources)??[]])};
  });
  return audit.map(row=>{
    const {domain,concept,depth,lesson,lab,assessment,module,evidence,gap,practice,improvement}=row;
    const l=lesson?findLesson(lesson):null;
    const b=lab?findLabEntry(lab):null;
    const a=assessment?findAssessment(assessment):null;
    const model=experiments.find(e=>e.id===module);
    if((lesson&&!l)||(lab&&!b)||(assessment&&!a)||!model)throw Error('Invalid references in '+[domain,concept,lesson,lab,assessment,module].join(' / '));
    const choice=decisions[concept];
    const pathsBefore=paths.filter(p=>p.keys.has('lesson:'+lesson)||p.keys.has('lab:'+lab)||a?.pathId===p.id);
    return {domain,concept,existingCareerPath:pathsBefore.map(p=>'/career-paths/'+p.id),
      existingLessonUrl:l?lessonPath(l):null,existingLabUrl:b?.url??null,existingAssessment:a?'/assessments/'+a.id:null,
      currentLearningDepth:depth,evidence,missingKnowledge:gap,missingPracticalExperience:practice,requiredImprovement:improvement,
      implementationStatus:choice?'Drill, branching decision and linked experiment':'Concept drill and linked experiment',
      afterDepth:Math.max(depth,demonstrated.has(concept)?6:choice?4:3),
      decisionEvidence:choice?.situation,transferEvidence:choice?.transfer,
      afterEvidence:conceptNotes(row)?.[1],sources:model.sources.map(s=>s[1]),url:'/engineering/'+module,practiceEvidence:model.task,
      specializations:tracks.filter(t=>t.modules.includes(module)).map(t=>'/specializations/'+t.id),
      validationStatus:'Validated mapping, worked drill and deterministic failure/repair contract. Browser coverage in TEST_RESULTS.md. No independent review.'};
  }).sort((a,b)=>a.domain.localeCompare(b.domain)||a.concept.localeCompare(b.concept));
}
