import type { Scenario } from '../../platform/scenario/scenario';
import { KUBERNETES_SCENARIOS } from './kubernetes';
import { DOCKER_SCENARIOS } from './docker';
import { LINUX_SCENARIOS } from './linux';
import { NETWORKING_SCENARIOS } from './networking';
import { PLATFORM_SCENARIOS, DATABASE_SCENARIOS } from './platform';
import { KAFKA_SCENARIOS, QA_SCENARIOS, AI_SCENARIOS } from './apps';

export const SCENARIOS: readonly Scenario[] = [
  ...KUBERNETES_SCENARIOS,
  ...DOCKER_SCENARIOS,
  ...LINUX_SCENARIOS,
  ...NETWORKING_SCENARIOS,
  ...PLATFORM_SCENARIOS,
  ...DATABASE_SCENARIOS,
  ...KAFKA_SCENARIOS,
  ...QA_SCENARIOS,
  ...AI_SCENARIOS,
];

export const findScenario = (id: string | undefined) => SCENARIOS.find((s) => s.id === id);
export const scenarioPath = (s: Pick<Scenario, 'id'>) => `/troubleshooting/${s.id}`;
