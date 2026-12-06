/** How traffic reaches pods through Service types and Ingress, and common misconfigurations. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Exposure = 'clusterIP' | 'nodePort' | 'loadBalancer' | 'ingress';
export type From = 'pod' | 'internet';

const HOPS: Record<Exposure, string[]> = {
  clusterIP: ['dns', 'clusterIp', 'pod'],
  nodePort: ['nodePort', 'clusterIp', 'pod'],
  loadBalancer: ['cloudLb', 'nodePort', 'clusterIp', 'pod'],
  ingress: ['cloudLb', 'controller', 'rule', 'clusterIp', 'pod'],
};
const LBS_FOR_FIVE: Record<Exposure, number> = { clusterIP: 0, nodePort: 0, loadBalancer: 5, ingress: 1 };

export function route(exposure: Exposure, from: From) {
  if (from === 'pod') return { key: 'internal', hops: HOPS.clusterIP };
  if (exposure === 'clusterIP') return { key: 'unreachable', hops: [] as string[] };
  if (exposure === 'nodePort') return { key: 'nodePort', hops: HOPS.nodePort };
  return { key: 'public', hops: HOPS[exposure] };
}

export const EXPERIMENT: PanelModel = {
  testId: 'svc-exp',
  controls: [
    { kind: 'choice', id: 'exposure', labelKey: 'exp.exposure', options: (['clusterIP', 'nodePort', 'loadBalancer', 'ingress'] as const).map((v) => ({ value: v, labelKey: `exp.exposure.${v}` })), initial: 'clusterIP' },
    { kind: 'choice', id: 'from', labelKey: 'exp.from', options: (['pod', 'internet'] as const).map((v) => ({ value: v, labelKey: `exp.from.${v}` })), initial: 'pod' },
  ],
  evaluate(x: Inputs): Outcome {
    const exposure = x.exposure as Exposure;
    const r = route(exposure, x.from as From);
    return {
      status: r.key === 'unreachable' ? 'overloaded' : r.key === 'nodePort' ? 'busy' : 'ok',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.address', value: `@exp.address.${r.key === 'internal' ? 'internal' : r.key === 'unreachable' ? 'none' : exposure}` },
        { labelKey: 'exp.m.lbs', value: String(LBS_FOR_FIVE[exposure]), ...(LBS_FOR_FIVE[exposure] > 1 ? { tone: 'warn' as const } : {}) },
      ],
      table: {
        headKeys: ['exp.col.step', 'exp.col.hop'],
        rows: r.hops.length ? r.hops.map((h, i) => ({ cells: [String(i + 1), `@exp.hop.${h}`] })) : [{ cells: ['–', '@exp.hop.blocked'], tone: 'bad' as const }],
      },
    };
  },
};

export function request(i: { selectorTypo: boolean; wrongTargetPort: boolean; wrongPath: boolean; readyPods: number }) {
  const endpoints = i.selectorTypo ? 0 : i.readyPods;
  const ev: NonNullable<Outcome['events']> = [];
  let code: number;
  if (i.wrongPath) {
    code = 404;
    ev.push({ key: 'break.event.path', tone: 'bad' });
  } else if (endpoints === 0) {
    code = 503;
    ev.push({ key: i.selectorTypo ? 'break.event.selector' : 'break.event.noneReady', tone: 'bad' });
  } else if (i.wrongTargetPort) {
    code = 502;
    ev.push({ key: 'break.event.port', tone: 'bad' });
  } else {
    code = 200;
    ev.push(endpoints < 3 ? { key: 'break.event.degraded', tone: 'warn', vars: { n: endpoints } } : { key: 'break.event.ok', tone: 'ok' });
  }
  const key = code !== 200 ? 'failing' : endpoints < 3 ? 'degraded' : 'healthy';
  return { code, endpoints, key, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'svc-break',
  controls: [
    { kind: 'slider', id: 'readyPods', labelKey: 'break.readyPods', min: 0, max: 3, initial: 3 },
    { kind: 'toggle', id: 'selectorTypo', labelKey: 'break.selectorTypo', initial: false },
    { kind: 'toggle', id: 'wrongTargetPort', labelKey: 'break.wrongTargetPort', initial: false },
    { kind: 'toggle', id: 'wrongPath', labelKey: 'break.wrongPath', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = request({ selectorTypo: x.selectorTypo as boolean, wrongTargetPort: x.wrongTargetPort as boolean, wrongPath: x.wrongPath as boolean, readyPods: x.readyPods as number });
    return {
      status: r.key === 'healthy' ? 'ok' : r.key === 'degraded' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.code', value: String(r.code), ...(r.code === 200 ? { tone: 'ok' as const } : { tone: 'bad' as const }) },
        { labelKey: 'break.m.endpoints', value: `${r.endpoints} / 3`, ...(r.endpoints < 3 ? { tone: 'warn' as const } : {}) },
      ],
      events: r.events,
    };
  },
};
