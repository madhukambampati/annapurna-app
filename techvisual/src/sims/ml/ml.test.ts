import { describe, expect, it } from 'vitest';
import { script } from '../shared/labSim';
import { ML_SIM, scores } from './ml';

const run = (lines: string[]) => script(ML_SIM, lines);

describe('ml simulation', () => {
  it('validation accuracy peaks at a middle depth', () => {
    const v = (d: number) => scores('tree', d, false).val;
    expect(v(5)).toBeGreaterThan(v(1));
    expect(v(5)).toBeGreaterThan(v(20));
    expect(scores('tree', 20, false).train - v(20)).toBeGreaterThan(0.1);
  });

  it('training fails on missing values and leaks until the column is dropped', () => {
    expect(run(['train --model tree --max-depth 5']).out.join(' ')).toContain('NaN');
    expect(run(['data fill monthly_spend median', 'train --model tree --max-depth 5']).out.join(' ')).toContain('cancellation_date 0.93');
    expect(run(['data fill monthly_spend median', 'train', 'deploy']).out.join(' ')).toContain('not available at prediction time');
  });

  it('repeated test evaluation warns', () => {
    expect(run(['data fill monthly_spend median', 'data drop cancellation_date', 'train', 'evaluate --test', 'evaluate --test']).out.join(' ')).toContain('less independent');
  });

  it('a full walkthrough completes every task', () => {
    const lines = [
      'data describe', 'data nulls', 'data fill monthly_spend median', 'train --model tree --max-depth 5', 'data corr', 'data drop cancellation_date',
      'train --model tree --max-depth 20', 'train --model tree --max-depth 5', 'evaluate --test', 'deploy', 'monitor --week 8', 'retrain --include-recent', 'monitor --week 8',
    ];
    const { world } = run(lines);
    expect(Object.entries(ML_SIM.checks).filter(([, c]) => c(world, lines)).map(([k]) => k).sort()).toEqual(Object.keys(ML_SIM.checks).sort());
  });
});
