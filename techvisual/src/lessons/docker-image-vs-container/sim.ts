/**
 * Docker image vs container simulations. Simplified models for learning —
 * real storage drivers, caching and restart behaviour have more detail.
 */

/* ------------------------------------------------------------------ */
/* Experiment: shared image layers, and what a rebuild reuses          */
/* ------------------------------------------------------------------ */

export interface DiskInput {
  containers: number;
  imageMb: number;
  /** Data each container writes into its own writable layer. */
  writeMb: number;
}

export const DISK_LIMITS = {
  containers: { min: 1, max: 10, step: 1 },
  imageMb: { min: 100, max: 1000, step: 50 },
  writeMb: { min: 0, max: 200, step: 10 },
} as const;

export interface DiskResult {
  /** Image layers, stored once and shared read-only by every container. */
  sharedMb: number;
  /** Sum of every container's writable layer. */
  writableMb: number;
  totalMb: number;
  /** What it would take if every container had its own full copy. */
  fullCopiesMb: number;
  savedMb: number;
}

export function diskUsage({ containers, imageMb, writeMb }: DiskInput): DiskResult {
  const n = Math.max(0, Math.round(containers));
  const sharedMb = n > 0 ? imageMb : 0;
  const writableMb = n * writeMb;
  const totalMb = sharedMb + writableMb;
  const fullCopiesMb = n * (imageMb + writeMb);
  return { sharedMb, writableMb, totalMb, fullCopiesMb, savedMb: fullCopiesMb - totalMb };
}

/** Layers in the example Dockerfile, in build order. */
export const LAYERS = ['base', 'deps', 'code'] as const;
export type LayerId = (typeof LAYERS)[number];
export type Change = 'none' | LayerId;

export interface LayerResult {
  id: LayerId;
  status: 'cached' | 'rebuilt';
}

/**
 * Docker reuses a cached layer only if that instruction and every layer
 * before it are unchanged. Once one layer changes, it and all later layers
 * are rebuilt.
 */
export function rebuild(change: Change): LayerResult[] {
  const from = change === 'none' ? LAYERS.length : LAYERS.indexOf(change);
  return LAYERS.map((id, i) => ({ id, status: i >= from ? 'rebuilt' : 'cached' }));
}

/* ------------------------------------------------------------------ */
/* Break the system: container lifecycle, crashes and lost data        */
/* ------------------------------------------------------------------ */

export type ContainerStatus = 'running' | 'exited';

export interface Container {
  id: string;
  status: ContainerStatus;
  /** Files in this container's own writable layer. */
  files: number;
  /** Whether this container was created with the data volume mounted. */
  usesVolume: boolean;
  restarts: number;
}

export type LifecycleEventType =
  | 'created'
  | 'wroteLayer'
  | 'wroteVolume'
  | 'crashed'
  | 'started'
  | 'autoRestarted'
  | 'removed';

export interface LifecycleEvent {
  type: LifecycleEventType;
  container: string;
  /** Files lost on removal, or files visible on the volume at creation. */
  count?: number;
}

export interface LifecycleState {
  containers: Container[];
  /** Files on the named volume; it outlives any container. */
  volumeFiles: number;
  /** Mount the volume in containers created from now on. */
  mountVolume: boolean;
  restartPolicy: boolean;
  nextNumber: number;
  events: LifecycleEvent[];
}

export const MAX_CONTAINERS = 3;
export const MAX_LIFECYCLE_EVENTS = 8;

export function createLifecycle(): LifecycleState {
  return run({ containers: [], volumeFiles: 0, mountVolume: false, restartPolicy: false, nextNumber: 1, events: [] });
}

const log = (s: LifecycleState, e: LifecycleEvent): LifecycleEvent[] => [...s.events, e].slice(-MAX_LIFECYCLE_EVENTS);
const patch = (s: LifecycleState, id: string, change: Partial<Container>) =>
  s.containers.map((c) => (c.id === id ? { ...c, ...change } : c));

/** docker run: a new container from the (unchanged) image. */
export function run(s: LifecycleState): LifecycleState {
  if (s.containers.length >= MAX_CONTAINERS) return s;
  const id = `web-${s.nextNumber}`;
  const c: Container = { id, status: 'running', files: 0, usesVolume: s.mountVolume, restarts: 0 };
  return {
    ...s,
    containers: [...s.containers, c],
    nextNumber: s.nextNumber + 1,
    events: log(s, c.usesVolume ? { type: 'created', container: id, count: s.volumeFiles } : { type: 'created', container: id }),
  };
}

export function writeFile(s: LifecycleState, id: string): LifecycleState {
  const c = s.containers.find((x) => x.id === id);
  if (!c || c.status !== 'running') return s;
  if (c.usesVolume) return { ...s, volumeFiles: s.volumeFiles + 1, events: log(s, { type: 'wroteVolume', container: id }) };
  return { ...s, containers: patch(s, id, { files: c.files + 1 }), events: log(s, { type: 'wroteLayer', container: id }) };
}

/** The main process exits with an error. The container stops but still exists, with its files. */
export function crash(s: LifecycleState, id: string): LifecycleState {
  const c = s.containers.find((x) => x.id === id);
  if (!c || c.status !== 'running') return s;
  return { ...s, containers: patch(s, id, { status: 'exited' }), events: log(s, { type: 'crashed', container: id }) };
}

/** docker start: the same container runs again; its writable layer is kept. */
export function start(s: LifecycleState, id: string): LifecycleState {
  const c = s.containers.find((x) => x.id === id);
  if (!c || c.status !== 'exited') return s;
  return { ...s, containers: patch(s, id, { status: 'running' }), events: log(s, { type: 'started', container: id }) };
}

/** docker rm: the container and its writable layer are deleted. Volumes are not. */
export function remove(s: LifecycleState, id: string): LifecycleState {
  const c = s.containers.find((x) => x.id === id);
  if (!c) return s;
  return {
    ...s,
    containers: s.containers.filter((x) => x.id !== id),
    events: log(s, { type: 'removed', container: id, count: c.files }),
  };
}

export const setMountVolume = (s: LifecycleState, on: boolean): LifecycleState => ({ ...s, mountVolume: on });
export const setRestartPolicy = (s: LifecycleState, on: boolean): LifecycleState => ({ ...s, restartPolicy: on });

/**
 * Time passes. With a restart policy, Docker starts exited containers again
 * (real Docker waits longer after repeated failures).
 */
export function tick(s: LifecycleState): LifecycleState {
  if (!s.restartPolicy) return s;
  let next = s;
  for (const c of s.containers) {
    if (c.status === 'exited') {
      next = {
        ...next,
        containers: patch(next, c.id, { status: 'running', restarts: c.restarts + 1 }),
        events: log(next, { type: 'autoRestarted', container: c.id }),
      };
    }
  }
  return next;
}
