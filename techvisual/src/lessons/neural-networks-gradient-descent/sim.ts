/** How the learning rate decides whether training converges, crawls or diverges, and how early stopping prevents overfitting. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Loss after 50 epochs of gradient descent on a simple bowl-shaped loss, starting at 1.0. */
export function train(lr: number, epochs: number) {
  const factor = Math.abs(1 - 2 * lr);
  const loss = Math.min(99, Math.pow(factor, epochs));
  const key = factor >= 1 ? 'diverged' : loss > 0.1 ? 'slow' : 'converged';
  return { loss: Number(loss.toFixed(3)), key };
}

/** Validation loss with or without early stopping, training for 100 epochs. */
export function earlyStop(stop: boolean) {
  const bestEpoch = 30;
  const finalEpoch = stop ? 35 : 100;
  const valLoss = stop ? 0.21 : 0.38;
  const key = stop ? 'stopped' : 'overtrained';
  return { bestEpoch, finalEpoch, valLoss, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'nn-exp',
  controls: [
    { kind: 'slider', id: 'lr', labelKey: 'exp.lr', min: 0.01, max: 1.1, step: 0.01, initial: 0.02, unitKey: 'exp.lr.unit' },
    { kind: 'slider', id: 'epochs', labelKey: 'exp.epochs', min: 10, max: 200, step: 10, initial: 50, unitKey: 'exp.epochs.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = train(x.lr as number, x.epochs as number);
    const level = ({'converged': 'ok', 'slow': 'busy', 'diverged': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.loss', value: r.loss, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'nn-break',
  controls: [
    { kind: 'toggle', id: 'stop', labelKey: 'break.stop', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = earlyStop(x.stop as boolean);
    const level = ({'stopped': 'ok', 'overtrained': 'busy'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.epoch', value: r.finalEpoch },
        { labelKey: 'break.m.val', value: r.valLoss, tone: TONE[level] },
      ],
    };
  },
};
