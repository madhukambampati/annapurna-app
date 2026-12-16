/**
 * A small, deterministic Kubernetes cluster simulation (pure). It models the
 * parts learners need to reason about: the scheduler, ReplicaSet-style
 * reconciliation, rolling updates, image pull and crash failures, node
 * failure with eviction, cordon and drain. Time moves in ticks of 10
 * simulated seconds. Simplifications are listed in SIMPLIFICATIONS.
 */

export const TICK_SECONDS = 10;
/** Ticks a node must be NotReady before its pods are evicted (real default: 300 s). */
export const EVICTION_TICKS = 3;
export const MAX_EVENTS = 60;

export type ImageBehaviour = 'ok' | 'crash' | 'missing';
export type PodPhase = 'Pending' | 'ContainerCreating' | 'Running' | 'CrashLoopBackOff' | 'ImagePullBackOff' | 'Terminating' | 'Unknown';

export interface Node {
  name: string;
  ready: boolean;
  schedulable: boolean;
  /** CPU capacity in millicores. */
  cpu: number;
  notReadyTicks: number;
  /** Targets for deployments moved off this node during its current drain. */
  draining?: { name: string; replicas: number }[];
}

export interface Deployment {
  name: string;
  image: string;
  replicas: number;
  /** CPU request per pod, millicores. */
  cpu: number;
  /** Image of each revision, oldest first; the last one is current. */
  revisions: string[];
}

export interface Pod {
  name: string;
  owner: string;
  image: string;
  node: string | null;
  phase: PodPhase;
  restarts: number;
  createdTick: number;
  /** Ticks left before a Terminating pod disappears. */
  terminatingTicks?: number;
}

export interface ClusterEvent {
  tick: number;
  type: 'Normal' | 'Warning';
  reason: string;
  object: string;
  message: string;
}

export interface Cluster {
  tick: number;
  seq: number;
  nodes: Node[];
  deployments: Deployment[];
  pods: Pod[];
  events: ClusterEvent[];
  /** What happens when a container starts from each image. Unknown images behave as missing. */
  images: Record<string, ImageBehaviour>;
  /** Things the learner did, for lab task checks (e.g. "delete-pod", "undo"). */
  actions: string[];
}

export const SIMPLIFICATIONS = [
  'One namespace, one container per pod and CPU as the only resource.',
  `Time moves in ${TICK_SECONDS}-second steps; eviction happens after ${EVICTION_TICKS * TICK_SECONDS} s instead of the default 300 s so you can watch it.`,
  'Pods on a failed node are removed at eviction instead of staying in Terminating until the node returns.',
  'Rolling updates use maxSurge 1 and maxUnavailable 0, and there are no readiness probes or Services.',
];

/* ---------- helpers ---------- */

const live = (p: Pod) => p.phase !== 'Terminating';
const isReady = (p: Pod) => p.phase === 'Running';
export const findNode = (c: Cluster, name: string) => c.nodes.find((n) => n.name === name);
export const findDeployment = (c: Cluster, name: string) => c.deployments.find((d) => d.name === name);
export const findPod = (c: Cluster, name: string) => c.pods.find((p) => p.name === name);
export const podsOf = (c: Cluster, owner: string) => c.pods.filter((p) => p.owner === owner);
export const readyCount = (c: Cluster, d: Deployment) => podsOf(c, d.name).filter((p) => isReady(p) && p.image === d.image).length;
export const usedCpu = (c: Cluster, node: string) =>
  c.pods.filter((p) => p.node === node && live(p)).reduce((sum, p) => sum + (findDeployment(c, p.owner)?.cpu ?? 0), 0);

const SUFFIX = 'bcdfghjklmnpqrstvwxz2456789';
/** Deterministic, kubectl-looking pod suffix. */
function suffix(n: number): string {
  let x = (n * 2654435761) >>> 0;
  let s = '';
  for (let i = 0; i < 5; i++) {
    s += SUFFIX[x % SUFFIX.length];
    x = Math.floor(x / SUFFIX.length) + 7 * (i + 1);
  }
  return s;
}

function event(c: Cluster, type: ClusterEvent['type'], reason: string, object: string, message: string): Cluster {
  return { ...c, events: [...c.events, { tick: c.tick, type, reason, object, message }].slice(-MAX_EVENTS) };
}

export function age(c: Cluster, createdTick: number): string {
  const s = (c.tick - createdTick) * TICK_SECONDS;
  return s < 120 ? `${s}s` : `${Math.floor(s / 60)}m`;
}

/* ---------- setup ---------- */

export interface ClusterSetup {
  nodes: { name: string; cpu: number }[];
  deployments: { name: string; image: string; replicas: number; cpu: number }[];
  images: Record<string, ImageBehaviour>;
}

/** Create a cluster and let it settle so every pod is running. */
export function createCluster(setup: ClusterSetup): Cluster {
  let c: Cluster = {
    tick: 0,
    seq: 0,
    nodes: setup.nodes.map((n) => ({ ...n, ready: true, schedulable: true, notReadyTicks: 0 })),
    deployments: setup.deployments.map((d) => ({ ...d, revisions: [d.image] })),
    pods: [],
    events: [],
    images: setup.images,
    actions: [],
  };
  c = advance(c, 3);
  return { ...c, events: [], actions: [] };
}

/* ---------- the control loop ---------- */

export function advance(c: Cluster, ticks = 1): Cluster {
  let s = c;
  for (let i = 0; i < ticks; i++) s = step(s);
  return s;
}

function step(c0: Cluster): Cluster {
  let c: Cluster = { ...c0, tick: c0.tick + 1 };
  c = nodeLifecycle(c);
  c = containerLifecycle(c);
  for (const d of c.deployments) c = reconcile(c, d);
  c = schedule(c);
  return c;
}

/** Node controller: count NotReady time, mark pods Unknown, evict after EVICTION_TICKS. */
function nodeLifecycle(c: Cluster): Cluster {
  let s = c;
  for (const n of s.nodes) {
    if (n.ready) continue;
    const ticks = n.notReadyTicks + 1;
    s = { ...s, nodes: s.nodes.map((x) => (x.name === n.name ? { ...x, notReadyTicks: ticks } : x)) };
    const onNode = s.pods.filter((p) => p.node === n.name && live(p));
    if (ticks >= EVICTION_TICKS && onNode.length) {
      s = { ...s, pods: s.pods.filter((p) => !(p.node === n.name)) };
      for (const p of onNode) s = event(s, 'Warning', 'TaintManagerEviction', `pod/${p.name}`, `Marking for deletion: node ${n.name} has been unreachable for ${ticks * TICK_SECONDS}s`);
    } else {
      s = { ...s, pods: s.pods.map((p) => (p.node === n.name && live(p) ? { ...p, phase: 'Unknown' } : p)) };
    }
  }
  return s;
}

/** Kubelet: start containers, crash-loop, fail image pulls, finish termination. */
function containerLifecycle(c: Cluster): Cluster {
  let s = c;
  const pods: Pod[] = [];
  for (const p of s.pods) {
    if (p.phase === 'Terminating') {
      const left = (p.terminatingTicks ?? 1) - 1;
      if (left > 0) pods.push({ ...p, terminatingTicks: left });
      continue;
    }
    const node = p.node ? findNode(s, p.node) : undefined;
    if (!node || !node.ready) {
      pods.push(p);
      continue;
    }
    const behaviour = s.images[p.image] ?? 'missing';
    if (p.phase === 'ContainerCreating' || p.phase === 'ImagePullBackOff' || p.phase === 'CrashLoopBackOff' || p.phase === 'Unknown') {
      if (behaviour === 'ok') {
        s = event(s, 'Normal', 'Started', `pod/${p.name}`, `Started container ${p.owner}`);
        pods.push({ ...p, phase: 'Running' });
      } else if (behaviour === 'missing') {
        if (p.phase !== 'ImagePullBackOff') s = event(s, 'Warning', 'Failed', `pod/${p.name}`, `Failed to pull image "${p.image}": manifest unknown`);
        pods.push({ ...p, phase: 'ImagePullBackOff' });
      } else {
        if (p.phase !== 'CrashLoopBackOff') s = event(s, 'Warning', 'BackOff', `pod/${p.name}`, `Back-off restarting failed container ${p.owner}`);
        pods.push({ ...p, phase: 'CrashLoopBackOff', restarts: p.restarts + 1 });
      }
      continue;
    }
    pods.push(p);
  }
  return { ...s, pods };
}

function newPod(c: Cluster, d: Deployment): Cluster {
  const seq = c.seq + 1;
  const name = `${d.name}-${hashOf(d.image)}-${suffix(seq)}`;
  const pod: Pod = { name, owner: d.name, image: d.image, node: null, phase: 'Pending', restarts: 0, createdTick: c.tick };
  return event({ ...c, seq, pods: [...c.pods, pod] }, 'Normal', 'SuccessfulCreate', `replicaset/${d.name}-${hashOf(d.image)}`, `Created pod: ${name}`);
}

/** A stable short hash of the image, like a ReplicaSet's pod-template-hash. */
export function hashOf(text: string): string {
  let h = 5381;
  for (const ch of text) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return h.toString(36).slice(-6).padStart(6, 'x').replace(/[aeiou0-1]/g, 'z').slice(0, 6);
}

function terminate(c: Cluster, pod: Pod, reason: string): Cluster {
  return event({ ...c, pods: c.pods.map((p) => (p.name === pod.name ? { ...p, phase: 'Terminating', terminatingTicks: 1 } : p)) }, 'Normal', 'Killing', `pod/${pod.name}`, reason);
}

/** Deployment + ReplicaSet controllers, with a maxSurge 1 / maxUnavailable 0 rolling update. */
function reconcile(c: Cluster, d0: Deployment): Cluster {
  let s = c;
  const d = findDeployment(s, d0.name)!;
  const mine = podsOf(s, d.name).filter(live);
  const fresh = mine.filter((p) => p.image === d.image);
  const old = mine.filter((p) => p.image !== d.image);
  const surge = old.length > 0 ? 1 : 0;
  const toCreate = Math.max(0, Math.min(d.replicas - fresh.length, d.replicas + surge - mine.length));
  for (let i = 0; i < toCreate; i++) s = newPod(s, d);
  // Scale down: remove extra new pods, least healthy first.
  if (fresh.length > d.replicas) {
    const rank = (p: Pod) => (p.phase === 'Running' ? 2 : p.phase === 'Unknown' ? 1 : 0);
    const extra = [...fresh].sort((a, b) => rank(a) - rank(b) || b.createdTick - a.createdTick).slice(0, fresh.length - d.replicas);
    for (const p of extra) s = terminate(s, p, `Stopping container ${d.name} (scaled down)`);
  }
  // Rolling update: retire one old pod per ready new pod beyond what is needed.
  const readyFresh = fresh.filter(isReady).length;
  const readyOld = old.filter(isReady).length;
  if (old.length > 0) {
    // Old pods that are not serving (pending, crashing) can go as soon as there is a replacement.
    const notServing = old.filter((p) => !isReady(p));
    const victim = readyFresh + readyOld > d.replicas ? old.find(isReady) : notServing.length && fresh.length ? notServing[0] : undefined;
    if (victim) s = terminate(s, victim, `Stopping container ${d.name} (rolling update)`);
  }
  return s;
}

/** Scheduler: place Pending pods on the ready, schedulable node with the most free CPU. */
function schedule(c: Cluster): Cluster {
  let s = c;
  for (const p of s.pods.filter((x) => x.phase === 'Pending' && x.node === null)) {
    const need = findDeployment(s, p.owner)?.cpu ?? 0;
    const reasons: string[] = [];
    const candidates = s.nodes
      .filter((n) => {
        if (!n.ready) return reasons.push('node(s) had untolerated taint {node.kubernetes.io/unreachable}'), false;
        if (!n.schedulable) return reasons.push('node(s) were unschedulable'), false;
        if (n.cpu - usedCpu(s, n.name) < need) return reasons.push('Insufficient cpu'), false;
        return true;
      })
      .sort((a, b) => b.cpu - usedCpu(s, b.name) - (a.cpu - usedCpu(s, a.name)) || a.name.localeCompare(b.name));
    const target = candidates[0];
    if (!target) {
      const counts = reasons.reduce<Record<string, number>>((m, r) => ((m[r] = (m[r] ?? 0) + 1), m), {});
      const detail = Object.entries(counts).map(([r, n]) => `${n} ${r}`).join(', ');
      const last = s.events[s.events.length - 1];
      const msg = `0/${s.nodes.length} nodes are available: ${detail}.`;
      if (!(last && last.object === `pod/${p.name}` && last.message === msg)) s = event(s, 'Warning', 'FailedScheduling', `pod/${p.name}`, msg);
      continue;
    }
    s = { ...s, pods: s.pods.map((x) => (x.name === p.name ? { ...x, node: target.name, phase: 'ContainerCreating' } : x)) };
    s = event(s, 'Normal', 'Scheduled', `pod/${p.name}`, `Successfully assigned default/${p.name} to ${target.name}`);
  }
  return s;
}

/* ---------- actions (what kubectl and the lab buttons do) ---------- */

const act = (c: Cluster, action: string): Cluster => ({ ...c, actions: [...c.actions, action].slice(-200) });

export function deletePod(c: Cluster, name: string): Cluster {
  const p = findPod(c, name)!;
  return act(terminate(c, p, `Stopping container ${p.owner} (deleted by user)`), 'delete-pod');
}

export function scaleDeployment(c: Cluster, name: string, replicas: number): Cluster {
  const s = { ...c, deployments: c.deployments.map((d) => (d.name === name ? { ...d, replicas } : d)) };
  return act(event(s, 'Normal', 'ScalingReplicaSet', `deployment/${name}`, `Scaled to ${replicas} replicas`), `scale:${replicas}`);
}

export function setImage(c: Cluster, name: string, image: string): Cluster {
  const d = findDeployment(c, name)!;
  if (d.image === image) return c;
  const s = { ...c, deployments: c.deployments.map((x) => (x.name === name ? { ...x, image, revisions: [...x.revisions, image] } : x)) };
  return act(event(s, 'Normal', 'ScalingReplicaSet', `deployment/${name}`, `Rolling update to ${image}`), `set-image:${image}`);
}

/** Roll back to the previous revision. Returns null when there is none. */
export function rollbackDeployment(c: Cluster, name: string): Cluster | null {
  const d = findDeployment(c, name)!;
  if (d.revisions.length < 2) return null;
  const prev = d.revisions[d.revisions.length - 2]!;
  const s = { ...c, deployments: c.deployments.map((x) => (x.name === name ? { ...x, image: prev, revisions: [...x.revisions, prev] } : x)) };
  return act(event(s, 'Normal', 'DeploymentRollback', `deployment/${name}`, `Rolled back to ${prev}`), 'undo');
}

export function setSchedulable(c: Cluster, node: string, schedulable: boolean): Cluster {
  // Take evidence *before* reopening this worker. A pending pod placed back on
  // this node after uncordoning cannot prove the other nodes could cover it.
  const worker = findNode(c, node);
  let s = c;
  if (schedulable && worker?.draining) {
    for (const { name, replicas } of worker.draining) {
      const moved = worker.ready && (findDeployment(c, name)?.replicas ?? 0) >= replicas &&
        isHealthy(c, name) && podsOf(c, name).every(p => p.node !== node);
      s = act(s, moved ? `drain-verified:${name}` : `drain-incomplete:${name}`);
    }
  }
  s = { ...s, nodes: s.nodes.map(n => n.name === node ? { ...n, schedulable, draining: schedulable ? undefined : n.draining } : n) };
  return act(event(s, 'Normal', schedulable ? 'NodeSchedulable' : 'NodeNotSchedulable', `node/${node}`, `Node ${node} status is now: ${schedulable ? 'NodeSchedulable' : 'NodeNotSchedulable'}`), schedulable ? `uncordon:${node}` : `cordon:${node}`);
}

/** Cordon, then evict every pod on the node so controllers recreate them elsewhere. */
export function drainNode(c: Cluster, node: string): Cluster {
  let s = setSchedulable(c, node, false);
  const evicted = s.pods.filter(x => x.node === node && live(x));
  const draining = c.deployments
    .filter(d => d.replicas > 0 && evicted.some(p => p.owner === d.name))
    .map(({ name, replicas }) => ({ name, replicas }));
  if (draining.length) {
    s = { ...s, nodes: s.nodes.map(n => n.name === node && n.ready ? { ...n, draining } : n) };
  }
  for (const p of evicted) s = terminate(s, p, `Evicted: draining node ${node}`);
  return act(s, `drain:${node}`);
}

export function failNode(c: Cluster, node: string): Cluster {
  const s = { ...c, nodes: c.nodes.map((n) => (n.name === node ? { ...n, ready: false, notReadyTicks: 0 } : n)) };
  return act(event(s, 'Warning', 'NodeNotReady', `node/${node}`, `Node ${node} status is now: NodeNotReady (kubelet stopped posting status)`), `fail:${node}`);
}

export function recoverNode(c: Cluster, node: string): Cluster {
  const s = { ...c, nodes: c.nodes.map((n) => (n.name === node ? { ...n, ready: true, notReadyTicks: 0 } : n)) };
  return act(event(s, 'Normal', 'NodeReady', `node/${node}`, `Node ${node} status is now: NodeReady`), `recover:${node}`);
}

/** Lab helper: true when the deployment runs exactly its replicas, all ready on the current image, none on bad nodes. */
export function isHealthy(c: Cluster, name: string): boolean {
  const d = findDeployment(c, name);
  if (!d) return false;
  const pods = podsOf(c, name);
  return pods.length === d.replicas && pods.every((p) => p.phase === 'Running' && p.image === d.image && !!p.node && !!findNode(c, p.node)?.ready);
}
