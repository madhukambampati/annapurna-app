/** HTTPS connection set-up cost and what certificate checks protect against. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Version = '1.2' | '1.3';

/** Round trips before the first response byte: TCP (1) + TLS (1.2: 2, 1.3: 1, resumed: 1.2 → 1, 1.3 → 0) + HTTP request (1). */
export function handshake(rttMs: number, version: Version, resumed: boolean) {
  const tls = version === '1.2' ? (resumed ? 1 : 2) : resumed ? 0 : 1;
  const trips = 1 + tls + 1;
  const ms = trips * rttMs;
  return { trips, tls, ms, key: ms < 300 ? 'fast' : ms < 800 ? 'slow' : 'verySlow' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'tls-exp',
  controls: [
    { kind: 'slider', id: 'rtt', labelKey: 'exp.rtt', min: 10, max: 300, step: 10, initial: 100, unitKey: 'exp.ms' },
    { kind: 'choice', id: 'version', labelKey: 'exp.version', options: [{ value: '1.2', labelKey: 'exp.version.12' }, { value: '1.3', labelKey: 'exp.version.13' }], initial: '1.2' },
    { kind: 'toggle', id: 'resumed', labelKey: 'exp.resumed', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = handshake(x.rtt as number, x.version as Version, x.resumed as boolean);
    return {
      status: r.key === 'fast' ? 'ok' : r.key === 'slow' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.tls', value: r.tls },
        { labelKey: 'exp.m.trips', value: r.trips },
        { labelKey: 'exp.m.ms', value: r.ms, tone: r.key === 'fast' ? 'ok' : r.key === 'slow' ? 'warn' : 'bad' },
      ],
    };
  },
};

export type Cert = 'valid' | 'expired' | 'wrongHost' | 'selfSigned' | 'attacker';

/** The client connects to shop.example.com. With verification off (curl -k, verify=False) every certificate is accepted. */
export function verify(cert: Cert, verifyOn: boolean) {
  if (cert === 'valid') return { connects: true, protectedFromMitm: verifyOn, key: verifyOn ? 'secure' : 'luckyInsecure' };
  if (!verifyOn) return { connects: true, protectedFromMitm: false, key: cert === 'attacker' ? 'intercepted' : 'insecure' };
  return { connects: false, protectedFromMitm: true, key: cert };
}

export const BREAK_IT: PanelModel = {
  testId: 'tls-break',
  controls: [
    {
      kind: 'choice', id: 'cert', labelKey: 'break.cert',
      options: [
        { value: 'valid', labelKey: 'break.cert.valid' },
        { value: 'expired', labelKey: 'break.cert.expired' },
        { value: 'wrongHost', labelKey: 'break.cert.wrongHost' },
        { value: 'selfSigned', labelKey: 'break.cert.selfSigned' },
        { value: 'attacker', labelKey: 'break.cert.attacker' },
      ],
      initial: 'attacker',
    },
    { kind: 'toggle', id: 'verify', labelKey: 'break.verify', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = verify(x.cert as Cert, x.verify as boolean);
    return {
      status: r.key === 'secure' ? 'ok' : r.connects ? 'overloaded' : 'busy',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.connects', value: r.connects ? '@break.yes' : '@break.no' },
        { labelKey: 'break.m.mitm', value: r.protectedFromMitm ? '@break.yes' : '@break.no', tone: r.protectedFromMitm ? 'ok' : 'bad' },
      ],
    };
  },
};
