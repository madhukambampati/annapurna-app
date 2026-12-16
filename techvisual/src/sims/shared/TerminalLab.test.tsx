import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { findLab } from '../../data/labs';
import { progressStore } from '../../platform/progress/store';
import EvalLab from '../ai-eval/EvalLab';
import KubernetesLab from '../kubernetes/KubernetesLab';
import { LabTasks } from './TerminalLab';

afterEach(() => {
  cleanup();
  progressStore.clearAll();
});

function command(value: string) {
  fireEvent.change(screen.getByTestId('terminal-input'), { target: { value } });
  fireEvent.click(screen.getByTestId('terminal-run'));
}

it('explains why independent tasks earn credit out of order in a full terminal lab', () => {
  const lab = findLab('ai-evaluation')!;
  render(<EvalLab lab={lab} />);
  expect(screen.getByText(/independent tasks in any order/)).toBeVisible();
  command('eval run --top-k 5');
  expect(progressStore.get().labs[lab.id]?.tasks).toEqual(['topk']);
});

it('avoids promising any-order credit in other task lists', () => {
  render(<LabTasks lab={findLab('quantum-circuits')!} done={[]} />);
  expect(screen.queryByText(/independent tasks in any order/)).toBeNull();
});

it('shows how to regain capacity and prevents credit for reopening a worker too soon', () => {
  const lab = findLab('kubernetes-cluster')!;
  render(<KubernetesLab lab={lab} />);
  fireEvent.click(screen.getByTestId('sim-auto'));
  command('kubectl scale deployment web --replicas=5');
  command('sleep 20');
  fireEvent.click(screen.getByTestId('fail-worker-2'));
  command('sleep 60');
  command('kubectl drain worker-1 --ignore-daemonsets');
  command('sleep 30');
  expect(screen.getByTestId('drain-advice')).toHaveTextContent(/4 of 5.*Recover worker-2/);
  command('kubectl uncordon worker-1');
  command('sleep 20');
  expect(progressStore.get().labs[lab.id]?.tasks).not.toContain('drain');
  expect(screen.getByTestId('drain-advice')).toHaveTextContent(/reopened before web was ready/);
  fireEvent.click(screen.getByTestId('recover-worker-2'));
  command('kubectl drain worker-1 --ignore-daemonsets');
  command('sleep 30');
  expect(screen.getByTestId('drain-advice')).toHaveTextContent(/now uncordon worker-1/);
  command('kubectl uncordon worker-1');
  expect(progressStore.get().labs[lab.id]?.tasks).toContain('drain');
  expect(screen.queryByTestId('drain-advice')).toBeNull();
});
