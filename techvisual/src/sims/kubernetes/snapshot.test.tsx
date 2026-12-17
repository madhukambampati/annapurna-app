import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findLab } from '../../data/labs';
import { STORAGE_KEYS } from '../../lib/storage';
import { emptyProgress, exportProgress } from '../../platform/progress/model';
import { progressStore } from '../../platform/progress/store';
import { emptyTerminal } from '../../platform/terminal/terminal';
import { advance, drainNode, failNode, setImage } from './cluster';
import KubernetesLab from './KubernetesLab';
import { startCluster } from './lab';
import { loadCluster, saveCluster } from './snapshot';

const lab = findLab('kubernetes-cluster')!;
const key = STORAGE_KEYS.kubernetes;
const workspace = () => localStorage.getItem(key);
const mount = () => render(<KubernetesLab lab={lab} />);
const click = (id: string) => fireEvent.click(screen.getByTestId(id));
const run = (value: string) => {
  fireEvent.change(screen.getByTestId('terminal-input'), { target: { value } });
  click('terminal-run');
};
const done = () => progressStore.get().labs[lab.id]?.tasks ?? [];
const tick = () => act(() => vi.advanceTimersByTime(2500));

beforeEach(() => { progressStore.clearAll(); });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); progressStore.clearAll(); });

describe('Full Kubernetes lab', () => {
  it('resumes a paused deployment, terminal history and partial evidence without replaying input', () => {
    const first = mount();
    expect(workspace()).toBeNull();
    click('sim-auto');
    click('lab-starter-action');
    expect(screen.getByTestId('terminal-input')).toHaveValue('kubectl get pods -o wide');
    expect(screen.getByTestId('terminal-output')).not.toHaveTextContent('worker-1');
    run('kubectl get nodes');
    expect(done()).not.toContain('explore');
    run('kubectl scale deployment web --replicas=5');
    run('sleep 20');
    expect(done()).toContain('scale');
    const clock = screen.getByTestId('sim-clock').textContent;
    const saved = workspace();
    first.unmount();
    mount();
    expect(workspace()).toBe(saved);
    expect(screen.getByTestId('sim-auto')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('sim-clock').textContent).toEqual(clock);
    expect(screen.getByTestId('deploy-status')).toHaveTextContent('5 of 5 pods ready');
    expect(screen.getByTestId('terminal-output')).toHaveTextContent('worker-1');
    fireEvent.keyDown(screen.getByTestId('terminal-input'), { key: 'ArrowUp' });
    expect(screen.getByTestId('terminal-input')).toHaveValue('sleep 20');
    run('kubectl get pods');
    expect(done()).toContain('explore');
    expect(exportProgress(progressStore.get(), new Date())).not.toContain('sleep 20');
  });

  it('advances resumed live time, saves automatic transitions and avoids writes for idle ticks', () => {
    vi.useFakeTimers();
    const first = mount();
    tick();
    expect(workspace()).toBeNull();
    run('kubectl scale deployment web --replicas=5');
    first.unmount();
    const second = mount();
    expect(screen.getByTestId('sim-auto')).toHaveAttribute('aria-pressed', 'true');
    tick();
    tick();
    expect(screen.getByTestId('deploy-status')).toHaveTextContent('5 of 5 pods ready');
    expect(done()).toContain('scale');
    const saved = workspace();
    tick();
    expect(workspace()).toBe(saved);
    const clock = screen.getByTestId('sim-clock').textContent;
    fireEvent(window, new Event('pagehide'));
    second.unmount();
    mount();
    expect(screen.getByTestId('sim-clock').textContent).toEqual(clock);
    expect(screen.getByTestId('deploy-status')).toHaveTextContent('5 of 5 pods ready');
    expect(screen.getByTestId('lab-undo')).toBeDisabled();
  });

  it('does not recreate a deleted workspace from an automatic tick or a pending clock save', () => {
    vi.useFakeTimers();
    mount();
    run('kubectl get nodes');
    tick();
    act(() => { progressStore.clearAll(); });
    fireEvent(window, new Event('pagehide'));
    expect(workspace()).toBeNull();
    tick();
    expect(screen.getByTestId('terminal-output')).not.toHaveTextContent('worker-1');
    expect(workspace()).toBeNull();
  });

  it('undoes commands, fail and recover, preserving historical task credit until confirmed start over', () => {
    const view = mount();
    click('sim-auto');
    run('kubectl scale deployment web --replicas=5');
    run('sleep 20');
    click('fail-worker-1');
    click('recover-worker-1');
    click('lab-undo');
    expect(screen.getByTestId('recover-worker-1')).toBeEnabled();
    click('lab-undo');
    expect(screen.getByTestId('fail-worker-1')).toBeEnabled();
    click('lab-undo');
    expect(screen.getByTestId('terminal-output')).not.toHaveTextContent('sleep 20');
    click('lab-undo');
    expect(screen.getByTestId('lab-undo')).toBeDisabled();
    expect(screen.getByTestId('deploy-status')).toHaveTextContent('3 of 3 pods ready');
    expect(done()).toContain('scale');
    expect(screen.getByTestId('prior-task-credit')).toBeVisible();
    run('kubectl get pods');
    click('sim-reset');
    expect(workspace()).toBeNull();
    expect(screen.getByTestId('lab-undo')).toBeDisabled();
    view.unmount();
    mount();
    expect(done()).toContain('scale');
    expect(screen.getByTestId('prior-task-credit')).toBeVisible();
    run('kubectl get nodes');
    expect(done()).not.toContain('explore');
    click('lab-start-over');
    click('lab-start-over-confirm');
    expect(workspace()).toBeNull();
    expect(done()).toEqual([]);
    expect(screen.queryByTestId('prior-task-credit')).toBeNull();
  });

  it('handles corrupt records and failed writes while preserving interactive use', () => {
    vi.useFakeTimers();
    localStorage.setItem(key, '{broken');
    mount();
    expect(screen.getByRole('alert')).toHaveTextContent('could not be read');
    tick();
    expect(workspace()).toBe('{broken');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw Error('quota'); });
    click('fail-worker-2');
    expect(screen.getByRole('alert')).toHaveTextContent('could not be saved');
    expect(screen.getByTestId('recover-worker-2')).toBeVisible();
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => { throw Error('blocked'); });
    click('sim-reset');
    expect(screen.getByRole('alert')).toHaveTextContent('could not remove');
    expect(screen.getByTestId('fail-worker-2')).toBeEnabled();
  });

  it('retains damaged rollout and worker state and rejects untrusted records', () => {
    let cluster = drainNode(startCluster(), 'worker-1');
    cluster = advance(failNode(cluster, 'worker-2'), 1);
    cluster = advance(setImage(cluster, 'web', 'shop/web:1.6.0'), 5);
    const frame = { cluster, term: emptyTerminal(), listed: new Set(['pods' as const]) };
    expect(saveCluster(frame, true)).toBe(true);
    expect(loadCluster()).toEqual({ ...frame, auto: true });
    const original = JSON.parse(workspace()!);
    for (const broken of [
      { ...original, version: 2 }, { ...original, auto: 'false' }, { ...original, listed: ['bad'] },
      { ...original, cluster: { ...cluster, deployments: [] } },
      { ...original, cluster: { ...cluster, deployments: [{ ...cluster.deployments[0], replicas: 1e6 }] } },
      { ...original, cluster: { ...cluster, nodes: [null, 1, 2] } },
      { ...original, cluster: { ...cluster, pods: [{ ...cluster.pods[0], phase: 'fake' }] } },
      { ...original, cluster: { ...cluster, actions: [42] } },
      { ...original, term: { history: ['x'.repeat(400)], lines: [] } },
    ]) {
      localStorage.setItem(key, JSON.stringify(broken));
      expect(loadCluster()).toBe('invalid');
    }
    localStorage.setItem(key, 'x'.repeat(400_000));
    expect(loadCluster()).toBe('invalid');
    progressStore.replace(emptyProgress());
    expect(workspace()).toBeNull();
  });
});
