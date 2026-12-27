import { home, studio } from './catalog';
import type { Level } from '../data/types';
import type { HeadData } from '../seo/meta';

export type Kind='case'|'project';
const index: (['case',string,string,string,Level] | ['project',string,string,string])[] = [
  ['case','agent-reliability','The refund that never arrived','A customer has a success message and an unchanged balance. Verify the write before anyone retries.','intermediate'],
  ['case','llm-evaluation','Higher scores, more complaints','A support release scores better while twice as many users reopen their tickets. Check which tickets were counted in each score.','intermediate'],
  ['case','ai-quality','The green build with missing checks','A release passes after a suite change. Find out which customer protections were exercised.','beginner'],
  ['case','llmops','A model upgrade breaks bookings','The same reservation flow now fails for the canary group. Isolate the change and choose a rollback.','intermediate'],
  ['case','sre','When the green dashboard went quiet','Customers cannot log in. The green health tile has no recent errors. Decide which signal to trust.','beginner'],
  ['case','distributed-systems','Two refunds for one return','A customer received two credits. Trace the payment boundary and reconcile a timeout.','advanced'],
  ['case','observability','A tool call that never ends','One support ticket consumes an entire worker. Follow the spans and locate the repeated action.','intermediate'],
  ['case','ai-engineer','An obsolete policy gets cited','An assistant confidently cites a return window that closed last month. Trace the evidence back to ingestion.','intermediate'],
  ['case','product-engineer','A reassuring but misleading score','Teams launch after a perfect readiness score despite missing test data. Redesign the decision.','beginner'],
  ['case','devsecops','A dependency warning in the release queue','A critical advisory appears hours before launch. Establish whether the shipped build is affected.','advanced'],
  ['case','checkout','Checkout loses a draft','A buyer who waited through a timeout must enter the same order again. Investigate recovery without risking another payment.','beginner'],
  ['case','delivery','One event, two shipments','The warehouse dispatches a second parcel after a worker restart. Trace the acknowledgement boundary.','advanced'],
  ['project','llm-evaluation','AI Agent Evaluation Dashboard','Compare confirmed outcomes against the promised review set and identify unassessed tickets.'],
  ['project','ai-engineer','AI Customer Support Agent Simulator','Build a tool router that checks approval before changing a customer record.'],
  ['project','ai-quality','RAG Evaluation Workbench','Identify whether a support answer failed at retrieval or generation using a small labelled corpus.'],
  ['project','distributed-systems','Payment Reliability Simulator','Replay lost confirmations against a ledger and prevent duplicate debits without losing valid orders.'],
  ['project','sre','Distributed System Failure Simulator','Bound calls to a slow dependency and show which customer requests should fall back.'],
  ['project','observability','AI Agent Observability Dashboard','Find the slowest span of a serial support trace and reconcile token spend with actual outcomes.'],
  ['project','llmops','Continuous Evaluation Pipeline','Protect a model rollout from skipped cases, obsolete requirements and a failed canary.'],
  ['project','devsecops','Secure Application Readiness Dashboard','Distinguish unscanned code from a verified clean result and handle an advisory with conflicting evidence.'],
  ['project','product-engineer','Product Analytics and Experiment Dashboard','Compare onboarding routes with the same activation definition and protect users from misleading labels.'],
  ['project','agent-reliability','AI Agent Reliability Capstone','Audit an asynchronous refund from approval through final state, duplicate detection and recovery.'],
];
export const applied=index.map(([kind,id,title,summary,level])=>({
  kind,id,title,summary,level,minutes:kind==='case'?25:90,
  path:'/engineering/'+(kind==='case'?'cases/':'projects/')+id,
}));
export type Activity=typeof applied[number];
export function activityHead(a:Activity):HeadData {
  return { title:a.title+' – TechVisual',description:a.summary,path:a.path,
    breadcrumbs:[home,studio,{name:a.title,path:a.path}] };
}
