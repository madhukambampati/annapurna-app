/** What an attacker who exploits the app can do inside a container, depending on its runtime settings. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** An attacker gets code execution in the app. Each weak setting adds to what they can reach. Score out of 100 (higher is worse). */
export function blastRadius(root: boolean, privileged: boolean, readOnly: boolean, dockerSock: boolean) {
  let score = 10;
  if (root) score += 20;
  if (!readOnly) score += 10;
  if (privileged) score += 40;
  if (dockerSock) score += 40;
  score = Math.min(100, score);
  const hostTakeover = privileged || dockerSock;
  const key = hostTakeover ? 'hostTakeover' : score > 25 ? 'weakened' : 'contained';
  return { score, hostTakeover, key };
}

/** Days an image goes without rebuilding; new CVEs are published against its packages about 1.5 per week for a slim base. */
export function staleness(days: number, scanGate: boolean) {
  const cves = Math.round((days / 7) * 1.5);
  const shipped = scanGate ? 0 : cves;
  const key = shipped === 0 ? 'patched' : shipped < 10 ? 'drifting' : 'exposed';
  return { cves, shipped, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'csec-exp',
  controls: [
    { kind: 'toggle', id: 'root', labelKey: 'exp.root', initial: true },
    { kind: 'toggle', id: 'priv', labelKey: 'exp.priv', initial: false },
    { kind: 'toggle', id: 'ro', labelKey: 'exp.ro', initial: false },
    { kind: 'toggle', id: 'sock', labelKey: 'exp.sock', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = blastRadius(x.root as boolean, x.priv as boolean, x.ro as boolean, x.sock as boolean);
    const level = ({'contained': 'ok', 'weakened': 'busy', 'hostTakeover': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.score', value: r.score, tone: TONE[level] },
        { labelKey: 'exp.m.host', value: r.hostTakeover ? '@exp.yes' : '@exp.no' },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'cve-break',
  controls: [
    { kind: 'slider', id: 'days', labelKey: 'break.days', min: 0, max: 365, step: 15, initial: 180, unitKey: 'break.days.unit' },
    { kind: 'toggle', id: 'gate', labelKey: 'break.gate', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = staleness(x.days as number, x.gate as boolean);
    const level = ({'patched': 'ok', 'drifting': 'busy', 'exposed': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.cves', value: r.cves },
        { labelKey: 'break.m.shipped', value: r.shipped, tone: TONE[level] },
      ],
    };
  },
};
