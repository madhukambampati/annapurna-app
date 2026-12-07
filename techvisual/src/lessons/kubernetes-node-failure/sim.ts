/**
 * Kubernetes node-failure simulations. Simplified models for learning: real
 * clusters have more controllers, configurable timeouts and scheduling rules.
 */

/* ------------------------------------------------------------------ */
/* Experiment: where pods land, and what one node failure costs        */
/* ------------------------------------------------------------------ */

export interface PlacementInput {
  nodes: number;
  replicas: number;
  /** Maximum pods each node can hold (stands in for CPU/memory capacity). */
  podsPerNode: number;
  /** Spread pods across nodes (like topology spread constraints / anti-affinity). */
  spread: boolean;
}

export const PLACEMENT_LIMITS = {
  nodes: { min: 2, max: 6, step: 1 },
  replicas: { min: 1, max: 12, step: 1 },
  podsPerNode: { min: 1, max: 6, step: 1 },
} as const;

export interface PlacementResult {
  /** Pods on each node. */
  perNode: number[];
  /** Pods that did not fit anywhere (Pending). */
  pending: number;
  /** Index of the node whose failure loses the most pods. */
  worstNode: number;
  lostOnFailure: number;
  /** Lost pods that fit on the remaining nodes. */
  replaceable: number;
  /** Ready share right after the failure, before replacements run. */
  availableDuring: number;
  /** Ready share once replacements are scheduled. */
  availableAfter: number;
}

export function placePods({ nodes, replicas, podsPerNode, spread }: PlacementInput): PlacementResult {
  const perNode = Array.from({ length: nodes }, () => 0);
  let pending = 0;
  for (let i = 0; i < replicas; i++) {
    let target = -1;
    for (let n = 0; n < nodes; n++) {
      if (perNode[n]! >= podsPerNode) continue;
      if (target === -1) target = n;
      // Spread: fewest pods first. Packed: first node with room.
      if (spread && perNode[n]! < perNode[target]!) target = n;
      if (!spread) break;
    }
    if (target === -1) pending++;
    else perNode[target]! += 1;
  }
  const worstNode = perNode.indexOf(Math.max(...perNode));
  const lostOnFailure = perNode[worstNode]!;
  const freeElsewhere = perNode.reduce((free, count, n) => (n === worstNode ? free : free + podsPerNode - count), 0);
  const replaceable = Math.min(lostOnFailure, freeElsewhere);
  const placed = replicas - pending;
  const share = (n: number) => (replicas === 0 ? 1 : n / replicas);
  return {
    perNode,
    pending,
    worstNode,
    lostOnFailure,
    replaceable,
    availableDuring: share(placed - lostOnFailure),
    availableAfter: share(placed - lostOnFailure + replaceable),
  };
}

/* ------------------------------------------------------------------ */
/* Break the system: node failure, detection, eviction, rescheduling   */
/* ------------------------------------------------------------------ */

/** Each simulation step is 10 seconds. */
export const TICK_SECONDS = 10;
/** Missing heartbeats for this long marks a node NotReady (in this model), matching the text. */
export const GRACE_SECONDS = 40;
/** Kubernetes' long-standing default wait before evicting pods from a NotReady node. */
export const DEFAULT_EVICTION_SECONDS = 300;
export const FAST_EVICTION_SECONDS = 30;
export const NODE_CAPACITY = 2;
export const MAX_CLUSTER_EVENTS = 10;

export interface ClusterNode {
  id: string;
  /** Whether the machine is actually working. */
  up: boolean;
  /** Whether the control plane considers it Ready. */
  ready: boolean;
  lastHeartbeat: number;
  notReadySince?: number;
}

export type PodPhase = 'running' | 'unknown' | 'pending';

export interface Pod {
  id: string;
  node: string | null;
  phase: PodPhase;
  /** Container restarts done by the kubelet in place (same pod, same node). */
  restarts?: number;
}

export type ClusterEventType =
  | 'nodeFailed'
  | 'nodeRestarted'
  | 'nodeNotReady'
  | 'nodeReady'
  | 'podsEvicted'
  | 'podCreated'
  | 'podScheduled'
  | 'podPending'
  | 'podDeleted'
  | 'containerRestarted'
  | 'scaled';

export interface ClusterEvent {
  time: number;
  type: ClusterEventType;
  node?: string;
  pod?: string;
  count?: number;
}

export interface ClusterState {
  time: number;
  evictionSeconds: number;
  nodes: ClusterNode[];
  pods: Pod[];
  replicas: number;
  nextPod: number;
  events: ClusterEvent[];
}

export function createCluster(evictionSeconds = DEFAULT_EVICTION_SECONDS): ClusterState {
  const nodes = ['n1', 'n2', 'n3'].map((id) => ({ id, up: true, ready: true, lastHeartbeat: 0 }));
  const pods: Pod[] = nodes.map((n, i) => ({ id: `web-${i + 1}`, node: n.id, phase: 'running' }));
  return { time: 0, evictionSeconds, nodes, pods, replicas: 3, nextPod: 4, events: [] };
}

const addEvents = (s: ClusterState, more: ClusterEvent[]) => [...s.events, ...more].slice(-MAX_CLUSTER_EVENTS);

export function failNode(s: ClusterState, id: string): ClusterState {
  const n = s.nodes.find((x) => x.id === id);
  if (!n || !n.up) return s;
  return {
    ...s,
    nodes: s.nodes.map((x) => (x.id === id ? { ...x, up: false } : x)),
    events: addEvents(s, [{ time: s.time, type: 'nodeFailed', node: id }]),
  };
}

export function restartNode(s: ClusterState, id: string): ClusterState {
  const n = s.nodes.find((x) => x.id === id);
  if (!n || n.up) return s;
  return {
    ...s,
    nodes: s.nodes.map((x) => (x.id === id ? { ...x, up: true } : x)),
    events: addEvents(s, [{ time: s.time, type: 'nodeRestarted', node: id }]),
  };
}

export const setEvictionSeconds = (s: ClusterState, seconds: number): ClusterState => ({ ...s, evictionSeconds: seconds });

/** Pods Kubernetes counts as ready (it can't see a failure until the node is NotReady). */
export const readyPods = (s: ClusterState) => s.pods.filter((p) => p.phase === 'running').length;

/** Pods that can really serve requests: running on a machine that is up. */
export const workingPods = (s: ClusterState) =>
  s.pods.filter((p) => p.phase === 'running' && s.nodes.find((n) => n.id === p.node)?.up).length;

export function tick(s: ClusterState): ClusterState {
  const time = s.time + TICK_SECONDS;
  const events: ClusterEvent[] = [];
  let pods = s.pods.map((p) => ({ ...p }));
  let nextPod = s.nextPod;

  // 1. Heartbeats and node status.
  const nodes = s.nodes.map((n) => {
    if (n.up) {
      if (!n.ready) {
        events.push({ time, type: 'nodeReady', node: n.id });
        pods = pods.map((p) => (p.node === n.id && p.phase === 'unknown' ? { ...p, phase: 'running' } : p));
      }
      return { id: n.id, up: true, ready: true, lastHeartbeat: time };
    }
    if (n.ready && time - n.lastHeartbeat >= GRACE_SECONDS) {
      events.push({ time, type: 'nodeNotReady', node: n.id });
      pods = pods.map((p) => (p.node === n.id ? { ...p, phase: 'unknown' } : p));
      return { ...n, ready: false, notReadySince: time };
    }
    return n;
  });

  // 2. Eviction from nodes that stayed NotReady too long; the ReplicaSet replaces them.
  for (const n of nodes) {
    if (n.ready || n.notReadySince === undefined || time - n.notReadySince < s.evictionSeconds) continue;
    const evicted = pods.filter((p) => p.node === n.id);
    if (evicted.length === 0) continue;
    pods = pods.filter((p) => p.node !== n.id);
    events.push({ time, type: 'podsEvicted', node: n.id, count: evicted.length });
  }
  while (pods.length < s.replicas) {
    const id = `web-${nextPod++}`;
    pods.push({ id, node: null, phase: 'pending' });
    events.push({ time, type: 'podCreated', pod: id });
  }

  // 3. Scheduler: place pending pods on Ready nodes with room, fewest pods first.
  pods = pods.map((p) => {
    if (p.phase !== 'pending') return p;
    const candidates = nodes
      .filter((n) => n.ready)
      .map((n) => ({ id: n.id, count: pods.filter((q) => q.node === n.id).length }))
      .filter((c) => c.count < NODE_CAPACITY)
      .sort((a, b) => a.count - b.count);
    const target = candidates[0];
    if (!target) {
      if (!s.pods.some((q) => q.id === p.id)) events.push({ time, type: 'podPending', pod: p.id });
      return p;
    }
    const placed: Pod = { ...p, node: target.id, phase: 'running' };
    pods = pods.map((q) => (q.id === p.id ? placed : q));
    events.push({ time, type: 'podScheduled', pod: p.id, node: target.id });
    return placed;
  });

  return { ...s, time, nodes, pods, nextPod, events: addEvents(s, events) };
}

/* ------------------------------------------------------------------ */
/* Reconciliation actions: desired count, pod deletion, container crash */
/* ------------------------------------------------------------------ */

export const MIN_REPLICAS = 1;
export const MAX_REPLICAS = 8;

/**
 * A container crashes inside a running pod. The kubelet on that node restarts
 * the container in place: same pod name, same node, restart count + 1. No new
 * pod is created and the scheduler is not involved.
 */
export function crashContainer(s: ClusterState, podId: string): ClusterState {
  const pod = s.pods.find((p) => p.id === podId);
  const node = s.nodes.find((n) => n.id === pod?.node);
  if (!pod || pod.phase !== 'running' || !node?.up) return s;
  return {
    ...s,
    pods: s.pods.map((p) => (p.id === podId ? { ...p, restarts: (p.restarts ?? 0) + 1 } : p)),
    events: addEvents(s, [{ time: s.time, type: 'containerRestarted', pod: podId, node: node.id }]),
  };
}

/**
 * Someone deletes a pod (kubectl delete pod). It is gone for good; on the next
 * reconciliation the ReplicaSet sees fewer pods than desired, creates a new pod
 * with a new name, and the scheduler places it.
 */
export function deletePod(s: ClusterState, podId: string): ClusterState {
  if (!s.pods.some((p) => p.id === podId)) return s;
  return {
    ...s,
    pods: s.pods.filter((p) => p.id !== podId),
    events: addEvents(s, [{ time: s.time, type: 'podDeleted', pod: podId }]),
  };
}

/** Change the desired replica count. Scaling down removes pods now (pending ones first); scaling up creates pods on the next tick. */
export function setReplicas(s: ClusterState, replicas: number): ClusterState {
  const n = Math.max(MIN_REPLICAS, Math.min(MAX_REPLICAS, Math.round(replicas)));
  if (n === s.replicas) return s;
  let pods = s.pods;
  if (pods.length > n) {
    const order = [...pods].sort((a, b) => Number(b.phase === 'pending') - Number(a.phase === 'pending') || Number(b.id.slice(4)) - Number(a.id.slice(4)));
    const remove = new Set(order.slice(0, pods.length - n).map((p) => p.id));
    pods = pods.filter((p) => !remove.has(p.id));
  }
  return { ...s, replicas: n, pods, events: addEvents(s, [{ time: s.time, type: 'scaled', count: n }]) };
}

/** Free pod slots on Ready nodes (NODE_CAPACITY stands in for CPU and memory). */
export const freeSlots = (s: ClusterState) =>
  s.nodes.filter((n) => n.ready).reduce((free, n) => free + NODE_CAPACITY - s.pods.filter((p) => p.node === n.id).length, 0);
