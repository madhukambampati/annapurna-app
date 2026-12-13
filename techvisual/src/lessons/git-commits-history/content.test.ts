import { expect, it } from 'vitest';
import { GIT_SIM, initialGit } from '../../sims/git/git';
import { script } from '../../sims/shared/labSim';
import en from '../../../content/git-commits-history/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'git-commits-history', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });

it('explains the branch move that the Git lab performs without creating new commits', () => {
  const before = initialGit();
  const { world } = script(GIT_SIM, ['git reset --hard HEAD~1']);
  expect(world.branches.main).toBe(before.commits[before.branches.main!]!.parents[0]);
  expect(world.commits).toEqual(before.commits);
  expect(en.explanation.paragraphs.join(' ')).toMatch(/git reset[^.]+without creating (any |a )?commit/i);
});
