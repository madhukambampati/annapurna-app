import { findLesson, lessonsInTopic, type LessonEntry } from '../lessons/registry';
import { findLabEntry } from './labIndex';
import type { ItemKey } from './types';

/**
 * Recommended order through the published lessons, from foundations to
 * advanced. "Next lesson" follows this order.
 */
export const LESSON_SEQUENCE: readonly string[] = [
  'variables-types-memory',
  'control-flow-functions',
  'classes-and-objects',
  'array-operations',
  'stack-and-queue',
  'linked-list',
  'hashing',
  'binary-search-trees',
  'graph-representations',
  'priority-heaps',
  'search-complexity',
  'sorting-algorithms',
  'sliding-windows',
  'recursion-backtracking',
  'graph-traversal',
  'dynamic-programming',
  'exceptions-error-handling',
  'linux-filesystem-paths',
  'git-commits-history',
  'sql-tables-joins',
  'data-modelling-normalisation',
  'linux-users-permissions',
  'git-branches-merging',
  'sql-indexes-query-plans',
  'linux-processes-signals',
  'linux-services-logs',
  'linux-resource-troubleshooting',
  'git-merge-conflicts',
  'git-rebase-cherry-pick-revert',
  'git-pull-requests',
  'sql-transactions-acid',
  'sql-locks-deadlocks',
  'sql-replication-sharding',
  'open-a-website',
  'how-browsers-render',
  'ip-subnets',
  'tcp-udp',
  'tls-https',
  'reverse-proxy-nat',
  'network-troubleshooting',
  'routing-vlans',
  'http-methods-status-codes',
  'components-and-state',
  'mobile-app-lifecycle',
  'async-programming',
  'concurrency-threads',
  'api-auth',
  'hashing-vs-encryption',
  'authn-vs-authz',
  'web-vulnerabilities',
  'certificates-tls',
  'rest-graphql-grpc',
  'requirements-acceptance-criteria',
  'test-design-techniques',
  'defect-lifecycle',
  'cypress',
  'selenium',
  'api-testing',
  'playwright-page-objects',
  'flaky-tests',
  'web-accessibility-testing',
  'load-balancing',
  'performance-load-testing',
  'caching-cdns',
  'replication-consistency',
  'rate-limiting',
  'message-queues',
  'kafka-topics-partitions',
  'kafka-consumer-groups',
  'kafka-consumer-lag',
  'kafka-delivery-guarantees',
  'etl-vs-elt',
  'batch-vs-stream',
  'spark',
  'data-lakes-warehouses',
  'data-quality-lineage',
  'power-bi',
  'retries-circuit-breakers',
  'webhooks-integrations',
  'regions-availability-zones',
  'identity-access-management',
  'vpc-subnets-security-groups',
  'cloud-storage-types',
  'ha-disaster-recovery',
  'cloud-cost-optimisation',
  'architecture-decisions',
  'docker-image-vs-container',
  'dockerfile-layers',
  'docker-volumes-networking',
  'multi-stage-builds',
  'container-security',
  'ci-pipelines',
  'jenkins',
  'artifacts-registries',
  'pipeline-security',
  'secrets-management',
  'supply-chain-security',
  'threat-detection-siem',
  'pods-deployments',
  'kubernetes-node-failure',
  'probes-requests-limits',
  'services-ingress',
  'rbac-network-policies',
  'rolling-updates',
  'horizontal-pod-autoscaler',
  'canary-releases',
  'gitops-argocd',
  'terraform-plan-apply',
  'terraform-state-locking',
  'terraform-modules-variables',
  'infrastructure-drift',
  'ansible-config-management',
  'bits-and-qubits',
  'quantum-gates',
  'quantum-interference',
  'quantum-entanglement',
  'quantum-noise',
  'quantum-algorithms',
  'ml-training-overfitting',
  'neural-networks-gradient-descent',
  'mlops-model-drift',
  'how-llms-work',
  'tokenization-embeddings',
  'attention-transformers',
  'structured-output',
  'rag',
  'ai-agent-loop',
  'model-context-protocol',
  'ai-guardrails',
  'llm-production-cost-latency',
  'llm-inference-serving',
  'testing-llm-rag',
  'llm-evaluation',
  'sampling-and-averages',
  'cleaning-order-data',
  'churn-thresholds',
  'ab-testing',
];

const sequencePosition = new Map(LESSON_SEQUENCE.map((id, index) => [id, index]));

export function orderedTopicLessons(topicId: string): LessonEntry[] {
  return lessonsInTopic(topicId).sort((a, b) =>
    (sequencePosition.get(a.id) ?? Infinity) - (sequencePosition.get(b.id) ?? Infinity),
  );
}

/** Add the smallest chain of earlier lessons that explains each new resource. */
export function withPrerequisites(resources: readonly ItemKey[], seen = new Set<ItemKey>()): ItemKey[] {
  const order: ItemKey[] = [];
  function add(key: ItemKey) {
    if (seen.has(key)) return;
    seen.add(key);
    const [kind, id] = key.split(':');
    const entry = kind === 'lesson' ? findLesson(id!) : kind === 'lab' ? findLabEntry(id) : undefined;
    for (const prior of entry?.prerequisites ?? []) add(`lesson:${prior}`);
    order.push(key);
  }
  resources.forEach(add);
  return order;
}

export function nextLessonFor(id: string): LessonEntry | undefined {
  const i = LESSON_SEQUENCE.indexOf(id);
  return i >= 0 && i + 1 < LESSON_SEQUENCE.length ? findLesson(LESSON_SEQUENCE[i + 1]) : undefined;
}
