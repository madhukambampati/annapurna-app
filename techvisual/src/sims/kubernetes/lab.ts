/** Kubernetes lab: starting cluster and task checks. */
import { createCluster, findDeployment, isHealthy, type Cluster } from './cluster';
import type { ListedResource } from './kubectl';

export const LAB_IMAGES = { 'shop/web:1.4.2': 'ok', 'shop/web:1.5.0': 'ok', 'shop/web:1.5.1': 'crash' } as const;

export const startCluster = (): Cluster =>
  createCluster({
    nodes: [
      { name: 'worker-1', cpu: 1000 },
      { name: 'worker-2', cpu: 1000 },
      { name: 'worker-3', cpu: 1000 },
    ],
    deployments: [{ name: 'web', image: 'shop/web:1.4.2', replicas: 3, cpu: 250 }],
    images: { ...LAB_IMAGES },
  });

/** Grade actual list results rather than matching command text. */
export const TASK_CHECKS: Record<string, (c: Cluster, listed: ReadonlySet<ListedResource>) => boolean> = {
  explore: (_c, listed) => listed.has('pods') && listed.has('nodes'),
  'self-heal': (c) => c.actions.includes('delete-pod') && isHealthy(c, 'web'),
  scale: (c) => findDeployment(c, 'web')?.replicas === 5 && isHealthy(c, 'web'),
  'node-failure': (c) => c.nodes.some((n) => !n.ready) && c.actions.some((a) => a.startsWith('fail:')) && isHealthy(c, 'web'),
  'bad-rollout': (c) => c.actions.includes('set-image:shop/web:1.6.0') && c.actions.includes('undo') && isHealthy(c, 'web'),
  drain: (c) =>
    c.actions.includes('drain-verified:web') && c.nodes.every(n => n.schedulable) && isHealthy(c, 'web'),
};

/** This lab only runs web. Each available worker must fit whole pods. */
export function drainAdvice(c: Cluster): string | undefined {
  const worker = c.nodes.find(n => n.draining?.some(d => d.name === 'web'));
  if (!worker) {
    if (c.actions.includes('drain-incomplete:web') && !c.actions.includes('drain-verified:web')) {
      return 'A worker reopened before web was ready elsewhere. Recover any failed workers, then drain a ready worker with a web pod and wait for all copies before uncordoning.';
    }
    return;
  }
  const target = worker.draining!.find(d => d.name === 'web')!.replicas;
  const web = findDeployment(c, 'web')!;
  const available = c.nodes.filter(n => n.ready && n.schedulable);
  const capacity = available.reduce((sum, n) => sum + Math.floor(n.cpu / web.cpu), 0);
  const needed = Math.max(target, web.replicas);
  const failed = c.nodes.find(n => !n.ready && n.schedulable);
  if (!worker.ready) return `Select Recover ${worker.name} before finishing maintenance.`;
  if (capacity < needed) {
    const next = failed ? `Select Recover ${failed.name}.` : 'Check for other cordoned workers or retry with fewer replicas.';
    return `The other available workers can fit only ${capacity} of ${needed} web pods. ${next} Keep ${worker.name} drained while the pods move.`;
  }
  if (web.replicas < target) return `Restore the original target of ${target} web replicas before uncordoning ${worker.name}.`;
  return isHealthy(c, 'web')
    ? `All ${web.replicas} web pods are running elsewhere. You can now uncordon ${worker.name}.`
    : `Wait for all ${web.replicas} web pods to run elsewhere before uncordoning ${worker.name}. Advance time or check events if a pod stays Pending.`;
}
