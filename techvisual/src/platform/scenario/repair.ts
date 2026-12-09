/**
 * Repair stage for troubleshooting scenarios (pure). After the learner picks
 * the right fix, they apply repair actions that change the simulator state,
 * then run a verification check. Any action makes the previous check stale,
 * so a scenario is only repaired by a check run after the last change.
 */

export type RepairValue = string | number | boolean;
export type RepairState = Record<string, RepairValue>;

export interface RepairAction {
  id: string;
  label: string;
  /** The command or change an engineer would make, shown to the learner. */
  command: string;
  /** Values this action sets in the simulator state. */
  set: RepairState;
}

export type CheckOutcome = 'healthy' | 'mitigated' | 'failing';

export interface CheckResult {
  lines: string[];
  outcome: CheckOutcome;
  /** One sentence explaining the outcome. */
  summary: string;
}

export interface RepairSpec {
  initial: RepairState;
  actions: RepairAction[];
  /** The verification command shown on the check button. */
  checkCommand: string;
  check: (state: RepairState) => CheckResult;
}

export interface RepairProgress {
  state: RepairState;
  /** Ids of actions applied, in order. */
  applied: string[];
  /** The last check, or null when there is none since the last change. */
  lastCheck: CheckResult | null;
  checks: number;
}

export const startRepair = (spec: RepairSpec): RepairProgress => ({ state: { ...spec.initial }, applied: [], lastCheck: null, checks: 0 });

export function applyRepairAction(spec: RepairSpec, r: RepairProgress, actionId: string): RepairProgress {
  const action = spec.actions.find((a) => a.id === actionId);
  if (!action) return r;
  return { ...r, state: { ...r.state, ...action.set }, applied: [...r.applied, actionId], lastCheck: null };
}

export function runRepairCheck(spec: RepairSpec, r: RepairProgress): RepairProgress {
  return { ...r, lastCheck: spec.check(r.state), checks: r.checks + 1 };
}

/** Repaired only when a check run after the last change reports healthy. */
export const isRepaired = (r: RepairProgress) => r.lastCheck?.outcome === 'healthy';

/** Problems with a repair definition (used by tests). */
export function repairProblems(spec: RepairSpec): string[] {
  const p: string[] = [];
  if (spec.actions.length < 3) p.push('needs at least 3 actions');
  const ids = spec.actions.map((a) => a.id);
  if (new Set(ids).size !== ids.length) p.push('duplicate action id');
  if (spec.check(spec.initial).outcome === 'healthy') p.push('initial state is already healthy');
  for (const a of spec.actions) for (const k of Object.keys(a.set)) if (!(k in spec.initial)) p.push(`action ${a.id} sets unknown key ${k}`);
  const healthy = spec.actions.filter((a) => spec.check({ ...spec.initial, ...a.set }).outcome === 'healthy');
  if (healthy.length === 0) p.push('no single action repairs the initial state');
  return p;
}
