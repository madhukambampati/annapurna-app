/** Which diagnostic tool reveals which fault, and how DNS TTLs delay a migration. Outputs are simplified. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Fault = 'pingBlocked' | 'dns' | 'firewall' | 'serviceDown' | 'tls';
export type Tool = 'dig' | 'ping' | 'nc' | 'curl';
export type Verdict = 'found' | 'clears' | 'passes' | 'misleading';

const OUTPUT: Record<Tool, Record<Fault, [string, Verdict]>> = {
  dig: { pingBlocked: ['resolved', 'passes'], dns: ['nxdomain', 'found'], firewall: ['resolved', 'passes'], serviceDown: ['resolved', 'passes'], tls: ['resolved', 'passes'] },
  ping: { pingBlocked: ['loss', 'misleading'], dns: ['unknownHost', 'found'], firewall: ['replies', 'passes'], serviceDown: ['replies', 'passes'], tls: ['replies', 'passes'] },
  nc: { pingBlocked: ['open', 'clears'], dns: ['cantResolve', 'found'], firewall: ['timeout', 'found'], serviceDown: ['refused', 'found'], tls: ['open', 'passes'] },
  curl: { pingBlocked: ['ok200', 'clears'], dns: ['cantResolve', 'found'], firewall: ['timeout', 'found'], serviceDown: ['refused', 'found'], tls: ['certExpired', 'found'] },
};

/** Run one tool against https://api.example.com when the given fault is present. 'pingBlocked' means the service is healthy but ICMP is filtered. */
export function diagnose(fault: Fault, tool: Tool) {
  const [output, verdict] = OUTPUT[tool][fault];
  return { output, verdict };
}

export const EXPERIMENT: PanelModel = {
  testId: 'net-exp',
  controls: [
    {
      kind: 'choice', id: 'fault', labelKey: 'exp.fault',
      options: [
        { value: 'pingBlocked', labelKey: 'exp.fault.pingBlocked' },
        { value: 'dns', labelKey: 'exp.fault.dns' },
        { value: 'firewall', labelKey: 'exp.fault.firewall' },
        { value: 'serviceDown', labelKey: 'exp.fault.serviceDown' },
        { value: 'tls', labelKey: 'exp.fault.tls' },
      ],
      initial: 'pingBlocked',
    },
    {
      kind: 'choice', id: 'tool', labelKey: 'exp.tool',
      options: [{ value: 'dig', labelKey: 'exp.tool.dig' }, { value: 'ping', labelKey: 'exp.tool.ping' }, { value: 'nc', labelKey: 'exp.tool.nc' }, { value: 'curl', labelKey: 'exp.tool.curl' }],
      initial: 'ping',
    },
  ],
  evaluate(x: Inputs): Outcome {
    const r = diagnose(x.fault as Fault, x.tool as Tool);
    return {
      status: r.verdict === 'misleading' ? 'overloaded' : r.verdict === 'passes' ? 'busy' : 'ok',
      statusKey: `exp.status.${r.verdict}`,
      metrics: [
        { labelKey: 'exp.m.output', value: `@exp.out.${r.output}` },
        { labelKey: 'exp.m.verdict', value: `@exp.verdict.${r.verdict}`, tone: r.verdict === 'misleading' ? 'bad' : r.verdict === 'passes' ? 'warn' : 'ok' },
      ],
    };
  },
};

/** Resolvers cache the old address for up to TTL seconds after a DNS change. Cache ages are spread evenly. */
export function migration(ttlSeconds: number, minutesSince: number) {
  const elapsed = minutesSince * 60;
  const stale = elapsed >= ttlSeconds ? 0 : Math.round((1 - elapsed / ttlSeconds) * 100);
  const minutesLeft = Math.max(0, Math.ceil((ttlSeconds - elapsed) / 60));
  return { stale, minutesLeft, key: stale === 0 ? 'done' : stale < 50 ? 'mostly' : 'mostlyOld' };
}

export const BREAK_IT: PanelModel = {
  testId: 'net-break',
  controls: [
    {
      kind: 'choice', id: 'ttl', labelKey: 'break.ttl',
      options: [{ value: '60', labelKey: 'break.ttl.60' }, { value: '300', labelKey: 'break.ttl.300' }, { value: '3600', labelKey: 'break.ttl.3600' }, { value: '86400', labelKey: 'break.ttl.86400' }],
      initial: '3600',
    },
    { kind: 'slider', id: 'minutes', labelKey: 'break.minutes', min: 0, max: 120, step: 5, initial: 15 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = migration(Number(x.ttl), x.minutes as number);
    return {
      status: r.key === 'done' ? 'ok' : r.key === 'mostly' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.stale', value: `${r.stale}%`, tone: r.stale === 0 ? 'ok' : r.stale < 50 ? 'warn' : 'bad' },
        { labelKey: 'break.m.left', value: r.minutesLeft },
      ],
    };
  },
};
