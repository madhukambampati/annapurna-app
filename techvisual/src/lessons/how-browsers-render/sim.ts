/** Illustrative mobile timings for a heading followed by a larger banner. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** The banner is the LCP candidate here. Real browsers can overlap its download with parsing. */
export function renderTimings(script: string, imageKb: number) {
  const scriptMs = script === 'blocking' ? 1200 : script === 'defer' ? 150 : 0;
  const fcp = 600 + scriptMs;
  const imageMs = Math.round(imageKb * 2.2);
  const lcp = fcp + imageMs;
  const key = lcp <= 2500 ? 'good' : lcp <= 4000 ? 'needs-work' : 'poor';
  return { fcp, lcp, key };
}

/** Layout work when JavaScript changes the page in a loop. */
export function layoutThrash(pattern: string) {
  const layouts = pattern === 'interleaved' ? 100 : 1;
  const frameMs = 4 + layouts * 0.6;
  const key = frameMs <= 16 ? 'smooth' : 'janky';
  return { layouts, frameMs: Math.round(frameMs), key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'render-exp',
  controls: [
    { kind: 'choice', id: 'script', labelKey: 'exp.script', options: [{ value: 'blocking', labelKey: 'exp.script.blocking' }, { value: 'defer', labelKey: 'exp.script.defer' }, { value: 'none', labelKey: 'exp.script.none' }], initial: 'blocking' },
    { kind: 'slider', id: 'image', labelKey: 'exp.image', min: 50, max: 1500, step: 50, initial: 900, unitKey: 'exp.image.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = renderTimings(x.script as string, x.image as number);
    const level = ({'good': 'ok', 'needs-work': 'busy', 'poor': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.fcp', value: r.fcp },
        { labelKey: 'exp.m.lcp', value: r.lcp, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'render-break',
  controls: [
    { kind: 'choice', id: 'pattern', labelKey: 'break.pattern', options: [{ value: 'batched', labelKey: 'break.pattern.batched' }, { value: 'interleaved', labelKey: 'break.pattern.interleaved' }], initial: 'batched' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = layoutThrash(x.pattern as string);
    const level = ({'smooth': 'ok', 'janky': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.layouts', value: r.layouts },
        { labelKey: 'break.m.frame', value: r.frameMs, tone: TONE[level] },
      ],
    };
  },
};
