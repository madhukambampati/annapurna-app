import type { CareerPath } from '../../data/careers';
import { journey } from '../../data/journey';
import { findLabEntry } from '../../data/labIndex';
import { pathCriteria } from '../../data/pathCriteria';
import { findProject } from '../../data/projects';
import { withPrerequisites } from '../../data/sequence';
import type { ItemKey } from '../../data/types';
import { findLesson } from '../../lessons/registry';
import { emptyProgress } from '../../platform/progress/model';

// Keep incident evidence and workplace solutions out of roadmap bundles.
// A focused test compares this lookup with both full registries.
export const taskMinutes: Record<string, number> = {
  'scenario:crashloopbackoff': 12,
  'scenario:imagepullbackoff': 10,
  'scenario:pending-insufficient-cpu': 12,
  'scenario:oomkilled': 12,
  'scenario:service-no-endpoints': 10,
  'scenario:readiness-probe-failing': 10,
  'scenario:container-exits-immediately': 8,
  'scenario:port-not-published': 8,
  'scenario:disk-full': 10,
  'scenario:permission-denied-script': 8,
  'scenario:high-cpu-runaway-process': 10,
  'scenario:dns-nxdomain': 8,
  'scenario:connection-refused-wrong-port': 8,
  'scenario:tls-certificate-expired': 10,
  'scenario:firewall-blocked-port': 10,
  'scenario:bad-gateway-502': 12,
  'scenario:s3-access-denied': 12,
  'scenario:terraform-state-lock': 10,
  'scenario:pipeline-missing-secret': 8,
  'scenario:flaky-test-timing': 12,
  'scenario:git-detached-head': 8,
  'scenario:slow-query-missing-index': 12,
  'scenario:connection-pool-exhausted': 12,
  'scenario:database-deadlock': 15,
  'scenario:kafka-consumer-lag': 12,
  'scenario:kafka-rebalance-loop': 15,
  'scenario:api-401-expired-token': 8,
  'scenario:cors-error': 10,
  'scenario:test-env-data-collision': 12,
  'scenario:rag-wrong-answers': 12,
  'scenario:agent-infinite-loop': 12,
  'scenario:llm-truncated-output': 10,
  'workplace:test-plan-discount-codes': 45,
  'workplace:review-flaky-test-pr': 30,
  'workplace:oncall-disk-alert': 30,
  'workplace:pipeline-design-review': 60,
  'workplace:iam-request': 25,
  'workplace:rag-quality-complaint': 45,
  'workplace:agent-approval-design': 45,
  'workplace:kafka-lag-capacity': 30,
};

function plannedMinutes(key: ItemKey) {
  const [kind, id] = key.split(':');
  if (kind === 'lesson') return findLesson(id!)!.minutes;
  if (kind === 'lab') return findLabEntry(id)!.minutes;
  if (kind === 'project') return 90;
  return taskMinutes[key] ?? 30;
}

/**
 * Count each resource once for a complete first pass. Preserve repeat practice
 * in the existing step schedule. A nested path criterion tests its roadmap,
 * so exclude that other path's separate completion criteria.
 */
export function pathWorkload(path: CareerPath) {
  const blank = emptyProgress();
  const resources: ItemKey[] = [];
  const visited = new Set<string>();
  function includeSteps(id: string) {
    if (visited.has(id)) return;
    visited.add(id);
    for (const key of journey(id, blank).steps.flatMap(s => s.resources)) {
      if (key.startsWith('path:')) includeSteps(key.slice(5));
      else resources.push(key);
    }
  }
  includeSteps(path.id);
  const required = pathCriteria(path, blank).flatMap(c => c.items.map(item => item.key));
  for (const key of required) if (key.startsWith('path:')) includeSteps(key.slice(5));
  const keys = withPrerequisites([...resources, ...required.filter(k => !k.startsWith('path:'))]);
  const supplementary = keys.filter(key => !resources.includes(key));
  const projects = keys.filter(k => k.startsWith('project:')).map(k => findProject(k.slice(8))!);
  const minutes = keys.reduce((sum, key) => sum + plannedMinutes(key), 0);
  return { keys, minutes, supplementary, projects };
}
