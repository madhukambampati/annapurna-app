/** Which earlier word a token attends to, and how attention cost grows with context length. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** In "The trophy did not fit in the suitcase because it was too big", what does "it" attend to most? */
export function resolve(sentenceEnd: string, heads: number) {
  const target = sentenceEnd === 'big' ? 'trophy' : 'suitcase';
  const confidence = Math.min(95, 55 + heads * 5);
  const key = confidence >= 80 ? 'clear' : 'unsure';
  return { target, confidence, key };
}

/** Attention compares every token with every other: cost grows with the square of length. */
export function cost(tokens: number, kvCache: boolean) {
  const pairsMillions = Math.round((tokens * tokens) / 1e6);
  const msPerToken = Math.round((kvCache ? tokens / 1000 : (tokens * tokens) / 2e6) * 10) / 10;
  const key = msPerToken <= 50 ? 'fast' : msPerToken <= 500 ? 'slow' : 'tooSlow';
  return { pairsMillions, msPerToken, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'attn-exp',
  controls: [
    { kind: 'choice', id: 'end', labelKey: 'exp.end', options: [{ value: 'big', labelKey: 'exp.end.big' }, { value: 'small', labelKey: 'exp.end.small' }], initial: 'big' },
    { kind: 'slider', id: 'heads', labelKey: 'exp.heads', min: 1, max: 8, step: 1, initial: 1, unitKey: 'exp.heads.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = resolve(x.end as string, x.heads as number);
    const level = ({'clear': 'ok', 'unsure': 'busy'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.target', value: r.target === 'trophy' ? '@exp.trophy' : '@exp.suitcase' },
        { labelKey: 'exp.m.conf', value: r.confidence, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'attn-break',
  controls: [
    { kind: 'slider', id: 'tokens', labelKey: 'break.tokens', min: 1000, max: 128000, step: 1000, initial: 16000, unitKey: 'break.tokens.unit' },
    { kind: 'toggle', id: 'kv', labelKey: 'break.kv', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = cost(x.tokens as number, x.kv as boolean);
    const level = ({'fast': 'ok', 'slow': 'busy', 'tooSlow': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.pairs', value: r.pairsMillions },
        { labelKey: 'break.m.ms', value: r.msPerToken, tone: TONE[level] },
      ],
    };
  },
};
