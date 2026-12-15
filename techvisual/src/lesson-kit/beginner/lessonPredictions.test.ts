import { expect, it } from 'vitest';
import type { LessonContent } from '../../content/schema';
import { LESSONS } from '../../lessons/registry';
import { reviewModel } from '../../lessons/web-vulnerabilities/review';
import type { PanelModel } from '../model';
import { ACTIVITIES, CODE_GUIDES } from './activities';
import { lessonPrediction, LESSON_PREVIEWS } from './lessonPredictions';

const lessons = import.meta.glob<{ default: LessonContent }>('../../../content/*/en.json');
const models = import.meta.glob<{ EXPERIMENT?: PanelModel }>('../../lessons/*/sim.ts');

it.each(LESSONS)('$id has a prediction separate from its scored quiz', async ({ id }) => {
  const content = (await lessons[`../../../content/${id}/en.json`]!()).default;
  const pilot = ACTIVITIES[id] ?? CODE_GUIDES[id];
  const experiment = id === 'web-vulnerabilities' ? reviewModel : (await models[`../../lessons/${id}/sim.ts`]!()).EXPERIMENT;
  expect(pilot ?? LESSON_PREVIEWS[id] ?? experiment).toBeDefined();
  const prediction = pilot?.predict ?? lessonPrediction(id, content, experiment);
  expect(content.quiz.map(q => q.prompt)).not.toContain(prediction.question);
  expect(prediction.options[prediction.correct]).toBeTruthy();
  expect(prediction.reason).toBeTruthy();
});
