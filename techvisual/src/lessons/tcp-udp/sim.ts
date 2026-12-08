/** TCP vs UDP under packet loss, and what connecting to open, closed or filtered ports looks like. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Protocol = 'tcp' | 'udp';
export type App = 'file' | 'call';

/** TCP resends lost segments (data complete, but stalls); UDP does not (data missing, no stalls). 50 ms base latency. */
export function transfer(protocol: Protocol, lossPercent: number, app: App) {
  const delivered = protocol === 'tcp' ? 100 : 100 - lossPercent;
  const stallMs = protocol === 'tcp' && lossPercent > 0 ? 200 + lossPercent * 20 : 0;
  let key: string;
  if (app === 'file') key = protocol === 'tcp' ? (lossPercent >= 10 ? 'fileSlow' : 'fileOk') : lossPercent > 0 ? 'fileCorrupt' : 'fileOk';
  else key = protocol === 'udp' ? (lossPercent > 5 ? 'callChoppy' : 'callOk') : stallMs > 250 ? 'callFrozen' : 'callOk';
  return { delivered, stallMs, key };
}

const BAD = new Set(['fileCorrupt', 'callFrozen']);
const WARN = new Set(['fileSlow', 'callChoppy']);

export const EXPERIMENT: PanelModel = {
  testId: 'tcp-exp',
  controls: [
    { kind: 'choice', id: 'app', labelKey: 'exp.app', options: [{ value: 'call', labelKey: 'exp.app.call' }, { value: 'file', labelKey: 'exp.app.file' }], initial: 'call' },
    { kind: 'choice', id: 'protocol', labelKey: 'exp.protocol', options: [{ value: 'tcp', labelKey: 'exp.protocol.tcp' }, { value: 'udp', labelKey: 'exp.protocol.udp' }], initial: 'tcp' },
    { kind: 'slider', id: 'loss', labelKey: 'exp.loss', min: 0, max: 20, step: 1, initial: 5, unitKey: 'exp.percent' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = transfer(x.protocol as Protocol, x.loss as number, x.app as App);
    return {
      status: BAD.has(r.key) ? 'overloaded' : WARN.has(r.key) ? 'busy' : 'ok',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.delivered', value: `${r.delivered}%`, tone: r.delivered < 100 ? 'warn' : 'ok' },
        { labelKey: 'exp.m.stall', value: r.stallMs, tone: r.stallMs > 250 ? 'bad' : 'ok' },
      ],
    };
  },
};

export type Port = 'open' | 'closed' | 'filtered';

/** Connecting to port 443 on a server, 40 ms round trip. A filtered port silently drops packets; the client gives up after 10 s. */
export function connect(port: Port, protocol: Protocol) {
  if (protocol === 'udp') return { resultKey: port === 'closed' ? 'icmp' : 'silence', ms: port === 'closed' ? 40 : 0, key: 'udpUnknown' };
  if (port === 'open') return { resultKey: 'connected', ms: 40, key: 'connected' };
  if (port === 'closed') return { resultKey: 'refused', ms: 40, key: 'refused' };
  return { resultKey: 'timeout', ms: 10_000, key: 'timeout' };
}

export const BREAK_IT: PanelModel = {
  testId: 'tcp-break',
  controls: [
    {
      kind: 'choice', id: 'port', labelKey: 'break.port',
      options: [{ value: 'open', labelKey: 'break.port.open' }, { value: 'closed', labelKey: 'break.port.closed' }, { value: 'filtered', labelKey: 'break.port.filtered' }],
      initial: 'filtered',
    },
    { kind: 'choice', id: 'protocol', labelKey: 'break.protocol', options: [{ value: 'tcp', labelKey: 'exp.protocol.tcp' }, { value: 'udp', labelKey: 'exp.protocol.udp' }], initial: 'tcp' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = connect(x.port as Port, x.protocol as Protocol);
    return {
      status: r.key === 'connected' ? 'ok' : r.key === 'timeout' ? 'overloaded' : 'busy',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.result', value: `@break.result.${r.resultKey}` },
        { labelKey: 'break.m.time', value: r.ms, tone: r.ms > 1000 ? 'bad' : 'ok' },
      ],
    };
  },
};
