import type { ItemKey } from './types';
import type { GuidedRoadmap } from './guidedRoadmaps';

/** Attach the same exercise to the relevant milestone in each path. Keep checklist IDs stable. */
const practice: Record<string, Record<string, ItemKey[]>> = {
  'qa-engineer': {
    requirements: ['lab:map-refunds', 'lab:test-pyramid'],
    defects: ['lesson:api-testing', 'lesson:sql-tables-joins', 'lesson:web-accessibility-testing'],
    release: ['lesson:performance-load-testing', 'lesson:git-commits-history'],
  },
  'qa-automation': {
    cases: ['lab:map-refunds', 'lab:test-pyramid', 'lesson:sql-tables-joins'],
    'api-ui': ['lesson:selenium', 'lab:selenium', 'lesson:cypress', 'lab:cypress', 'lesson:api-testing', 'lesson:web-accessibility-testing', 'lesson:performance-load-testing'],
    ci: ['lesson:jenkins', 'lab:jenkins', 'lab:parallel-runs', 'lab:request-dashboard', 'lesson:llm-evaluation'],
  },
  devops: {
    'shell-git': ['lesson:control-flow-functions'],
    delivery: ['lesson:jenkins', 'lab:jenkins', 'lesson:authn-vs-authz', 'lesson:terraform-plan-apply', 'lab:private-network'],
    operate: ['lab:request-dashboard', 'lab:blameless-review'],
  },
  cloud: {
    'network-iam': ['lab:role-review', 'lab:private-network'],
    operate: ['lab:managed-recovery', 'lab:request-dashboard', 'lab:blameless-review'],
  },
  'ai-engineer': {
    agent: ['lesson:stack-and-queue'],
    'llm-api': ['lesson:sql-tables-joins', 'lab:rest-orders', 'lab:prompt-contract'],
    retrieval: ['lab:test-pyramid'], portfolio: ['lesson:mlops-model-drift', 'lab:request-dashboard'],
  },
  'inference-engineering': {
    serve: ['lesson:variables-types-memory', 'lesson:docker-image-vs-container'],
    measure: ['lab:request-dashboard'],
  },
  'agentic-ai': {
    model: ['lesson:control-flow-functions', 'lab:prompt-contract'],
    tool: ['lab:rest-orders', 'lab:api-roles', 'lab:service-boundaries'],
    evaluate: ['lesson:llm-production-cost-latency'],
  },
  'ai-quality': {
    rubric: ['lab:test-pyramid', 'lesson:control-flow-functions'], regression: ['lesson:api-testing', 'lab:parallel-runs'],
  },
  platform: { templates: ['lab:role-review'], handoff: ['lab:request-dashboard'] },
  sre: {
    signals: ['lab:request-dashboard'], objective: ['lesson:control-flow-functions', 'lesson:sql-indexes-query-plans', 'lab:managed-recovery'],
    incident: ['lab:blameless-review'],
  },
  'ml-engineer': {
    data: ['lesson:stack-and-queue', 'lab:sales-analysis', 'lab:pipeline-replay'],
    baseline: ['lab:gradient-loop', 'lesson:how-llms-work'], drift: ['lab:request-dashboard'],
  },
  frontend: { page: ['lab:responsive-checkout'], states: ['lab:detail-route'], portfolio: ['lesson:git-commits-history'] },
  backend: {
    http: ['lab:rest-orders', 'lab:api-roles'],
    sql: ['lesson:data-modelling-normalisation', 'lesson:sql-indexes-query-plans'],
    reliability: ['lab:service-boundaries', 'lesson:kafka-topics-partitions', 'lesson:git-commits-history', 'lesson:docker-image-vs-container'],
  },
  fullstack: {
    interface: ['lab:responsive-checkout', 'lab:detail-route'],
    persist: ['lab:rest-orders', 'lab:api-roles'],
    package: ['lesson:load-balancing', 'lesson:git-commits-history', 'lesson:docker-image-vs-container', 'lesson:ci-pipelines'],
  },
  'data-engineer': {
    sql: ['lesson:data-modelling-normalisation', 'lesson:sql-indexes-query-plans', 'lab:sales-analysis'],
    pipeline: ['lab:pipeline-replay', 'lesson:spark', 'lab:spark'], operations: ['lesson:regions-availability-zones', 'lesson:terraform-plan-apply', 'lab:request-dashboard'],
  },
  'data-analyst': {
    question: ['lesson:open-a-website', 'lesson:variables-types-memory'],
    query: ['lab:sales-analysis'], report: ['lesson:power-bi', 'lab:power-bi', 'lab:pipeline-replay', 'lesson:ml-training-overfitting'],
  },
  security: { access: ['lab:role-review'], controls: ['lab:private-network', 'lesson:ai-guardrails'], response: ['lab:blameless-review'] },
  'network-engineer': { routing: ['lab:vpn-monitor', 'lab:private-network'], 'network-portfolio': ['lab:request-dashboard'] },
  'database-engineer': {
    schema: ['lesson:variables-types-memory'], performance: ['lesson:linux-services-logs'],
    recovery: ['lesson:replication-consistency', 'lesson:regions-availability-zones'],
  },
  mobile: { screen: ['lab:mobile-release'], data: ['lesson:stack-and-queue', 'lab:rest-orders'], test: ['lesson:git-commits-history'] },
  'business-analyst': { discovery: ['lab:map-refunds'], flows: ['lesson:message-queues', 'lab:sales-analysis'], handoff: ['lab:test-pyramid'] },
  fde: { scope: ['lesson:git-commits-history', 'lesson:sql-tables-joins'], integration: ['lab:rest-orders', 'lesson:ai-agent-loop'], handoff: ['lesson:regions-availability-zones', 'lab:blameless-review'] },
  'solutions-architect': { constraints: ['lab:role-review'], alternatives: ['lab:private-network', 'lab:service-boundaries', 'lab:managed-recovery'] },
};

export function withPractice(id: string, guide: GuidedRoadmap): GuidedRoadmap {
  return { ...guide, steps: guide.steps.map(step => {
    const extra = practice[id]?.[step.id];
    if (!extra) return step;
    const study = step.resources.filter(key => /^(lesson|lab):/.test(key));
    const apply = step.resources.filter(key => !study.includes(key));
    return { ...step, resources: [...new Set([...study, ...extra, ...apply])] };
  }) };
}
