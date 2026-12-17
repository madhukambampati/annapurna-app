import { describe, expect, it } from 'vitest';
import { script } from '../shared/labSim';
import { BAD, GIT_SIM, PRICE_BOTH } from './git';

const run = (lines: string[]) => script(GIT_SIM, lines);

describe('git simulation', () => {
  it('merging the feature branch into main conflicts in price.py', () => {
    const { world, out } = run(['git merge feature/discount']);
    expect(out.join('\n')).toContain('CONFLICT (content): Merge conflict in price.py');
    expect(world.work['price.py']).toContain('<<<<<<< HEAD');
    expect(world.work['config.py']).toContain('XXX'); // main's own change is kept
  });

  it('cannot commit or add a file with conflict markers', () => {
    expect(run(['git merge feature/discount', 'git add price.py']).out.join('\n')).toContain('conflict markers');
    expect(run(['git merge feature/discount', 'git commit -m x']).out.join('\n')).toContain('unmerged files');
  });

  it('taking one side finishes the merge but loses the other change', () => {
    const { world } = run(['git merge feature/discount', 'git checkout --theirs price.py', 'git add price.py', 'git commit -m merge']);
    expect(world.commits[world.branches.main!]!.files['price.py']).not.toContain('1.20');
  });

  it('reset then push is rejected; revert then push works', () => {
    expect(run([`git reset --hard HEAD~1`, 'git push']).out.join('\n')).toContain('non-fast-forward');
    expect(run([`git reset --hard HEAD~1`, 'git push --force']).out.join('\n')).toContain('protected');
    const { world } = run([`git revert ${BAD}`, 'git push origin main']);
    expect(world.commits[world.origin.main!]!.files['config.py']).toContain('GBP');
  });

  it.each([['switch', '-b', '-c'], ['checkout', '-c', '-b']])('rejects swapped creation flags for git %s', (sub, invalid, valid) => {
    const w = GIT_SIM.initial();
    const wrong = GIT_SIM.run(w, ['git', sub, invalid, 'docs/tests']);
    expect(wrong.error).toBe(true);
    expect(wrong.world).toEqual(GIT_SIM.initial());
    expect(wrong.lines.join(' ')).toContain(`git ${sub} ${valid}`);
    expect(GIT_SIM.run(w, ['git', sub, valid, 'docs/tests']).world.head).toBe('docs/tests');
  });

  it('switching branches carries uncommitted changes that do not clash', () => {
    const { world } = run(['append README.md "Tests: pytest"', 'git switch feature/discount']);
    expect(world.head).toBe('feature/discount');
    expect(world.work['README.md']).toContain('pytest');
  });

  it('a full walkthrough completes every task', () => {
    const lines = [
      'git status', 'git log --oneline --all --graph',
      'git switch -c docs/readme', 'append README.md "Run tests with: pytest"', 'git add README.md', 'git commit -m "Document how to run tests"',
      'git switch main', 'git merge feature/discount', 'edit price.py', 'git add price.py', 'git commit -m "Merge discount into main"',
      `git revert ${BAD}`, 'git push',
    ];
    const { world } = run(lines);
    expect(world.commits[world.branches.main!]!.files['price.py']).toBe(PRICE_BOTH);
    expect(Object.entries(GIT_SIM.checks).filter(([, c]) => c(world, lines)).map(([k]) => k).sort()).toEqual(Object.keys(GIT_SIM.checks).sort());
  });
});

it('checks the actual main branch after a simulated reset', () => {
  const merge = ['git merge feature/discount', 'edit price.py', 'git add price.py', 'git commit -m "Keep both"'];
  expect(GIT_SIM.checks.merge!(run(merge).world, [])).toBe(true);
  expect(GIT_SIM.checks.merge!(run([...merge, 'git reset --hard HEAD~1']).world, [])).toBe(false);
  expect(GIT_SIM.checks.merge!(run([...merge, 'git switch -c docs/notes', 'git reset --hard HEAD~1']).world, [])).toBe(true);
});

it.each(['git switch -c docs/test extra', 'git checkout main extra', 'git branch -d main', 'git add . --typo',
  'git commit --bad -m message', 'git merge feature/discount extra', 'git show HEAD extra', 'git push --oops',
  'git reset --hard HEAD~1 ignored', 'git revert e4d2a91 ignored', 'git pull bad', 'append README.md one two',
  'git push origin main extra'])('rejects extra or unsupported arguments in %s', line => {
  const w = GIT_SIM.initial();
  const result = GIT_SIM.run(w, line.split(' '));
  expect(result.error).toBe(true);
  expect(result.world).toEqual(w);
});
