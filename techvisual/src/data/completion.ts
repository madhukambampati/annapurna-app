import { STUDY_LINKS } from './studyLinks';
import { hasMaterial, SKILLS } from './skills';
import { parseItemKey } from './types';
import { isLabComplete, finishedStudy, type Progress } from '../platform/progress/model';
import { skillStatuses } from '../platform/roadmap/roadmap';
import { PASS_RATIO } from '../platform/progress/gamification';
import { checklistLength } from './checklists';

/** Whether a learning item counts as done, from local progress. */
export function isItemDone(p: Progress, key: string): boolean {
  const k = parseItemKey(key);
  if (!k) return false;
  switch (k.kind) {
    case 'lesson':
      return finishedStudy(p, k.id);
    case 'lab':
      return isLabComplete(p, k.id);
    case 'scenario':
      return !!p.scenarios[k.id];
    case 'project':
    case 'workplace':
    case 'interview': {
      const n = checklistLength(`${k.kind}-${k.id}`);
      return n > 0 && (p.checklists[`${k.kind}-${k.id}`]?.length ?? 0) >= n;
    }
    case 'assessment':
      return p.assessments.some((a) => a.id === k.id && a.score / a.total >= PASS_RATIO);
    default:
      return false;
  }
}

/** Skill statuses for this learner. Only published resources count. */
export function learnerSkillStatuses(p: Progress) {
  const published = new Set(STUDY_LINKS.map((d) => d.key as string));
  const graph = SKILLS.map((s) => ({ ...s, resources: s.resources.filter((r) => published.has(r)) }));
  return skillStatuses(graph, (r) => isItemDone(p, r));
}

/**
 * Honest coverage of a list of skills: how many have material here (lesson or
 * lab), and how many only have practice (incidents, projects) so far.
 */
export function skillCoverage(skillIds: readonly string[]) {
  const published = new Set(STUDY_LINKS.map((d) => d.key as string));
  const byId = new Map(SKILLS.map((s) => [s.id, s]));
  let withMaterial = 0;
  let practiceOnly = 0;
  for (const id of skillIds) {
    const s = byId.get(id);
    if (!s) continue;
    if (hasMaterial(s, published)) withMaterial++;
    else if (s.resources.some((r) => published.has(r))) practiceOnly++;
  }
  return { withMaterial, practiceOnly, total: skillIds.length };
}

export const coverageText = (c: ReturnType<typeof skillCoverage>) =>
  `${c.withMaterial} of ${c.total} skills with material here${c.practiceOnly ? ` · ${c.practiceOnly} more with practice only` : ''}`;
