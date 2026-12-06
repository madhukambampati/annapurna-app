/** Kubernetes lab: starting cluster and task checks. */
import { createCluster, findDeployment, isHealthy, type Cluster } from './cluster';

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

const ran = (commands: readonly string[], re: RegExp) => commands.some((c) => re.test(c.replace(/\s+/g, ' ').trim()));

/** Each check sees the current cluster and every command typed so far. */
export const TASK_CHECKS: Record<string, (c: Cluster, commands: readonly string[]) => boolean> = {
  explore: (_c, cmds) => ran(cmds, /^(kubectl|k) get (po|pod|pods)\b/) && ran(cmds, /^(kubectl|k) get (no|node|nodes)\b/),
  'self-heal': (c) => c.actions.includes('delete-pod') && isHealthy(c, 'web'),
  scale: (c) => findDeployment(c, 'web')?.replicas === 5 && isHealthy(c, 'web'),
  'node-failure': (c) => c.nodes.some((n) => !n.ready) && c.actions.some((a) => a.startsWith('fail:')) && isHealthy(c, 'web'),
  'bad-rollout': (c) => c.actions.includes('set-image:shop/web:1.6.0') && c.actions.includes('undo') && isHealthy(c, 'web'),
  drain: (c) =>
    c.actions.some((a) => a.startsWith('drain:') && c.actions.includes(`uncordon:${a.slice(6)}`)) && c.nodes.every((n) => n.schedulable) && isHealthy(c, 'web'),
};
