import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { parseCommandLine } from '../../platform/terminal/terminal';
import CommandScene from './CommandScene';
import { plan } from './commandPlan';

function session(mode: 'guided' | 'challenge') {
  const steps = plan[mode].steps;
  let world = plan.sim.initial();
  let index = 0;
  function enter(line = steps[index]!.example) {
    const parsed = parseCommandLine(line);
    if (!parsed.ok) throw new Error(parsed.error);
    const before = world;
    const result = plan.sim.run(before, parsed.argv);
    expect(result.error, result.lines.join('\n')).toBeFalsy();
    world = result.world;
    const grade = steps[index]!.check({ before, after: world, argv: parsed.argv, lines: result.lines });
    if (grade === true) index++;
    return grade;
  }
  return {
    enter,
    watch: (n: number) => { for (let i = 0; i < n; i++) expect(enter()).toBe(true); },
    world: () => world,
    scene: () => renderToStaticMarkup(createElement(CommandScene, { world })),
  };
}

describe('Git command practice', () => {
  it('shows which version changed across editing, staging, reviewing and committing', () => {
    const s = session('guided');
    s.watch(2);
    expect(s.scene()).toContain('Unstaged edit');
    expect(s.scene().match(/Run tests with pytest/g)).toHaveLength(1);
    s.watch(1);
    expect(s.scene()).toContain('Change staged');
    expect(s.scene().match(/Run tests with pytest/g)).toHaveLength(2);
    s.watch(2);
    expect(s.scene()).toContain('All three copies match');
    expect(s.scene().match(/Run tests with pytest/g)).toHaveLength(3);
    expect(s.world().branches.main).toBe(plan.sim.initial().branches.main);
  });

  it('accepts equivalent Git operations and distinguishes unstaged from staged comparisons', () => {
    const s = session('guided');
    expect(s.enter('git branch docs/tests')).toMatch(/still on main/);
    expect(s.enter('git checkout docs/tests')).toBe(true);
    expect(s.enter("append README.md 'Run tests with pytest'")).toBe(true);
    expect(s.enter('git add price.py')).toMatch(/lacks/);
    expect(s.enter('git add .')).toBe(true);
    expect(s.enter('git diff')).toMatch(/editor/);
    expect(s.enter('git diff --cached')).toBe(true);
    expect(s.enter('git commit --message "Explain tests"')).toBe(true);
  });

  it('rejects a branch with a different starting commit', () => {
    const s = session('guided');
    expect(s.enter('git switch feature/discount')).not.toBe(true);
    expect(s.enter('git switch -c docs/tests')).toMatch(/same commit as main/);
  });

  it('requires the requested change in the correct file', () => {
    const s = session('guided');
    s.watch(1);
    expect(s.enter('append price.py "Run tests with pytest"')).toMatch(/original/);
    expect(s.enter('append README.md "Unrelated change"')).toMatch(/incorrect/);
  });

  it('keeps the draft in the editor after committing the previously staged version', () => {
    const s = session('challenge');
    s.watch(4);
    expect(s.scene()).toContain('Staged change + newer edit');
    s.watch(1);
    expect(s.scene()).toContain('Unstaged edit');
    const w = s.world();
    expect(w.work['README.md']).toMatch(/Draft setup notes$/);
    expect(w.commits[w.branches[w.head]!]!.files['README.md']).toMatch(/Requires Python 3.12$/);
  });

  it('rejects a commit that accidentally includes both versions', () => {
    const s = session('challenge');
    s.watch(4);
    expect(s.enter('git commit -am "Everything"')).toMatch(/only the approved/);
  });

  it('does not award a commit for inspecting or staging again', () => {
    const s = session('challenge');
    s.watch(4);
    expect(s.enter('git status')).toMatch(/previous commit/);
    expect(s.enter('git add README.md')).toMatch(/includes the draft/);
  });
});
