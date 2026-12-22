import index from './catalog.json' with { type:'json' };
import type { Experiment } from './types';
import type { HeadData } from '../seo/meta';

export const groups = {
  agents: 'Models, retrieval & agents', evals: 'AI evaluation & releases',
  distributed: 'Distributed systems & data', reliability: 'Reliability & statistics',
  product: 'Quality, security & product',
};
export type Group = keyof typeof groups;
export type Module = Pick<Experiment, 'id'|'title'|'minutes'|'level'|'sim'|'concepts'> & {
  group: Group; study: Record<string,string>; summary: string; lessons: string[];
};
// JSON inference unions hundreds of optional concept keys. The manifest test compares
// this projection against the typed source, including every concept key and route.
export const modules = index as unknown as Module[];
export const home = { name: 'Home', path: '/' };
export const studio = { name: 'Engineering studio', path: '/engineering' };
export const intro = 'Run a system one step at a time. Find the first wrong result, fix its cause and prove the repair with a second run.';
export function studioHead(item?: Module): HeadData {
  const title = item?.title ?? studio.name;
  const path = item ? '/engineering/' + item.id : studio.path;
  return { title: title + ' – TechVisual', path, description: item?.summary ?? intro,
    breadcrumbs: [home, studio, ...(item ? [{name:title,path}] : [])] };
}

// A directed prerequisite graph. Branches share foundations without locking out revision.
export const requires: Record<string,string[]> = {
  'hybrid-search':['model-selection'], 'rag-diagnosis':['hybrid-search'], hallucinations:['rag-diagnosis'],
  'tool-calling':['agent-execution'], 'approval-gates':['tool-calling'], 'state-verification':['tool-calling'],
  'loop-recovery':['agent-execution'], orchestration:['approval-gates','loop-recovery'],
  idempotency:['duplicate-payment'], 'refund-reconciliation':['idempotency','eventual-consistency'],
  'retry-timeout':['idempotency'], 'circuit-breaker':['retry-timeout'], transactions:['race-condition'],
  'eventual-consistency':['transactions'], 'kafka-duplicates':['idempotency'],
  'execution-coverage':['silent-failures'], 'evaluation-pipeline':['golden-dataset','state-verification'],
  'judge-calibration':['golden-dataset'], 'release-gate':['execution-coverage','evaluation-pipeline'],
  'model-drift':['golden-dataset'], canary:['release-gate'], 'requirements-versioning':['golden-dataset'],
  'consecutive-success':['pass-at-k'], 'sample-uncertainty':['pass-at-k'],
  'precision-recall':['confusion-matrix'], 'observability-dashboard':['service-budgets'],
  'agent-trace':['distributed-trace','agent-execution'], 'incident-investigation':['observability-dashboard'],
  'token-cost':['model-selection'], 'search-cases':['execution-scope'], 'conversion-funnel':['onboarding'],
  'test-doubles':['test-design'], 'security-scan':['access-policy'], 'fault-injection':['silent-failures'],
};
export function prerequisiteList(id: string) {
  return (requires[id] ?? []).map(key => modules.find(m => m.id === key)!);
}
export function nextModule(id:string) {
  const i = modules.findIndex(m=>m.id===id);
  return modules.find(m=>requires[m.id]?.includes(id)) ?? modules[i+1];
}
