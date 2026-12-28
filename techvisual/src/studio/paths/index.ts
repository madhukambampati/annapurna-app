import type { HeadData } from '../../seo/meta';
import { home, requires, studio } from '../catalog';

type Milestone = { goal: string; modules: string[] };
interface Definition {
  id: string;
  title: string;
  summary: string;
  /** Existing career map with the most relevant foundation. */
  base: string;
  /** Complete these lessons and their prerequisites, except those offered as review. */
  foundation: string[];
  reviewOnly?: string[];
  stages: [Milestone, Milestone];
  next: string;
}

export type Track = Definition & { modules: string[] };

/** Resolve shared prerequisites first, once per track. Never traverse onward recommendations. */
export function sequenceFor(goals: string[], seen = new Set<string>()): string[] {
  const active = new Set<string>();
  const order: string[] = [];
  function visit(id: string) {
    if (seen.has(id)) return;
    if (active.has(id)) throw new Error('Circular engineering prerequisite at ' + id);
    active.add(id);
    for (const prior of requires[id] ?? []) visit(prior);
    active.delete(id);
    seen.add(id);
    order.push(id);
  }
  goals.forEach(visit);
  return order;
}

const stage = (goal: string, ...modules: string[]): Milestone => ({ goal, modules });
const definitions: Definition[] = [
  {
    id: 'agent-reliability', title: 'AI Agent Reliability Engineer', base: 'agentic-ai', next: 'sre',
    summary: 'Prove that an assistant changed the right record once. Set permissions, stop repeated actions and recover a refund after the reply is lost.',
    foundation: ['http-methods-status-codes', 'ai-agent-loop'],
    stages: [
      stage('Follow one request from the customer’s instruction to the stored result. Check the account, amount, approval and number of writes.',
        'approval-gates', 'state-verification', 'loop-recovery', 'orchestration'),
      stage('Handle an interrupted refund. Compare records across services, then decide whether a retry, a status check or human review is safe.',
        'refund-reconciliation', 'consecutive-success', 'agent-trace'),
    ],
  },
  {
    id: 'llm-evaluation', title: 'LLM Evaluation Engineer', base: 'ai-quality', next: 'data-scientist',
    summary: 'Decide what counts as a good language model answer. Build reference cases, check graders against people and explain the uncertainty in a score.',
    foundation: ['how-llms-work', 'structured-output', 'test-design-techniques', 'llm-evaluation', 'ai-agent-loop'],
    reviewOnly: ['requirements-acceptance-criteria', 'rag'],
    stages: [
      stage('Write examples with expected outcomes. Separate an unsupported answer from a wrong action and check the grader against human decisions.',
        'requirements-versioning', 'judge-calibration', 'evaluation-pipeline'),
      stage('Compare repeated runs and account for small samples. Defend your choice of metric when a missed defect costs more than a false alarm.',
        'consecutive-success', 'sample-uncertainty', 'precision-recall', 'execution-coverage'),
    ],
  },
  {
    id: 'ai-quality', title: 'AI Quality Engineer', base: 'ai-quality', next: 'qa-automation',
    summary: 'Test a support assistant against changing policies. Distinguish a missing source from an invented answer and prove critical checks actually ran.',
    foundation: ['test-design-techniques', 'how-llms-work', 'rag'],
    stages: [
      stage('Group test cases by failure mode. Replace a dependency with a controlled stand-in, inspect a duplicate charge and trace an incorrect answer back to its source.',
        'test-doubles', 'duplicate-payment', 'hallucinations'),
      stage('Change a refund rule, revise the expected evidence and block a release if a critical case vanished or ran against the old rule.',
        'requirements-versioning', 'release-gate', 'fault-injection'),
    ],
  },
  {
    id: 'llmops', title: 'LLMOps Engineer', base: 'ml-engineer', next: 'inference-engineering',
    summary: 'Release changes to models, prompts and data with a rollback plan. Measure cost, detect changing traffic and verify quality before widening a rollout.',
    foundation: ['ml-training-overfitting', 'ci-pipelines', 'how-llms-work'],
    stages: [
      stage('Define a reproducible baseline. Estimate request cost and label the requirements and examples that belong to each model version.',
        'token-cost', 'requirements-versioning', 'model-drift'),
      stage('Inspect a release decision, route a small share of traffic to the candidate and compare errors against the service objective.',
        'canary', 'observability-dashboard'),
    ],
  },
  {
    id: 'sre', title: 'Site Reliability Engineer', base: 'sre', next: 'platform',
    summary: 'Set a reliability target from the customer’s point of view. Detect a broken monitor, contain a failing dependency and write a recovery plan.',
    foundation: ['open-a-website', 'linux-services-logs'],
    stages: [
      stage('Translate successful requests into an error budget. Test whether an alert still fires when the reporting system itself fails.',
        'observability-dashboard', 'fault-injection', 'execution-coverage'),
      stage('Stop retries from multiplying during an outage. Follow the slow request, restore the service and verify the business outcome.',
        'circuit-breaker', 'distributed-trace', 'incident-investigation'),
    ],
  },
  {
    id: 'distributed-systems', title: 'Distributed Systems Engineer', base: 'backend', next: 'solutions-architect',
    summary: 'Coordinate orders across services that can fail separately. Protect a payment from duplicates, deliver events and reconcile conflicting records.',
    foundation: ['http-methods-status-codes', 'sql-tables-joins', 'message-queues'],
    stages: [
      stage('Find a payment ID, count distinct orders and handle concurrent writes. Decide what belongs in one database transaction.',
        'search-cases', 'sql-counts', 'idempotency', 'transactions'),
      stage('Recover after an acknowledgement is lost. Check whether a delayed replica, a duplicate event or a failed dependency explains the discrepancy.',
        'kafka-duplicates', 'refund-reconciliation', 'circuit-breaker'),
    ],
  },
  {
    id: 'observability', title: 'Observability Engineer', base: 'sre', next: 'devops',
    summary: 'Connect customer symptoms to logs, metrics and request traces. Find the slow operation and check whether the monitoring data can be trusted.',
    foundation: ['http-methods-status-codes', 'linux-services-logs'],
    stages: [
      stage('Define the signal users care about. Match one slow request to its component operations and measure whether the dashboard missed any work.',
        'observability-dashboard', 'distributed-trace', 'execution-coverage'),
      stage('Trace a support assistant across tools, compare processing cost with latency and use a controlled failure to check the alarm.',
        'agent-trace', 'token-cost', 'fault-injection', 'incident-investigation'),
    ],
  },
  {
    id: 'ai-engineer', title: 'AI Application Engineer', base: 'ai-engineer', next: 'agentic-ai',
    summary: 'Build a support assistant around the right model and source documents. Diagnose bad answers, constrain tool use and measure cost per request.',
    foundation: ['control-flow-functions', 'http-methods-status-codes', 'how-llms-work'],
    stages: [
      stage('Trace a program before choosing a model. Compare exact and meaning-based retrieval and test a question that the source cannot answer.',
        'execution-scope', 'hallucinations'),
      stage('Connect a tool to the assistant. Check the requested arguments and approval, verify the saved result and budget for long replies.',
        'approval-gates', 'state-verification', 'token-cost'),
    ],
  },
  {
    id: 'product-engineer', title: 'Product Engineer', base: 'business-analyst', next: 'frontend',
    summary: 'Help a visitor finish a useful task. Design a privacy-conscious first screen, investigate abandonment and decide what experiment evidence supports a change.',
    foundation: ['requirements-acceptance-criteria', 'web-accessibility-testing'],
    stages: [
      stage('Compare a sample with a personal project. Explain where the data stays, and measure completion of a useful task rather than clicks alone.',
        'local-processing', 'conversion-funnel'),
      stage('Reconcile distinct users and missing values. Check whether sample size, a revised success rule or a reporting gap could change your recommendation.',
        'sql-counts', 'sample-uncertainty', 'requirements-versioning', 'execution-coverage'),
    ],
  },
  {
    id: 'devsecops', title: 'DevSecOps Engineer', base: 'security', next: 'platform',
    summary: 'Review access, dependencies and release checks for an application. Separate confirmed exposure from missing evidence and verify a repair before launch.',
    foundation: ['authn-vs-authz', 'ci-pipelines'],
    stages: [
      stage('Limit permissions and follow a file through the browser. Check which components a dependency report actually inspected.',
        'local-processing', 'security-scan'),
      stage('Introduce a missing check and a high-impact tool action. Decide which release evidence and approvals are required before enabling the action.',
        'test-doubles', 'execution-coverage', 'approval-gates', 'release-gate'),
    ],
  },
];

export const tracks: Track[] = definitions.map(definition => {
  const seen = new Set<string>();
  const expand = (s: Milestone) => ({ ...s, modules: sequenceFor(s.modules, seen) });
  const stages: Track['stages'] = [expand(definition.stages[0]), expand(definition.stages[1])];
  return { ...definition, stages, modules: stages.flatMap(s => s.modules) };
});

export function trackHead(track: Track): HeadData {
  const path = '/specializations/' + track.id;
  return {
    title: track.title + ' specialization – TechVisual',
    path, description: track.summary,
    breadcrumbs: [home, studio, { name: track.title, path }],
  };
}
