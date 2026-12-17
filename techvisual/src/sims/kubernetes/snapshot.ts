import { storage, STORAGE_KEYS } from '../../lib/storage';
import type { TerminalState } from '../../platform/terminal/terminal';
import { boundedTerminal, count, list, record, text, validTerminal } from '../shared/session';
import { MAX_EVENTS, type Cluster, type PodPhase } from './cluster';
import type { ListedResource } from './kubectl';
import { LAB_IMAGES } from './lab';

export interface ClusterFrame {
  cluster: Cluster;
  term: TerminalState;
  listed: ReadonlySet<ListedResource>;
}

const MAX_RECORD = 384 * 1024;
const MAX_REVISIONS = 512;
const phases: readonly PodPhase[] = ['Pending', 'ContainerCreating', 'Running', 'CrashLoopBackOff', 'ImagePullBackOff', 'Terminating', 'Unknown'];
const inRange = (v: unknown, max = 1_000_000_000): v is number => count(v) && v <= max;
const image = (v: unknown) => typeof v === 'string' && /^[a-z0-9./:_-]{3,120}$/.test(v);
const worker = (v: unknown) => typeof v === 'string' && /^worker-[123]$/.test(v);

// Only this lab's three workers, web deployment and the image behaviours
// shipped with the lab can enter the simulation. Never replay stored input.
function validCluster(c: unknown): c is Cluster {
  if (!record(c) || !inRange(c.tick) || !inRange(c.seq) || JSON.stringify(c.images) !== JSON.stringify(LAB_IMAGES)) return false;
  const tick = c.tick;
  if (!Array.isArray(c.nodes) || c.nodes.length !== 3 ||
      !c.nodes.every((n, i) => record(n) && n.name === 'worker-' + (i + 1) && n.cpu === 1000 &&
        typeof n.ready === 'boolean' && typeof n.schedulable === 'boolean' && inRange(n.notReadyTicks, tick) &&
        (n.draining === undefined || (!n.schedulable && Array.isArray(n.draining) && n.draining.length === 1 &&
          record(n.draining[0]) && n.draining[0].name === 'web' && inRange(n.draining[0].replicas, 20))))) return false;

  if (!Array.isArray(c.deployments) || c.deployments.length !== 1) return false;
  const d: unknown = c.deployments[0];
  if (!record(d) || d.name !== 'web' || d.cpu !== 250 || !inRange(d.replicas, 20) ||
      !Array.isArray(d.revisions) || d.revisions.length < 1 || d.revisions.length > MAX_REVISIONS ||
      !d.revisions.every(image) || d.revisions.at(-1) !== d.image) return false;

  // A rolling update can briefly have a surge pod and terminating pods.
  if (!Array.isArray(c.pods) || c.pods.length > 42 ||
      !c.pods.every(p => record(p) && typeof p.name === 'string' && /^web-[a-z0-9]{6}-[a-z0-9]{5}$/.test(p.name) &&
        p.owner === 'web' && image(p.image) && phases.some(phase => p.phase === phase) &&
        (p.node === null ? p.phase === 'Pending' || p.phase === 'Terminating' : worker(p.node)) &&
        inRange(p.createdTick, tick) && inRange(p.restarts, tick) &&
        (p.phase === 'Terminating' ? p.terminatingTicks === 1 : p.terminatingTicks === undefined)) ||
      new Set(c.pods.map(p => p.name)).size !== c.pods.length) return false;

  return list(c.events, MAX_EVENTS, e => record(e) && inRange(e.tick, tick) && (e.type === 'Normal' || e.type === 'Warning') &&
      text(e.reason) && text(e.object) && text(e.message, 512)) && list(c.actions, 200, a => text(a));
}

export function loadCluster(): (ClusterFrame & { auto: boolean }) | 'invalid' | undefined {
  const raw = storage.get(STORAGE_KEYS.kubernetes);
  if (raw === null) return;
  if (raw.length > MAX_RECORD) return 'invalid';
  try {
    const data: unknown = JSON.parse(raw);
    if (record(data) && data.version === 1 && typeof data.auto === 'boolean' && validCluster(data.cluster) &&
        validTerminal(data.term) && Array.isArray(data.listed) && data.listed.length <= 2 &&
        data.listed.every(item => item === 'pods' || item === 'nodes')) {
      return { cluster: data.cluster, term: data.term, auto: data.auto, listed: new Set(data.listed) };
    }
  } catch { /* Keep the unreadable record until a deliberate action. */ }
  return 'invalid';
}

export function saveCluster(frame: ClusterFrame, auto: boolean): boolean {
  const deployments = frame.cluster.deployments.map(d => ({ ...d, revisions: d.revisions.slice(-MAX_REVISIONS) }));
  try {
    const raw = JSON.stringify({
      version: 1, auto, cluster: { ...frame.cluster, deployments }, term: boundedTerminal(frame.term), listed: [...frame.listed],
    });
    return raw.length <= MAX_RECORD && storage.set(STORAGE_KEYS.kubernetes, raw);
  } catch { return false; }
}

export const hasSavedCluster = () => storage.get(STORAGE_KEYS.kubernetes) !== null;
export const clearCluster = () => storage.remove(STORAGE_KEYS.kubernetes);
