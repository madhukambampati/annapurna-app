/** systemd keeps services running; the journal records what they printed. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Behaviour = 'once' | 'always' | 'clean';
export type Restart = 'no' | 'on-failure' | 'always';

/** StartLimitBurst=5 within StartLimitIntervalSec=10s (systemd defaults). */
export const BURST = 5;

/**
 * once: the app crashes once (a dependency was not ready), then runs fine.
 * always: a bad config makes it exit 1 immediately on every start.
 * clean: a one-off job that finishes its work and exits 0.
 */
export function run(b: Behaviour, r: Restart) {
  if (b === 'clean') {
    return r === 'always' ? { state: 'loop' as const, restarts: BURST, key: 'cleanLoop' } : { state: 'inactive' as const, restarts: 0, key: 'cleanDone' };
  }
  if (r === 'no') return { state: 'failed' as const, restarts: 0, key: 'noRestart' };
  if (b === 'once') return { state: 'active' as const, restarts: 1, key: 'recovered' };
  return { state: 'failed' as const, restarts: BURST, key: 'startLimit' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'svc-exp',
  controls: [
    { kind: 'choice', id: 'behaviour', labelKey: 'exp.behaviour', options: (['once', 'always', 'clean'] as const).map((v) => ({ value: v, labelKey: `exp.behaviour.${v}` })), initial: 'once' },
    { kind: 'choice', id: 'restart', labelKey: 'exp.restart', options: (['no', 'on-failure', 'always'] as const).map((v) => ({ value: v, labelKey: `exp.restart.${v}` })), initial: 'on-failure' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = run(x.behaviour as Behaviour, x.restart as Restart);
    return {
      status: r.state === 'failed' ? 'overloaded' : r.state === 'loop' ? 'busy' : 'ok',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.state', value: `@exp.state.${r.state}`, tone: r.state === 'failed' ? 'bad' : r.state === 'loop' ? 'warn' : 'ok' },
        { labelKey: 'exp.m.restarts', value: r.restarts },
      ],
    };
  },
};

export type Query = 'all' | 'unit' | 'since' | 'err';
const LINES: Record<Query, number> = { all: 48_000, unit: 1_200, since: 40, err: 2 };

/** Finding last night's crash in the journal. Without persistent storage the journal lives in /run and a reboot clears it. */
export function search(q: Query, rebooted: boolean, persistent: boolean) {
  const lost = rebooted && !persistent;
  return { lines: lost ? 0 : LINES[q], found: !lost, key: lost ? 'lost' : q === 'err' ? 'precise' : LINES[q] > 1000 ? 'noisy' : 'ok' };
}

export const BREAK_IT: PanelModel = {
  testId: 'svc-break',
  controls: [
    { kind: 'choice', id: 'q', labelKey: 'break.q', options: (['all', 'unit', 'since', 'err'] as const).map((v) => ({ value: v, labelKey: `break.q.${v}` })), initial: 'all' },
    { kind: 'toggle', id: 'rebooted', labelKey: 'break.rebooted', initial: true },
    { kind: 'toggle', id: 'persistent', labelKey: 'break.persistent', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = search(x.q as Query, x.rebooted as boolean, x.persistent as boolean);
    return {
      status: r.key === 'lost' ? 'overloaded' : r.key === 'noisy' ? 'busy' : 'ok',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.lines', value: r.lines, ...(r.lines > 1000 ? { tone: 'warn' as const } : {}) },
        { labelKey: 'break.m.found', value: r.found ? '@break.yes' : '@break.no', tone: r.found ? 'ok' : 'bad' },
      ],
    };
  },
};
