import { findLesson, type LessonEntry } from '../lessons/registry';

/**
 * Recommended order through the published lessons, from foundations to
 * advanced. "Next lesson" follows this order.
 */
export const LESSON_SEQUENCE: readonly string[] = [
  'variables-types-memory',
  'control-flow-functions',
  'exceptions-error-handling',
  'async-programming',
  'concurrency-threads',
  'classes-and-objects',
  'stack-and-queue',
  'linked-list',
  'hashing',
  'linux-filesystem-paths',
  'git-commits-history',
  'sql-tables-joins',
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
  'http-methods-status-codes',
  'test-design-techniques',
  'api-testing',
  'flaky-tests',
  'playwright-page-objects',
  'load-balancing',
  'retries-circuit-breakers',
  'regions-availability-zones',
  'identity-access-management',
  'docker-image-vs-container',
  'dockerfile-layers',
  'ci-pipelines',
  'pods-deployments',
  'kubernetes-node-failure',
  'probes-requests-limits',
  'services-ingress',
  'rolling-updates',
  'horizontal-pod-autoscaler',
  'canary-releases',
  'terraform-plan-apply',
  'terraform-state-locking',
  'how-llms-work',
  'tokenization-embeddings',
  'structured-output',
  'rag',
  'ai-agent-loop',
  'model-context-protocol',
  'ai-guardrails',
  'llm-evaluation',
];

export function nextLessonFor(id: string): LessonEntry | undefined {
  const i = LESSON_SEQUENCE.indexOf(id);
  return i >= 0 && i + 1 < LESSON_SEQUENCE.length ? findLesson(LESSON_SEQUENCE[i + 1]) : undefined;
}
