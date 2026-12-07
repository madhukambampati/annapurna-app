import { describe, expect, it } from 'vitest';
import {
  createCluster, failNode, FAST_EVICTION_SECONDS, GRACE_SECONDS, placePods, readyPods, restartNode, tick, TICK_SECONDS,
  workingPods, type ClusterState,
} from './sim';
import { crashContainer, deletePod, freeSlots, setReplicas } from './sim';

describe('placePods', () => {
  it('spreads pods evenly when spreading is on', () => {
    const r = placePods({ nodes: 3, replicas: 6, podsPerNode: 4, spread: true });
    expect(r.perNode).toEqual([2, 2, 2]);
    expect(r.lostOnFailure).toBe(2);
    expect(r.replaceable).toBe(2);
    expect(r.availableDuring).toBeCloseTo(4 / 6);
    expect(r.availableAfter).toBe(1);
  });

  it('packs pods onto the first nodes when spreading is off', () => {
    const r = placePods({ nodes: 3, replicas: 6, podsPerNode: 4, spread: false });
    expect(r.perNode).toEqual([4, 2, 0]);
    expect(r.worstNode).toBe(0);
    expect(r.lostOnFailure).toBe(4);
    expect(r.availableDuring).toBeCloseTo(2 / 6);
  });

  it('reports pending pods when the cluster is full', () => {
    const r = placePods({ nodes: 2, replicas: 5, podsPerNode: 2, spread: true });
    expect(r.perNode).toEqual([2, 2]);
    expect(r.pending).toBe(1);
  });

  it('cannot replace lost pods without spare room', () => {
    const r = placePods({ nodes: 3, replicas: 6, podsPerNode: 2, spread: true });
    expect(r.replaceable).toBe(0);
    expect(r.availableAfter).toBeCloseTo(4 / 6);
  });

  it('with one replica, a failure always takes the app down until rescheduled', () => {
    const r = placePods({ nodes: 4, replicas: 1, podsPerNode: 2, spread: true });
    expect(r.availableDuring).toBe(0);
    expect(r.availableAfter).toBe(1);
  });
});

const run = (s: ClusterState, seconds: number) => {
  for (let t = 0; t < seconds; t += TICK_SECONDS) s = tick(s);
  return s;
};
const node = (s: ClusterState, id: string) => s.nodes.find((n) => n.id === id)!;
const types = (s: ClusterState) => s.events.map((e) => e.type);

describe('cluster simulation', () => {
  it('starts with three ready nodes and three running pods', () => {
    const s = run(createCluster(), 30);
    expect(readyPods(s)).toBe(3);
    expect(workingPods(s)).toBe(3);
  });

  it('a failed node still looks Ready until the grace period passes', () => {
    let s = failNode(createCluster(), 'n2');
    expect(workingPods(s)).toBe(2);
    expect(readyPods(s)).toBe(3);
    s = run(s, GRACE_SECONDS - 10);
    expect(node(s, 'n2').ready).toBe(true);
    s = tick(s);
    // NotReady exactly when the grace period (40 s) has passed, as the lesson text says (QA TV-015).
    expect(s.time).toBe(GRACE_SECONDS);
    expect(node(s, 'n2').ready).toBe(false);
    expect(readyPods(s)).toBe(2);
    expect(types(s)).toContain('nodeNotReady');
  });

  it('evicts and reschedules pods after the eviction timeout', () => {
    let s = run(failNode(createCluster(FAST_EVICTION_SECONDS), 'n2'), 50);
    expect(types(s)).not.toContain('podsEvicted');
    s = run(s, FAST_EVICTION_SECONDS);
    expect(types(s)).toEqual(expect.arrayContaining(['podsEvicted', 'podCreated', 'podScheduled']));
    expect(s.pods.find((p) => p.id === 'web-4')).toEqual({ id: 'web-4', node: 'n1', phase: 'running' });
    expect(s.pods.some((p) => p.id === 'web-2')).toBe(false);
    expect(workingPods(s)).toBe(3);
  });

  it('with the default timeout, recovery waits about five minutes', () => {
    let s = run(failNode(createCluster(), 'n2'), 300);
    expect(readyPods(s)).toBe(2);
    s = run(s, 60);
    expect(readyPods(s)).toBe(3);
  });

  it('a node that returns before eviction keeps its pods', () => {
    let s = run(failNode(createCluster(), 'n2'), 60);
    s = tick(restartNode(s, 'n2'));
    expect(node(s, 'n2').ready).toBe(true);
    expect(s.pods.find((p) => p.id === 'web-2')!.phase).toBe('running');
    expect(types(s)).toContain('nodeReady');
  });

  it('a node that returns after eviction comes back empty; pods are not moved back', () => {
    let s = run(failNode(createCluster(FAST_EVICTION_SECONDS), 'n2'), 100);
    s = run(restartNode(s, 'n2'), 20);
    expect(s.pods.filter((p) => p.node === 'n2')).toHaveLength(0);
    expect(readyPods(s)).toBe(3);
  });

  it('pods stay pending when no node has room, and schedule once one returns', () => {
    let s = createCluster(FAST_EVICTION_SECONDS);
    s = failNode(failNode(s, 'n2'), 'n3');
    s = run(s, 100);
    expect(s.pods.filter((p) => p.phase === 'pending')).toHaveLength(1);
    expect(types(s)).toContain('podPending');
    s = run(restartNode(s, 'n3'), 20);
    expect(s.pods.filter((p) => p.phase === 'pending')).toHaveLength(0);
    expect(readyPods(s)).toBe(3);
  });

  it('ignores invalid actions', () => {
    const s = createCluster();
    expect(restartNode(s, 'n1')).toBe(s);
    expect(failNode(s, 'zz')).toBe(s);
  });
});

describe('reconciliation actions', () => {
  it('a container crash is restarted in place: same pod, same node, no new pod', () => {
    const s = crashContainer(createCluster(), 'web-2');
    expect(s.pods.find((p) => p.id === 'web-2')).toMatchObject({ node: 'n2', phase: 'running', restarts: 1 });
    expect(s.pods).toHaveLength(3);
    expect(tick(s).events.some((e) => e.type === 'podCreated')).toBe(false);
  });
  it('a deleted pod is replaced by a new pod with a new name on the next reconciliation', () => {
    const s = tick(deletePod(createCluster(), 'web-2'));
    expect(s.pods.map((p) => p.id).sort()).toEqual(['web-1', 'web-3', 'web-4']);
    expect(s.events.map((e) => e.type)).toEqual(['podDeleted', 'podCreated', 'podScheduled']);
  });
  it('scaling beyond capacity leaves pods Pending', () => {
    const s = tick(setReplicas(createCluster(), 8));
    expect(s.pods.filter((p) => p.phase === 'pending')).toHaveLength(2);
    expect(freeSlots(s)).toBe(0);
  });
  it('scaling down removes pods immediately and clamps the range', () => {
    const s = setReplicas(createCluster(), 0);
    expect(s.replicas).toBe(1);
    expect(s.pods).toHaveLength(1);
  });
  it('a crash on a failed node does nothing: the kubelet there is gone too', () => {
    const s = failNode(createCluster(), 'n1');
    expect(crashContainer(s, 'web-1')).toBe(s);
  });
});
