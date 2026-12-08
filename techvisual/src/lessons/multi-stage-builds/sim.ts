/** Image size, pull time and vulnerability count for different base images and build styles. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

const BASE: Record<string, { mb: number; cves: number }> = { full: { mb: 1100, cves: 180 }, slim: { mb: 210, cves: 40 }, distroless: { mb: 45, cves: 4 } };

/** A Node service: the full image keeps the toolchain and dev dependencies; multi-stage copies only the build output and production dependencies. */
export function image(base: string, multiStage: boolean, mbps: number) {
  const b = BASE[base] ?? { mb: 1100, cves: 180 };
  const extra = multiStage ? 60 : 450;
  const mb = b.mb + extra;
  const cves = b.cves + (multiStage ? 0 : 35);
  const pullSec = Math.round((mb * 8) / mbps);
  const key = mb > 800 ? 'bloated' : mb > 250 ? 'okay' : 'lean';
  return { mb, cves, pullSec, key };
}

/** COPY . . without a .dockerignore sends node_modules and .git to the builder and can bake secrets into a layer. */
export function context(dockerignore: boolean, envFile: boolean) {
  const mb = dockerignore ? 3 : 640;
  const leaked = envFile && !dockerignore;
  const key = leaked ? 'secretLeak' : dockerignore ? 'clean' : 'slowBuild';
  return { mb, leaked, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'image-exp',
  controls: [
    { kind: 'choice', id: 'base', labelKey: 'exp.base', options: [{ value: 'full', labelKey: 'exp.base.full' }, { value: 'slim', labelKey: 'exp.base.slim' }, { value: 'distroless', labelKey: 'exp.base.distroless' }], initial: 'full' },
    { kind: 'toggle', id: 'multi', labelKey: 'exp.multi', initial: false },
    { kind: 'slider', id: 'mbps', labelKey: 'exp.mbps', min: 50, max: 1000, step: 50, initial: 200, unitKey: 'exp.mbps.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = image(x.base as string, x.multi as boolean, x.mbps as number);
    const level = ({'lean': 'ok', 'okay': 'busy', 'bloated': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.mb', value: r.mb, tone: TONE[level] },
        { labelKey: 'exp.m.cves', value: r.cves },
        { labelKey: 'exp.m.pull', value: r.pullSec },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'context-break',
  controls: [
    { kind: 'toggle', id: 'ignore', labelKey: 'break.ignore', initial: false },
    { kind: 'toggle', id: 'env', labelKey: 'break.env', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = context(x.ignore as boolean, x.env as boolean);
    const level = ({'clean': 'ok', 'slowBuild': 'busy', 'secretLeak': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.ctx', value: r.mb },
        { labelKey: 'break.m.leak', value: r.leaked ? '@break.yes' : '@break.no', tone: TONE[level] },
      ],
    };
  },
};
