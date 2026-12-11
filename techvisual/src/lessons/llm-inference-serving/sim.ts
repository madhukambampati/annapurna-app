import type { Inputs, PanelModel } from '../../lesson-kit/model';
import { benchmark, DEFAULT_SERVING, TARGET_TTFT_MS, type Scheduler, type Weights } from '../../sims/inference/serving';

const ms = (value: number | null) => value === null ? '—' : `${value} ms`;

export const EXPERIMENT: PanelModel = {
  testId: 'inference-exp',
  controls: [
    { kind: 'choice', id: 'scheduler', labelKey: 'exp.scheduler', initial: 'serial',
      options: [{ value: 'serial', labelKey: 'exp.serial' }, { value: 'continuous', labelKey: 'exp.continuous' }] },
    { kind: 'choice', id: 'prompt', labelKey: 'exp.prompt', initial: '512',
      options: [512, 2048, 8192].map((n) => ({ value: String(n), labelKey: `exp.prompt.${n}` })) },
  ],
  evaluate(inputs: Inputs) {
    const r = benchmark({ ...DEFAULT_SERVING, scheduler: inputs.scheduler as Scheduler, promptTokens: Number(inputs.prompt) }, 'steady');
    const withinTarget = r.ttftP95 !== null && r.ttftP95 <= TARGET_TTFT_MS;
    return {
      status: withinTarget ? 'ok' : 'busy',
      statusKey: withinTarget ? 'exp.status.within' : 'exp.status.slow',
      metrics: [
        { labelKey: 'exp.m.ttft', value: ms(r.ttftP95) },
        { labelKey: 'exp.m.queue', value: ms(r.queueP95) },
        { labelKey: 'exp.m.throughput', value: `${r.tokensPerSecond.toFixed(1)} tokens/s` },
        { labelKey: 'exp.m.peak', value: `${r.peakGiB?.toFixed(2)} GiB` },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'inference-break',
  controls: [
    { kind: 'choice', id: 'weights', labelKey: 'break.weights', initial: 'bf16',
      options: ['bf16', 'int8', 'int4'].map((value) => ({ value, labelKey: `break.weights.${value}` })) },
    { kind: 'choice', id: 'vram', labelKey: 'break.vram', initial: '16',
      options: [8, 16, 24].map((n) => ({ value: String(n), labelKey: `break.vram.${n}` })) },
  ],
  evaluate(inputs: Inputs) {
    const r = benchmark({ ...DEFAULT_SERVING, scheduler: 'continuous', weights: inputs.weights as Weights, vram: Number(inputs.vram), promptTokens: 8192 }, 'burst');
    return {
      status: !r.loaded ? 'overloaded' : r.rejected ? 'busy' : 'ok',
      statusKey: !r.loaded ? 'break.status.load' : r.rejected ? 'break.status.rejected' : 'break.status.served',
      metrics: [
        { labelKey: 'break.m.resident', value: `${r.residentGiB.toFixed(2)} GiB` },
        { labelKey: 'break.m.completed', value: `${r.completed} / ${r.sent}` },
        { labelKey: 'break.m.rejected', value: r.rejected },
        { labelKey: 'break.m.peak', value: r.peakGiB == null ? '—' : `${r.peakGiB.toFixed(2)} GiB` },
      ],
    };
  },
};
