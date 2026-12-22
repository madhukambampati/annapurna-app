export type Values = Record<string, number>
export type Control = { key:string; label:string; min?:number; max?:number; step?:number; unit?:string; options?:string[]; hint?:string }
export type Reading = Record<string,string|number>
export type Frame = {
  actor:string; action:string; why:string; state:Reading; metrics?:Reading; tone?:'ok'|'warn'|'error'
  bars?:{label:string;value:number;max:number}[]; code?:string
}
export type Run = { frames:Frame[]; ok:boolean; result:string; metrics:Reading; table?:{headers:string[];rows:(string|number)[][]} }
export type Question = {prompt:string;options:[string,string,string];answer:number;feedback:[string,string,string]}
export interface Experiment {
  id:string; sim:number; title:string; minutes:number; level:'Beginner'|'Intermediate'|'Advanced'|'Production'; concepts:string[]
  definition:string; purpose:string; analogy:string; mechanics:string[]; example:string; mistake:string; tradeoff:string; task:string; repair:string
  controls:Control[]; initial:Values; broken:Values; fixed:Values; run:(v:Values)=>Run
  questions:Question[]
  interview:{prompt:string;answer:string;followUp:string}
  sources:[string,string][]
}
export interface Coverage {
  domain:string; concept:string; depth:number; evidence:string; lesson:string|null; lab:string|null; assessment:string|null
  gap:string; practice:string; module:string; improvement:string
}
// Required ids by sim number 1..40. For additional experiments use 0 and tell paths and root.
export const requested = 'agent-execution tool-calling state-verification orchestration loop-recovery approval-gates duplicate-payment idempotency refund-reconciliation retry-timeout circuit-breaker race-condition transactions eventual-consistency kafka-duplicates silent-failures fault-injection execution-coverage golden-dataset evaluation-pipeline judge-calibration rag-diagnosis hallucinations pass-at-k consecutive-success confusion-matrix precision-recall observability-dashboard distributed-trace agent-trace token-cost model-drift release-gate canary requirements-versioning security-scan onboarding conversion-funnel local-processing incident-investigation'.split(' ')

export interface Decision {
  situation: string;
  options: [string,string][];
  best: number;
  transfer: string;
}
