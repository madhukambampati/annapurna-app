import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findLab } from '../../data/labs';
import { STORAGE_KEYS } from '../../lib/storage';
import { exportProgress } from '../../platform/progress/model';
import { progressStore } from '../../platform/progress/store';
import { emptyTerminal, MAX_HISTORY, MAX_LINE_LENGTH } from '../../platform/terminal/terminal';
import { script } from '../shared/labSim';
import GitLab from './GitLab';
import { GIT_SIM, hashAt, initialGit, MAX_BRANCHES, MAX_COMMITS, MAX_FILE_LENGTH, runGit } from './git';
import { gitSnapshot, restoreGit } from './snapshot';

const lab = findLab('git')!;
const feature = ['git switch -c docs/load-test', 'append README.md "private-demo-text"', 'git add README.md', 'git commit -m "Document load testing"'];
const workspace = () => localStorage.getItem(STORAGE_KEYS.git);
const command = (value: string) => {
  const input = screen.getByTestId('terminal-input');
  fireEvent.change(input, { target: { value } });
  fireEvent.click(screen.getByTestId('terminal-run'));
};

beforeEach(() => { progressStore.clearAll(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); progressStore.clearAll(); });

describe('Git workspace resume', () => {
  it('preserves a real branch, file edits, commit, pending merge and terminal history across remounts', () => {
    const first = render(<GitLab lab={lab} />);
    expect(workspace()).toBeNull();
    feature.forEach(command);
    expect(progressStore.get().labs.git?.tasks).toContain('branch');
    expect(exportProgress(progressStore.get(), new Date())).not.toMatch(/load-test|private-demo-text|Document load testing/);
    first.unmount();
    const second = render(<GitLab lab={lab} />);
    expect(screen.getByTestId('git-head')).toHaveTextContent('docs/load-test');
    expect(screen.getByTestId('terminal-output')).toHaveTextContent('Document load testing');
    fireEvent.keyDown(screen.getByTestId('terminal-input'), { key: 'ArrowUp' });
    expect(screen.getByTestId('terminal-input')).toHaveValue(feature.at(-1));
    command('git switch main');
    command('git merge feature/discount');
    second.unmount();
    const third = render(<GitLab lab={lab} />);
    expect(screen.getByTestId('git-head')).toHaveTextContent('Merging feature/discount');
    command('edit price.py');
    command('git add price.py');
    third.unmount();
    render(<GitLab lab={lab} />);
    expect(screen.getByTestId('git-head')).toHaveTextContent('ready to commit');
    command('git commit -m "Keep both"');
    command('git switch docs/load-test');
    command('clear');
    command('cat README.md');
    expect(screen.getByTestId('terminal-output')).toHaveTextContent('private-demo-text');
    expect(progressStore.get().labs.git?.tasks).toEqual(expect.arrayContaining(['branch', 'merge']));
    expect(screen.queryByTestId('prior-task-credit')).not.toBeInTheDocument();
  });

  it('restores a repository after simulated reset --hard and identifies earlier credit for a discarded merge', () => {
    const view = render(<GitLab lab={lab} />);
    ['git merge feature/discount', 'edit price.py', 'git add price.py', 'git commit -m "Keep both"'].forEach(command);
    expect(screen.queryByTestId('prior-task-credit')).not.toBeInTheDocument();
    command('git reset --hard HEAD~1');
    expect(screen.getByTestId('prior-task-credit')).toBeVisible();
    command('git switch -c docs/recovery');
    view.unmount();
    render(<GitLab lab={lab} />);
    expect(screen.getByTestId('git-head')).toHaveTextContent('On branch docs/recovery');
    expect(screen.getByTestId('terminal-output')).toHaveTextContent('git reset --hard HEAD~1');
    expect(screen.getByTestId('prior-task-credit')).toBeVisible();
    expect(progressStore.get().labs.git?.tasks).toContain('merge');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('clears the snapshot and history on reset, then identifies previous credit until the lab is started over', () => {
    const view = render(<GitLab lab={lab} />);
    feature.forEach(command);
    fireEvent.click(screen.getByTestId('sim-reset'));
    expect(workspace()).toBeNull();
    view.unmount();
    render(<GitLab lab={lab} />);
    expect(screen.getByTestId('git-head')).toHaveTextContent('On branch main');
    expect(screen.getByTestId('terminal-output')).not.toHaveTextContent('private-demo-text');
    expect(screen.getByTestId('prior-task-credit')).toHaveTextContent('earlier attempt');
    command('git status');
    fireEvent.click(screen.getByTestId('lab-start-over'));
    fireEvent.click(screen.getByTestId('lab-start-over-confirm'));
    expect(workspace()).toBeNull();
    expect(progressStore.get().labs.git).toBeUndefined();
    expect(screen.queryByTestId('prior-task-credit')).not.toBeInTheDocument();
  });

  it('does not silently overwrite bad data and warns about unsuccessful persistence', () => {
    localStorage.setItem(STORAGE_KEYS.git, '{invalid');
    render(<GitLab lab={lab} />);
    expect(screen.getByRole('alert')).toHaveTextContent('could not be read');
    expect(workspace()).toBe('{invalid');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    command('git switch -c offline');
    expect(screen.getByTestId('git-head')).toHaveTextContent('offline');
    expect(screen.getByRole('alert')).toHaveTextContent('could not be saved');
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => { throw new Error('blocked'); });
    fireEvent.click(screen.getByTestId('sim-reset'));
    expect(screen.getByRole('alert')).toHaveTextContent('could not remove');
  });

  it('restores valid commits and bounds history without ever executing stored commands', () => {
    const { world } = script(GIT_SIM, [...feature, 'git switch main', 'git merge feature/discount', 'edit price.py',
      'git add price.py', 'git commit -m merge', 'git revert e4d2a91', 'git push']);
    const session = gitSnapshot();
    const term = emptyTerminal(Array(100).fill('x'.repeat(1000)));
    term.history = Array(MAX_HISTORY + 10).fill('git reset --hard HEAD~1');
    expect(session.save(world, term)).toBe(true);
    const restored = session.restore();
    if (!restored || restored === 'invalid') throw new Error('Expected a valid Git workspace');
    expect(restored.world).toEqual(world);
    expect(restored.term.history).toHaveLength(MAX_HISTORY);
    expect(restored.term.lines.length).toBeLessThan(100);
  });

  it('keeps working-tree edits separate from staged content and supports a combined add and commit', () => {
    const { world } = script(GIT_SIM, ['git switch -c docs/notes', 'append README.md "Staged"',
      'git add README.md', 'append README.md "Still editing"']);
    const session = gitSnapshot();
    expect(session.save(world, emptyTerminal())).toBe(true);
    const restored = session.restore();
    if (!restored || restored === 'invalid') throw new Error('Expected a valid Git workspace');
    expect(restored.world.index['README.md']).toMatch(/Staged$/);
    expect(restored.world.work['README.md']).toMatch(/Still editing$/);
    const result = runGit(restored.world, ['git', 'commit', '-am', 'Include the final edit']);
    expect(result.world.commits[hashAt(0)]?.files['README.md']).toMatch(/Still editing$/);
  });

  it('rejects malformed records, invalid refs, cycles, excessive sizes and incorrect versions', () => {
    const { world } = script(GIT_SIM, feature);
    const term = emptyTerminal();
    const encode = (w: unknown, terminal: unknown = term) => JSON.stringify({ version: 1, world: w, term: terminal });
    const first = hashAt(0);
    for (const raw of [
      'bad', 'null', 'x'.repeat(800_000), JSON.stringify({ version: 2, world, term }),
      encode({ ...world, origin: {} }), encode({ ...world, head: 'constructor' }),
      encode({ ...world, branches: { ...world.branches, main: 'missing' } }),
      encode({ ...world, commits: { ...world.commits, [first]: { ...world.commits[first], parents: [first] } } }),
      encode({ ...world, merging: { theirs: 'bogus', branch: 'main', conflicts: [] } }),
      encode({ ...world, work: { ...world.work, 'price.py': 'x'.repeat(MAX_FILE_LENGTH + 1) } }),
      encode({ ...world, seq: MAX_COMMITS + 1 }), encode({ ...world, events: ['invented'] }),
      encode(world, { ...term, lines: [{ kind: 'html', text: '<foo>' }] }),
      encode(world, { ...term, history: ['x'.repeat(MAX_LINE_LENGTH + 1)] }),
    ]) expect(restoreGit(raw)).toBe('invalid');
  });

  it('bounds repo growth and ignores inherited names and excessive revision depths', () => {
    let w = initialGit();
    for (const line of ['git switch constructor', 'git branch __proto__', 'git checkout -b name/../test',
      'git show HEAD~99999999999', 'git merge toString', 'git add __proto__', 'cat constructor', 'append constructor x']) {
      expect(runGit(w, line.split(' ')).error, line).toBe(true);
    }
    for (let i = 2; i < MAX_BRANCHES; i++) w = runGit(w, ['git', 'branch', 'topic-' + i]).world;
    expect(runGit(w, ['git', 'switch', '-c', 'extra']).error).toBe(true);
    expect(runGit(w, ['append', 'README.md', 'x'.repeat(MAX_FILE_LENGTH)]).error).toBe(true);
  });
});
