/** A simplified Docker layer cache and image-size model for a Node.js app. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Change = 'none' | 'source' | 'dependencies' | 'base';
type Input = 'base' | 'deps' | 'source' | 'all';

interface Layer { id: string; seconds: number; inputs: Input[] }

const FROM: Layer = { id: 'from', seconds: 15, inputs: ['base'] };
const WORKDIR: Layer = { id: 'workdir', seconds: 0, inputs: [] };
const COPY_PKG: Layer = { id: 'copyPkg', seconds: 1, inputs: ['deps'] };
const NPM_CI: Layer = { id: 'npmCi', seconds: 60, inputs: [] };
const COPY_ALL: Layer = { id: 'copyAll', seconds: 2, inputs: ['all'] };
const BUILD: Layer = { id: 'build', seconds: 20, inputs: [] };
const GOOD: Layer[] = [FROM, WORKDIR, COPY_PKG, NPM_CI, COPY_ALL, BUILD];
const BAD: Layer[] = [FROM, WORKDIR, COPY_ALL, NPM_CI, BUILD];

function touches(change: Change, inputs: Input[]): boolean {
  if (change === 'none') return false;
  return inputs.some((i) => i === change || (i === 'deps' && change === 'dependencies') || (i === 'all' && (change === 'source' || change === 'dependencies')));
}

/** A layer is rebuilt when its own inputs changed or any earlier layer was rebuilt. */
export function build(change: Change, copyAllFirst: boolean) {
  let broken = false;
  const layers = (copyAllFirst ? BAD : GOOD).map((l) => {
    broken = broken || touches(change, l.inputs);
    return { id: l.id, rebuilt: broken, seconds: broken ? l.seconds : 0 };
  });
  return { layers, seconds: layers.reduce((s, l) => s + l.seconds, 0), rebuilt: layers.filter((l) => l.rebuilt).length };
}

export const EXPERIMENT: PanelModel = {
  testId: 'layers-exp',
  controls: [
    { kind: 'choice', id: 'change', labelKey: 'exp.change', options: (['none', 'source', 'dependencies', 'base'] as const).map((v) => ({ value: v, labelKey: `exp.change.${v}` })), initial: 'none' },
    { kind: 'toggle', id: 'copyAllFirst', labelKey: 'exp.copyAllFirst', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const change = x.change as Change;
    const r = build(change, x.copyAllFirst as boolean);
    const npmRebuilt = r.layers.some((l) => l.id === 'npmCi' && l.rebuilt);
    const key = r.rebuilt === 0 ? 'cached' : change === 'source' && npmRebuilt ? 'wasted' : 'rebuilt';
    return {
      status: key === 'cached' ? 'ok' : key === 'wasted' ? 'overloaded' : 'busy',
      statusKey: `exp.status.${key}`,
      metrics: [
        { labelKey: 'exp.m.time', value: `${r.seconds} s`, ...(r.seconds >= 60 ? { tone: 'warn' as const } : {}) },
        { labelKey: 'exp.m.rebuilt', value: `${r.rebuilt} / ${r.layers.length}` },
      ],
      table: {
        headKeys: ['exp.col.instruction', 'exp.col.cache', 'exp.col.time'],
        rows: r.layers.map((l) => ({ cells: [`@exp.layer.${l.id}`, l.rebuilt ? '@exp.rebuilt' : '@exp.cached', `${l.seconds} s`], ...(l.rebuilt ? { tone: 'warn' as const } : { tone: 'ok' as const }) })),
      },
    };
  },
};

export function image(i: { fullBase: boolean; noDockerignore: boolean; secretInLayer: boolean; runAsRoot: boolean }) {
  const mb = (i.fullBase ? 1100 : 220) + 180 + 15 + (i.noDockerignore ? 420 : 0);
  const ev: NonNullable<Outcome['events']> = [];
  if (i.fullBase) ev.push({ key: 'break.event.fullBase', tone: 'warn' });
  if (i.noDockerignore) ev.push({ key: 'break.event.noIgnore', tone: 'warn' }, { key: 'break.event.noIgnoreCache', tone: 'warn' });
  if (i.secretInLayer) ev.push({ key: 'break.event.secret', tone: 'bad' }, { key: 'break.event.secretHistory', tone: 'bad' });
  if (i.runAsRoot) ev.push({ key: 'break.event.root', tone: 'warn' });
  const key = i.secretInLayer ? 'secret' : ev.length ? 'issues' : 'clean';
  return { mb, key, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'layers-break',
  controls: [
    { kind: 'toggle', id: 'fullBase', labelKey: 'break.fullBase', initial: false },
    { kind: 'toggle', id: 'noDockerignore', labelKey: 'break.noDockerignore', initial: false },
    { kind: 'toggle', id: 'secretInLayer', labelKey: 'break.secretInLayer', initial: false },
    { kind: 'toggle', id: 'runAsRoot', labelKey: 'break.runAsRoot', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = image({ fullBase: x.fullBase as boolean, noDockerignore: x.noDockerignore as boolean, secretInLayer: x.secretInLayer as boolean, runAsRoot: x.runAsRoot as boolean });
    return {
      status: r.key === 'clean' ? 'ok' : r.key === 'issues' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.size', value: `${r.mb} MB`, ...(r.mb > 500 ? { tone: 'warn' as const } : {}) },
        { labelKey: 'break.m.secret', value: x.secretInLayer ? '@break.yes' : '@break.no', ...(x.secretInLayer ? { tone: 'bad' as const } : { tone: 'ok' as const }) },
      ],
      events: r.events,
    };
  },
};
