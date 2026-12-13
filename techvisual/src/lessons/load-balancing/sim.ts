/**
 * Load balancing simulations. Simplified, deterministic models for learning —
 * not the exact behaviour of any real load balancer.
 */
import { createRng } from '../../engine/random';

/* ------------------------------------------------------------------ */
/* Experiment: spreading one second of traffic across servers          */
/* ------------------------------------------------------------------ */

export type Algorithm = 'round-robin' | 'least-connections';

export interface ExperimentInput {
  servers: number;
  requestsPerSecond: number;
  algorithm: Algorithm;
  /** When on, about 1 in 5 requests is "slow" (10x the work). */
  slowRequests: boolean;
  seed?: number;
}

/** Work units a server can do per second. A normal request costs 1 unit. */
export const SERVER_CAPACITY = 100;
export const NORMAL_COST = 1;
export const SLOW_COST = 10;
export const SLOW_SHARE = 0.2;
/** How long a request stays "open" on a server per unit of work (ms). */
export const MS_PER_UNIT = 10;

export const LIMITS = {
  servers: { min: 1, max: 6 },
  requestsPerSecond: { min: 20, max: 400, step: 20 },
} as const;

export interface ServerLoad {
  requests: number;
  work: number;
  /** work / capacity; 1 = 100% busy, above 1 = overloaded. */
  utilization: number;
}

export type LoadStatus = 'ok' | 'busy' | 'overloaded';

export interface ExperimentResult {
  servers: ServerLoad[];
  maxUtilization: number;
  status: LoadStatus;
}

export const BUSY_THRESHOLD = 0.7;

export function statusFor(utilization: number): LoadStatus {
  if (utilization > 1) return 'overloaded';
  if (utilization >= BUSY_THRESHOLD) return 'busy';
  return 'ok';
}

/** Costs of each request in one second of traffic. Deterministic for a seed. */
export function requestCosts(count: number, slowRequests: boolean, seed = 7): number[] {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => (slowRequests && rng() < SLOW_SHARE ? SLOW_COST : NORMAL_COST));
}

const clampInt = (v: number, min: number, max: number) => Math.min(Math.max(Math.round(v), min), max);

export function runExperiment(input: ExperimentInput): ExperimentResult {
  const n = clampInt(input.servers, LIMITS.servers.min, LIMITS.servers.max);
  const rps = clampInt(input.requestsPerSecond, 0, 10_000);
  const costs = requestCosts(rps, input.slowRequests, input.seed);
  const servers: ServerLoad[] = Array.from({ length: n }, () => ({ requests: 0, work: 0, utilization: 0 }));
  /** End times (ms) of requests still open on each server. */
  const open: number[][] = Array.from({ length: n }, () => []);
  let last = -1;

  costs.forEach((cost, i) => {
    const now = (i * 1000) / Math.max(rps, 1);
    let target: number;
    if (input.algorithm === 'round-robin') {
      target = i % n;
    } else {
      // Least connections: fewest open requests; ties go to the next server in turn.
      let best = -1;
      let bestCount = Infinity;
      for (let k = 1; k <= n; k++) {
        const s = (last + k) % n;
        const count = open[s]!.filter((end) => end > now).length;
        if (count < bestCount) {
          best = s;
          bestCount = count;
        }
      }
      target = best;
    }
    last = target;
    open[target] = open[target]!.filter((end) => end > now);
    open[target]!.push(now + cost * MS_PER_UNIT);
    servers[target]!.requests += 1;
    servers[target]!.work += cost;
  });

  for (const s of servers) s.utilization = s.work / SERVER_CAPACITY;
  const maxUtilization = Math.max(...servers.map((s) => s.utilization));
  return { servers, maxUtilization, status: statusFor(maxUtilization) };
}

/* ------------------------------------------------------------------ */
/* Break the system: crashes, health checks and recovery              */
/* ------------------------------------------------------------------ */

export const REQUESTS_PER_SECOND = 30;
/** Consecutive failed checks before a server is removed from rotation. */
export const FAIL_THRESHOLD = 2;
/** Consecutive passed checks before a server is added back. */
export const PASS_THRESHOLD = 2;
export const MAX_EVENTS = 8;

export interface BreakServer {
  id: string;
  up: boolean;
  inRotation: boolean;
  failStreak: number;
  passStreak: number;
  /** Requests sent to this server last second, including failed attempts. */
  sent: number;
  /** Requests this server answered in the last second. */
  served: number;
}

export type BreakEventType = 'crashed' | 'restarted' | 'checkFailed' | 'checkPassed' | 'removed' | 'added' | 'noServers';

export interface BreakEvent {
  second: number;
  type: BreakEventType;
  server?: string;
  /** Streak count for check events. */
  count?: number;
}

export interface BreakState {
  second: number;
  healthChecks: boolean;
  servers: BreakServer[];
  rrPointer: number;
  last: { ok: number; failed: number };
  totals: { ok: number; failed: number };
  events: BreakEvent[];
}

export function createBreakState(serverIds: string[] = ['s1', 's2', 's3'], healthChecks = true): BreakState {
  return {
    second: 0,
    healthChecks,
    servers: serverIds.map((id) => ({ id, up: true, inRotation: true, failStreak: 0, passStreak: 0, sent: 0, served: 0 })),
    rrPointer: 0,
    last: { ok: 0, failed: 0 },
    totals: { ok: 0, failed: 0 },
    events: [],
  };
}

const addEvents = (events: BreakEvent[], more: BreakEvent[]) => [...events, ...more].slice(-MAX_EVENTS);

function updateServer(state: BreakState, id: string, change: Partial<BreakServer>, event: BreakEvent): BreakState {
  return {
    ...state,
    servers: state.servers.map((s) => (s.id === id ? { ...s, ...change } : s)),
    events: addEvents(state.events, [event]),
  };
}

export function crashServer(state: BreakState, id: string): BreakState {
  const s = state.servers.find((x) => x.id === id);
  if (!s || !s.up) return state;
  return updateServer(state, id, { up: false, passStreak: 0 }, { second: state.second, type: 'crashed', server: id });
}

export function restartServer(state: BreakState, id: string): BreakState {
  const s = state.servers.find((x) => x.id === id);
  if (!s || s.up) return state;
  return updateServer(state, id, { up: true, failStreak: 0 }, { second: state.second, type: 'restarted', server: id });
}

/**
 * Without health checks the load balancer has no way to know a server is
 * down, so every configured server stays in rotation.
 */
export function setHealthChecks(state: BreakState, on: boolean): BreakState {
  if (state.healthChecks === on) return state;
  return {
    ...state,
    healthChecks: on,
    servers: state.servers.map((s) => (on ? { ...s, failStreak: 0, passStreak: 0 } : { ...s, inRotation: true, failStreak: 0, passStreak: 0 })),
  };
}

/** Advance the simulation by one second: health checks first, then traffic. */
export function tick(state: BreakState): BreakState {
  const second = state.second + 1;
  const events: BreakEvent[] = [];

  let servers = state.servers.map((s) => ({ ...s, sent: 0, served: 0 }));
  if (state.healthChecks) {
    servers = servers.map((s) => {
      if (s.up) {
        const passStreak = s.passStreak + 1;
        let inRotation = s.inRotation;
        if (!inRotation) {
          events.push({ second, type: 'checkPassed', server: s.id, count: Math.min(passStreak, PASS_THRESHOLD) });
          if (passStreak >= PASS_THRESHOLD) {
            inRotation = true;
            events.push({ second, type: 'added', server: s.id });
          }
        }
        return { ...s, passStreak, failStreak: 0, inRotation };
      }
      const failStreak = s.failStreak + 1;
      let inRotation = s.inRotation;
      if (inRotation) {
        events.push({ second, type: 'checkFailed', server: s.id, count: Math.min(failStreak, FAIL_THRESHOLD) });
        if (failStreak >= FAIL_THRESHOLD) {
          inRotation = false;
          events.push({ second, type: 'removed', server: s.id });
        }
      }
      return { ...s, failStreak, passStreak: 0, inRotation };
    });
  }

  const rotation = servers.map((s, i) => (s.inRotation ? i : -1)).filter((i) => i >= 0);
  let ok = 0;
  let failed = 0;
  let pointer = state.rrPointer;
  if (rotation.length === 0) {
    failed = REQUESTS_PER_SECOND;
    events.push({ second, type: 'noServers' });
  } else {
    for (let r = 0; r < REQUESTS_PER_SECOND; r++) {
      const idx = rotation[pointer % rotation.length]!;
      pointer++;
      const s = servers[idx]!;
      s.sent++;
      if (s.up) {
        ok++;
        s.served++;
      } else {
        failed++;
      }
    }
  }

  return {
    ...state,
    second,
    servers,
    rrPointer: pointer % Math.max(rotation.length, 1),
    last: { ok, failed },
    totals: { ok: state.totals.ok + ok, failed: state.totals.failed + failed },
    events: addEvents(state.events, events),
  };
}
