import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { LessonContent } from '../content/schema';

export type LessonComponent = ComponentType<{ content: LessonContent }>;

/** Code for each published lesson, loaded only when its page is opened. */
export const LESSON_MODULES: Record<string, LazyExoticComponent<LessonComponent>> = {
  'how-llms-work': lazy(() => import('./how-llms-work/Lesson')),
  rag: lazy(() => import('./rag/Lesson')),
  'terraform-plan-apply': lazy(() => import('./terraform-plan-apply/Lesson')),
  'ai-agent-loop': lazy(() => import('./ai-agent-loop/Lesson')),
  'linked-list': lazy(() => import('./linked-list/Lesson')),
  'stack-and-queue': lazy(() => import('./stack-and-queue/Lesson')),
  hashing: lazy(() => import('./hashing/Lesson')),
  'classes-and-objects': lazy(() => import('./classes-and-objects/Lesson')),
  'load-balancing': lazy(() => import('./load-balancing/Lesson')),
  'open-a-website': lazy(() => import('./open-a-website/Lesson')),
  'docker-image-vs-container': lazy(() => import('./docker-image-vs-container/Lesson')),
  'kubernetes-node-failure': lazy(() => import('./kubernetes-node-failure/Lesson')),
  'api-testing': lazy(() => import('./api-testing/Lesson')),
  'probes-requests-limits': lazy(() => import('./probes-requests-limits/Lesson')),
  'rolling-updates': lazy(() => import('./rolling-updates/Lesson')),
  'canary-releases': lazy(() => import('./canary-releases/Lesson')),
  'flaky-tests': lazy(() => import('./flaky-tests/Lesson')),
  'structured-output': lazy(() => import('./structured-output/Lesson')),
  'retries-circuit-breakers': lazy(() => import('./retries-circuit-breakers/Lesson')),
  'regions-availability-zones': lazy(() => import('./regions-availability-zones/Lesson')),
  'horizontal-pod-autoscaler': lazy(() => import('./horizontal-pod-autoscaler/Lesson')),
  'ai-guardrails': lazy(() => import('./ai-guardrails/Lesson')),
  'ci-pipelines': lazy(() => import('./ci-pipelines/Lesson')),
  'test-design-techniques': lazy(() => import('./test-design-techniques/Lesson')),
  'http-methods-status-codes': lazy(() => import('./http-methods-status-codes/Lesson')),
  'identity-access-management': lazy(() => import('./identity-access-management/Lesson')),
  'dockerfile-layers': lazy(() => import('./dockerfile-layers/Lesson')),
  'playwright-page-objects': lazy(() => import('./playwright-page-objects/Lesson')),
  'services-ingress': lazy(() => import('./services-ingress/Lesson')),
  'tokenization-embeddings': lazy(() => import('./tokenization-embeddings/Lesson')),
  'llm-evaluation': lazy(() => import('./llm-evaluation/Lesson')),
  'model-context-protocol': lazy(() => import('./model-context-protocol/Lesson')),
  'terraform-state-locking': lazy(() => import('./terraform-state-locking/Lesson')),
  'pods-deployments': lazy(() => import('./pods-deployments/Lesson')),
  'variables-types-memory': lazy(() => import('./variables-types-memory/Lesson')),
};
