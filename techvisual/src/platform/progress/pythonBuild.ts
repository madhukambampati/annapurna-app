import type { ShopId } from '../../programming/independent/shop';

// The syllabus stays in the lazy course bundle. Only stable IDs and outcomes
// belong in a progress export. Never put code or free-text answers here.
export const taskIds = ['print', 'stock', 'discount', 'basket', 'tax', 'audit', 'checkout', 'returns'] as const satisfies readonly ShopId[];
export const delay = 24 * 60 * 60 * 1000;
export type Attempt = { checks: number; helped: boolean; passedAt?: string };
export type Practice = Attempt & { review?: Attempt };
export type PythonBuild = Partial<Record<ShopId, Practice>>;

function parseAttempt(raw: unknown, validTime: (s: unknown) => s is string): Attempt | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
  const { checks, helped, passedAt } = raw as Partial<Attempt>;
  if (typeof checks !== 'number' || !Number.isInteger(checks) || checks < 0 || checks > 9999 ||
      typeof helped !== 'boolean' || (checks === 0 && (!helped || passedAt !== undefined)) ||
      (passedAt !== undefined && !validTime(passedAt))) return;
  return { checks, helped, ...(passedAt ? { passedAt } : {}) };
}

export function parseBuild(raw: unknown, validTime: (s: unknown) => s is string): PythonBuild | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
  const result: PythonBuild = {};
  for (const id of taskIds) {
    if (!Object.hasOwn(raw, id)) continue;
    const value = (raw as PythonBuild)[id];
    const base = parseAttempt(value, validTime);
    if (!base) continue;
    const review = parseAttempt(value?.review, validTime);
    if (review && base.passedAt && (!review.passedAt || Date.parse(review.passedAt) >= Date.parse(base.passedAt) + delay)) {
      result[id] = { ...base, review };
    } else result[id] = base;
  }
  return Object.keys(result).length ? result : undefined;
}

export function due(practice: Practice | undefined, now: number) {
  return !!practice?.passedAt && now >= Date.parse(practice.passedAt) + delay;
}

// Record the first pass. Opening a hint after a pass must not rewrite history.
// Resetting the editor cannot erase help obtained earlier on the same task.
export function recordBuild(build: PythonBuild, id: ShopId, review: boolean, action: 'help' | 'pass' | 'miss', now: Date): PythonBuild {
  const prior = build[id];
  if (review && !due(prior, now.getTime())) return build;
  const prev = review ? prior?.review : prior;
  if (prev?.passedAt || (prev?.helped && action === 'help')) return build;
  const attempt: Attempt = {
    checks: Math.min(9999, (prev?.checks ?? 0) + (action === 'help' ? 0 : 1)),
    helped: !!prev?.helped || action === 'help',
    ...(action === 'pass' ? { passedAt: now.toISOString() } : {}),
  };
  return { ...build, [id]: review ? { ...prior!, review: attempt } : attempt };
}

export function buildSummary(build: PythonBuild, now: number) {
  const passed = taskIds.filter(id => build[id]?.passedAt);
  const later = passed.filter(id => build[id]?.review?.passedAt);
  const ready = passed.filter(id => due(build[id], now) && !build[id]?.review?.passedAt);
  const next = taskIds.find(id => build[id] && !build[id]?.passedAt) ?? taskIds.find(id => !build[id]?.passedAt);
  return {
    next, ready, done: passed.length, reviewed: later.length,
    solo: passed.filter(id => !build[id]?.helped).length,
    recalled: later.filter(id => !build[id]?.review?.helped).length,
  };
}
