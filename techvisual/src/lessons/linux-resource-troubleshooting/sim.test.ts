import { describe, expect, it } from 'vitest';
import { EXPERIMENT, memory, RIGHT } from './sim';

describe('choosing the tool', () => {
  it('each problem has one tool that shows its cause', () => {
    expect(RIGHT).toEqual({ cpu: 'top', mem: 'free', disk: 'df', inodes: 'dfi' });
    expect(EXPERIMENT.evaluate({ problem: 'inodes', tool: 'df' }).status).toBe('busy');
    expect(EXPERIMENT.evaluate({ problem: 'inodes', tool: 'dfi' }).status).toBe('ok');
  });
});

describe('free vs available', () => {
  it('low free memory with plenty available is just cache', () => {
    const r = memory(3, true, false);
    expect(r.free).toBeLessThan(1);
    expect(r.available).toBe(4.5);
    expect(r.key).toBe('cacheFine');
  });
  it('the OOM killer acts when the app needs more than the machine has and there is no swap', () => {
    expect(memory(8, false, false).key).toBe('oom');
    expect(memory(8, false, true)).toMatchObject({ key: 'swapping', swapUsed: 0.5 });
  });
});
