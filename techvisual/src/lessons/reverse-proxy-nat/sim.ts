/** Source NAT port use, and how an app behind a reverse proxy learns the client's IP. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

/** Usable source ports per public IP for one destination (1024–65535). */
export const PORTS_PER_IP = 64_512;

/** Private hosts behind a NAT gateway open connections to the same API (one IP and port). */
export function natPorts(hosts: number, connsPerHost: number, publicIps: number) {
  const mappings = hosts * connsPerHost;
  const available = publicIps * PORTS_PER_IP;
  const usage = Math.round((mappings / available) * 100);
  const failed = Math.max(0, mappings - available);
  return { mappings, available, usage, failed, key: failed > 0 ? 'exhausted' : usage >= 70 ? 'high' : 'fine' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'nat-exp',
  controls: [
    { kind: 'slider', id: 'hosts', labelKey: 'exp.hosts', min: 10, max: 500, step: 10, initial: 100 },
    { kind: 'slider', id: 'conns', labelKey: 'exp.conns', min: 10, max: 1000, step: 10, initial: 300 },
    { kind: 'choice', id: 'ips', labelKey: 'exp.ips', options: [{ value: '1', labelKey: 'exp.ips.1' }, { value: '2', labelKey: 'exp.ips.2' }, { value: '4', labelKey: 'exp.ips.4' }], initial: '1' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = natPorts(x.hosts as number, x.conns as number, Number(x.ips));
    return {
      status: r.key === 'fine' ? 'ok' : r.key === 'high' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.mappings', value: r.mappings },
        { labelKey: 'exp.m.available', value: r.available },
        { labelKey: 'exp.m.usage', value: `${Math.min(r.usage, 100)}%`, tone: r.key === 'fine' ? 'ok' : r.key === 'high' ? 'warn' : 'bad' },
        { labelKey: 'exp.m.failed', value: r.failed, tone: r.failed ? 'bad' : 'ok' },
      ],
    };
  },
};

export type Header = 'none' | 'xff';
export type Trust = 'rightmost' | 'leftmost';

/**
 * The real client is 198.51.100.23; the proxy is 10.0.0.5. With 'xff' the proxy appends the address it saw to X-Forwarded-For.
 * The app takes either the entry the proxy added (rightmost) or the first entry (leftmost), which the client can write itself.
 */
export function clientIp(header: Header, trust: Trust, spoof: boolean) {
  if (header === 'none') return { seen: '10.0.0.5', key: 'proxyIp' };
  if (trust === 'rightmost') return { seen: '198.51.100.23', key: 'real' };
  return spoof ? { seen: '1.2.3.4', key: 'spoofed' } : { seen: '198.51.100.23', key: 'fragile' };
}

export const BREAK_IT: PanelModel = {
  testId: 'nat-break',
  controls: [
    { kind: 'choice', id: 'header', labelKey: 'break.header', options: [{ value: 'none', labelKey: 'break.header.none' }, { value: 'xff', labelKey: 'break.header.xff' }], initial: 'xff' },
    { kind: 'choice', id: 'trust', labelKey: 'break.trust', options: [{ value: 'leftmost', labelKey: 'break.trust.leftmost' }, { value: 'rightmost', labelKey: 'break.trust.rightmost' }], initial: 'leftmost' },
    { kind: 'toggle', id: 'spoof', labelKey: 'break.spoof', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = clientIp(x.header as Header, x.trust as Trust, x.spoof as boolean);
    return {
      status: r.key === 'real' ? 'ok' : r.key === 'fragile' || r.key === 'proxyIp' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.seen', value: r.seen, tone: r.key === 'real' ? 'ok' : r.key === 'spoofed' ? 'bad' : 'warn' },
      ],
    };
  },
};
