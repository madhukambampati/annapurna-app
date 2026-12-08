/** What each signal does to a running process, and why containers need graceful shutdown. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Signal = 'TERM' | 'INT' | 'HUP' | 'KILL' | 'STOP';
const NUM: Record<Signal, number> = { HUP: 1, INT: 2, KILL: 9, TERM: 15, STOP: 19 };

/**
 * A worker is writing report.csv when it receives a signal.
 * `handles`: the program installed handlers for TERM/INT (finish the write, then exit 0) and HUP (reload config).
 */
export function deliver(sig: Signal, handles: boolean) {
  if (sig === 'STOP') return { state: 'stopped' as const, exit: null, cleanup: false, file: 'paused' as const, key: 'stop' };
  if (sig === 'KILL') return { state: 'exited' as const, exit: 128 + NUM.KILL, cleanup: false, file: 'partial' as const, key: 'kill' };
  if (handles && sig === 'HUP') return { state: 'running' as const, exit: null, cleanup: false, file: 'writing' as const, key: 'reload' };
  if (handles) return { state: 'exited' as const, exit: 0, cleanup: true, file: 'complete' as const, key: 'graceful' };
  // Default action for TERM, INT and HUP is to terminate immediately: exit status 128 + signal number.
  return { state: 'exited' as const, exit: 128 + NUM[sig], cleanup: false, file: 'partial' as const, key: 'default' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'sig-exp',
  controls: [
    { kind: 'choice', id: 'sig', labelKey: 'exp.sig', options: (['TERM', 'INT', 'HUP', 'KILL', 'STOP'] as const).map((v) => ({ value: v, labelKey: `exp.sig.${v}` })), initial: 'TERM' },
    { kind: 'toggle', id: 'handles', labelKey: 'exp.handles', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = deliver(x.sig as Signal, x.handles as boolean);
    return {
      status: r.file === 'partial' ? 'overloaded' : r.state === 'stopped' ? 'busy' : 'ok',
      statusKey: `exp.status.${r.key}`,
      vars: { code: r.exit ?? 0 },
      metrics: [
        { labelKey: 'exp.m.state', value: `@exp.state.${r.state}` },
        { labelKey: 'exp.m.exit', value: r.exit === null ? '@exp.none' : r.exit },
        { labelKey: 'exp.m.cleanup', value: r.cleanup ? '@exp.yes' : '@exp.no' },
        { labelKey: 'exp.m.file', value: `@exp.file.${r.file}`, tone: r.file === 'partial' ? 'bad' : r.file === 'complete' ? 'ok' : 'info' },
      ],
    };
  },
};

/**
 * docker stop / Kubernetes pod deletion: send SIGTERM to PID 1, wait the grace period, then SIGKILL.
 * In shell form (CMD node server.js run via /bin/sh -c), the shell is PID 1 and does not pass SIGTERM on.
 */
export function stop(needSeconds: number, grace: number, shellForm: boolean, handles: boolean) {
  const gotTerm = !shellForm && handles;
  const graceful = gotTerm && needSeconds <= grace;
  const seconds = graceful ? needSeconds : !shellForm && !handles ? 0 : grace;
  const key = shellForm ? 'notForwarded' : !handles ? 'noHandler' : graceful ? 'graceful' : 'tooSlow';
  return { graceful, seconds, exit: graceful ? 0 : !shellForm && !handles ? 143 : 137, key };
}

export const BREAK_IT: PanelModel = {
  testId: 'sig-break',
  controls: [
    { kind: 'slider', id: 'need', labelKey: 'break.need', min: 1, max: 40, step: 1, initial: 5, unitKey: 'break.seconds' },
    { kind: 'choice', id: 'grace', labelKey: 'break.grace', options: [{ value: '10', labelKey: 'break.grace.10' }, { value: '30', labelKey: 'break.grace.30' }], initial: '10' },
    { kind: 'toggle', id: 'shell', labelKey: 'break.shell', initial: true },
    { kind: 'toggle', id: 'handles', labelKey: 'break.handles', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = stop(x.need as number, Number(x.grace), x.shell as boolean, x.handles as boolean);
    return {
      status: r.graceful ? 'ok' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      vars: { grace: Number(x.grace) },
      metrics: [
        { labelKey: 'break.m.term', value: x.shell ? '@break.no' : '@break.yes', tone: x.shell ? 'bad' : 'ok' },
        { labelKey: 'break.m.seconds', value: r.seconds },
        { labelKey: 'break.m.exit', value: r.exit, tone: r.exit === 0 ? 'ok' : 'bad' },
        { labelKey: 'break.m.requests', value: r.graceful ? '@break.finished' : '@break.dropped', tone: r.graceful ? 'ok' : 'bad' },
      ],
    };
  },
};
