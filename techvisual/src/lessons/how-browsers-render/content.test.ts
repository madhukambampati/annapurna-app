import { expect, it } from 'vitest';
import en from '../../../content/how-browsers-render/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'how-browsers-render', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });

it('separates lab and field data and explains what the layout count measures', () => {
  const assignment = en.assignment.steps.join(' ');
  expect(assignment).toMatch(/Total Blocking Time.*lab proxy/);
  expect(assignment).toMatch(/INP.*field data/);
  expect(en.strings['step.layout']).toMatch(/paint.*instructions.*raster.*pixels.*compositing.*layers/i);
  expect(en.strings['break.status.smooth']).toMatch(/writes can trigger another/i);
  expect(en.strings['break.m.layouts']).toMatch(/forced layouts/i);
});
