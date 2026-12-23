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
  'git-pull-requests',
  'sql-indexes-query-plans',
  'linux-processes-signals',
  'linux-services-logs',
  'linux-resource-troubleshooting',
  'git-merge-conflicts',
  'git-rebase-cherry-pick-revert',
  'sql-transactions-acid',
  'sql-locks-deadlocks',
  'sql-replication-sharding',
  'open-a-website',
  'ip-subnets',
  'tcp-udp',
  'tls-https',
  'reverse-proxy-nat',
  'network-troubleshooting',
  'routing-vlans',
  'http-methods-status-codes',
  'async-programming',
  'concurrency-threads',
  'how-browsers-render',
  'components-and-state',
  'mobile-app-lifecycle',
  'api-auth',
  'hashing-vs-encryption',
  'authn-vs-authz',
  'web-vulnerabilities',
  'certificates-tls',
  'rest-graphql-grpc',
  'requirements-acceptance-criteria',
  'test-design-techniques',
  'defect-lifecycle',
  'api-testing',
  'cypress',
  'selenium',
  'playwright-page-objects',
  'flaky-tests',
  'web-accessibility-testing',
  'load-balancing',
  'performance-load-testing',
  'caching-cdns',
  'rate-limiting',
  'message-queues',
  'replication-consistency',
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
  'vpc-subnets-security-groups',
  'cloud-storage-types',
  'identity-access-management',
  'cloud-cost-optimisation',
  'ha-disaster-recovery',
  'architecture-decisions',
  'docker-image-vs-container',
  'dockerfile-layers',
  'docker-volumes-networking',
  'multi-stage-builds',
  'container-security',
  'ci-pipelines',
  'jenkins',
  'artifacts-registries',
  'pods-deployments',
  'kubernetes-node-failure',
  'probes-requests-limits',
  'services-ingress',
  'rolling-updates',
  'rbac-network-policies',
  'horizontal-pod-autoscaler',
  'canary-releases',
  'pipeline-security',
  'secrets-management',
  'supply-chain-security',
  'threat-detection-siem',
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
  'how-llms-work',
  'tokenization-embeddings',
  'structured-output',
  'rag',
  'ai-agent-loop',
  'model-context-protocol',
  'ai-guardrails',
  'llm-evaluation',
  'llm-production-cost-latency',
  'testing-llm-rag',
  'attention-transformers',
  'ml-training-overfitting',
  'llm-inference-serving',
  'neural-networks-gradient-descent',
  'mlops-model-drift',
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
