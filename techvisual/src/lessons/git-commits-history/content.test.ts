import { expect, it } from 'vitest';
import { makeText } from '../../lesson-kit/text';
import { gradeQuiz } from '../../platform/quiz/quiz';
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

it('explains file names, staging and git add before the first prediction', () => {
  expect(en.vocabulary['app.py']).toMatch(/Python program/);
  expect(en.vocabulary['README.md']).toMatch(/text file/);
  expect(en.vocabulary['Staging area']).toMatch(/next snapshot/);
  expect(en.vocabulary['git add']).toMatch(/current version.*staging area/);
});

it('grades and rehearses a full snapshot with one staged edit', () => {
  const q = en.quiz.find(question => question.id === 'git-stage')!;
  const scores = q.options.map((_, index) => gradeQuiz([q], { [q.id]: [index] }).score);
  expect(q.options.filter((_, index) => scores[index] === 1)).toEqual([
    expect.stringMatching(/both files.*edited app\.py.*previous version of README\.md/i),
  ]);
  const outcome = EXPERIMENT.evaluate({ editApp: true, editReadme: true, add: 'app', commit: true });
  const text = makeText(en.strings);
  expect(outcome.metrics.map(m => [text(m.labelKey), m.value])).toContainEqual(['Edits in the new commit', 'app.py']);
  for (const line of [text(outcome.statusKey), q.explanation, text('step.add'), text('step.commit')]) {
    expect(line).toMatch(/previous version of README\.md/i);
  }
});

it('preserves the tracked README in a snapshot in the Git terminal too', () => {
  const { world } = script(GIT_SIM, [
    'append price.py "# reviewed"', 'append README.md "Draft"', 'git add price.py', 'git commit -m "Review price"',
  ]);
  const snapshot = world.commits[world.branches.main!]!.files;
  expect(snapshot['price.py']).toContain('# reviewed');
  expect(snapshot['README.md']).toEqual(initialGit().work['README.md']);
  expect(world.work['README.md']).toContain('Draft');
});
