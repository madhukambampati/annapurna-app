import type { Draft } from '../lib/lessonDrafts';
import type { Progress } from '../platform/progress/model';
import { STAGES } from '../lesson-kit/beginner/types';
import { hasWorkshop } from '../lesson-kit/beginner/pilots';

/** Only public section ids and bounded numbers may reach a resume link. */
export function draftPosition(draft: Draft, p: Progress) {
  const { lessonId, active, fields } = draft;
  const record = p.lessons[lessonId];
  if (active === 'visual-practice' || active === 'guided-practice') {
    if (record?.workshopPassed && !record.sections.includes('quiz')) return { target: 'quiz' } as const;
    const target = hasWorkshop(lessonId) ? 'visual-practice' : 'guided-practice';
    const bounded = (key: string, max: number) => {
      const raw = fields[target + '/' + key];
      return typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw <= max ? raw : 0;
    };
    const last = STAGES.length - 1;
    const visual = target === 'visual-practice';
    const verified = bounded('verified', STAGES.length);
    const index = bounded('stage', visual ? bounded('highest', Math.min(verified, last)) : last);
    const completed = visual ? verified : index + Number(fields[target + '/verifiedStage'] === index);
    return { target, step: index + 1, stage: STAGES[index]!, completed } as const;
  }
  return { target: active } as const;
}
