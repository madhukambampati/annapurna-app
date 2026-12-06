import { findLesson, type LessonEntry } from '../lessons/registry';

/**
 * Recommended order through the published lessons, from foundations to
 * advanced. "Next lesson" follows this order.
 */
export const LESSON_SEQUENCE: readonly string[] = [
  'classes-and-objects',
  'stack-and-queue',
  'linked-list',
  'hashing',
  'open-a-website',
  'http-methods-status-codes',
  'test-design-techniques',
  'api-testing',
  'flaky-tests',
  'load-balancing',
  'retries-circuit-breakers',
  'regions-availability-zones',
  'identity-access-management',
  'docker-image-vs-container',
  'dockerfile-layers',
  'ci-pipelines',
  'kubernetes-node-failure',
  'probes-requests-limits',
  'rolling-updates',
  'horizontal-pod-autoscaler',
  'canary-releases',
  'terraform-plan-apply',
  'how-llms-work',
  'structured-output',
  'rag',
  'ai-agent-loop',
  'ai-guardrails',
];

export function nextLessonFor(id: string): LessonEntry | undefined {
  const i = LESSON_SEQUENCE.indexOf(id);
  return i >= 0 && i + 1 < LESSON_SEQUENCE.length ? findLesson(LESSON_SEQUENCE[i + 1]) : undefined;
}
