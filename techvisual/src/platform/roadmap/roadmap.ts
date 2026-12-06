/**
 * Learning roadmap engine (pure). Works on any skill graph: validates it,
 * orders skills so prerequisites come first, and derives each skill's status
 * from a "is this resource done?" function supplied by the caller.
 */

export interface GraphSkill {
  id: string;
  prerequisites: readonly string[];
  resources: readonly string[];
}

export type SkillStatus = 'done' | 'inProgress' | 'available' | 'locked' | 'planned';

/** Problems in the graph: unknown prerequisites and cycles. */
export function graphProblems(skills: readonly GraphSkill[]): string[] {
  const ids = new Set(skills.map((s) => s.id));
  const problems: string[] = [];
  if (ids.size !== skills.length) problems.push('duplicate skill id');
  for (const s of skills) for (const p of s.prerequisites) if (!ids.has(p)) problems.push(`${s.id}: unknown prerequisite ${p}`);
  const byId = new Map(skills.map((s) => [s.id, s]));
  const state = new Map<string, 'visiting' | 'done'>();
  const visit = (id: string, path: string[]) => {
    if (state.get(id) === 'done') return;
    if (state.get(id) === 'visiting') {
      problems.push(`cycle: ${[...path, id].join(' -> ')}`);
      return;
    }
    state.set(id, 'visiting');
    for (const p of byId.get(id)?.prerequisites ?? []) if (byId.has(p)) visit(p, [...path, id]);
    state.set(id, 'done');
  };
  for (const s of skills) visit(s.id, []);
  return problems;
}

/**
 * The given skills plus every transitive prerequisite, ordered so each skill
 * comes after its prerequisites. Ties keep the order of `wanted`.
 */
export function learningOrder(skills: readonly GraphSkill[], wanted: readonly string[]): string[] {
  const byId = new Map(skills.map((s) => [s.id, s]));
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (id: string, stack: Set<string>) => {
    if (seen.has(id) || stack.has(id) || !byId.has(id)) return;
    stack.add(id);
    for (const p of byId.get(id)!.prerequisites) add(p, stack);
    stack.delete(id);
    seen.add(id);
    out.push(id);
  };
  for (const id of wanted) add(id, new Set());
  return out;
}

export interface SkillProgress {
  status: SkillStatus;
  done: number;
  total: number;
}

/** Status of every skill: done when all its resources are done; locked until prerequisites are done. */
export function skillStatuses(skills: readonly GraphSkill[], isDone: (resource: string) => boolean): Record<string, SkillProgress> {
  const byId = new Map(skills.map((s) => [s.id, s]));
  const memo: Record<string, SkillProgress> = {};
  const get = (id: string, stack: Set<string>): SkillProgress => {
    if (memo[id]) return memo[id];
    const s = byId.get(id);
    if (!s || stack.has(id)) return { status: 'locked', done: 0, total: 0 };
    stack.add(id);
    const total = s.resources.length;
    const done = s.resources.filter(isDone).length;
    let status: SkillStatus;
    if (total === 0) status = 'planned';
    else if (done === total) status = 'done';
    else if (done > 0) status = 'inProgress';
    else {
      // Planned prerequisites do not lock a skill: the learner cannot finish them here yet.
      const blocked = s.prerequisites.some((p) => {
        const ps = get(p, stack).status;
        return ps !== 'done' && ps !== 'planned';
      });
      status = blocked ? 'locked' : 'available';
    }
    stack.delete(id);
    return (memo[id] = { status, done, total });
  };
  for (const s of skills) get(s.id, new Set());
  return memo;
}

/** First skill in `order` the learner can work on now (in progress first, then available). */
export function recommendNext(order: readonly string[], statuses: Record<string, SkillProgress>): string | undefined {
  return order.find((id) => statuses[id]?.status === 'inProgress') ?? order.find((id) => statuses[id]?.status === 'available');
}
