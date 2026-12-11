import { describe, expect, it } from 'vitest';
import { LABS } from '../../data/labs';
import { script } from '../shared/labSim';
import { INFERENCE_SIM } from './lab';
import { benchmark, DEFAULT_SERVING, KV_BYTES_PER_TOKEN, TARGET_TTFT_MS } from './serving';

describe('inference serving model', () => {
  it('computes KV capacity from the model shape and respects the declared device memory', () => {
    expect(KV_BYTES_PER_TOKEN * 8192).toBe(1024 ** 3);
    const result = benchmark({ ...DEFAULT_SERVING, weights: 'int4', promptTokens: 8192, vram: 8, scheduler: 'continuous' }, 'steady');
    expect(result.loaded).toBe(true);
    expect(result.peakGiB).toBeLessThanOrEqual(8);
    expect(result.completed + result.rejected).toBe(result.sent);
    expect(result.requests).toHaveLength(result.sent);
  });

  it('replays a fixed workload across scheduling modes and measures queueing', () => {
    const baseline = benchmark(DEFAULT_SERVING, 'steady');
    const continuous = benchmark({ ...DEFAULT_SERVING, scheduler: 'continuous' }, 'steady');
    expect(baseline.completed).toBe(12);
    expect(continuous.completed).toBe(baseline.completed);
    expect(continuous.tokensPerSecond).toBeGreaterThan(baseline.tokensPerSecond);
    expect(continuous.ttftP95).toBeLessThan(TARGET_TTFT_MS);
    expect(baseline.ttftP95).toBeGreaterThan(TARGET_TTFT_MS);
    expect(benchmark(DEFAULT_SERVING, 'steady')).toEqual(baseline);
    for (const req of continuous.requests) {
      expect(req.totalMs).toBeGreaterThanOrEqual(req.ttftMs!);
      expect(req.ttftMs).toBeGreaterThan(req.queueMs!);
    }
  });

  it('separates weight-load failure and overload from successful request latency', () => {
    const startup = benchmark({ ...DEFAULT_SERVING, vram: 16 }, 'steady');
    expect(startup.loaded).toBe(false);
    expect(startup.ttftP95).toBeNull();
    expect(startup.tokensPerSecond).toBe(0);
    expect(startup.requests.every((r) => r.rejection === 'model-does-not-fit')).toBe(true);
    const burst = benchmark({ ...DEFAULT_SERVING, vram: 16, weights: 'int8', promptTokens: 8192, scheduler: 'continuous' }, 'burst');
    expect(burst.loaded).toBe(true);
    expect(burst.rejected).toBeGreaterThan(0);
    expect(burst.requests.some((r) => r.rejection === 'queue-full')).toBe(true);
    expect(burst.completed + burst.rejected).toBe(burst.sent);
  });
});

describe('inference lab assessment', () => {
  it('rejects unsupported configuration and requires a comparable observed run', () => {
    const fresh = INFERENCE_SIM.initial();
    for (const words of [['set', 'vram', '999'], ['benchmark', 'steady', '--live'], ['show', 'requests']]) {
      expect(INFERENCE_SIM.run(fresh, words)).toMatchObject({ error: true, world: fresh });
    }
    const changeWorkload = script(INFERENCE_SIM, ['benchmark steady', 'set prompt 2048', 'set scheduler continuous', 'benchmark steady']);
    expect(INFERENCE_SIM.checks.compare!(changeWorkload.world, [])).toBe(false);
  });

  it('completes all published tasks using recorded measurements and requests', () => {
    const lab = LABS.find((item) => item.id === 'inference-serving')!;
    const commands = [
      'benchmark steady', 'set scheduler continuous', 'benchmark steady',
      'set vram 16', 'benchmark steady', 'set weights int8', 'benchmark steady',
      'set prompt 8192', 'benchmark burst',
    ];
    const partial = script(INFERENCE_SIM, commands);
    expect(INFERENCE_SIM.checks.overload!(partial.world, commands)).toBe(false);
    const { world, out } = script(INFERENCE_SIM, [...commands, 'show requests']);
    expect(out.some((line) => line.includes('queue-full'))).toBe(true);
    for (const task of lab.tasks) expect(INFERENCE_SIM.checks[task.id]!(world, commands), task.id).toBe(true);
  });
});
