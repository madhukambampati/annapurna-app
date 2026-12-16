import { arrayOf, bool, count, shape, useSimState } from '../../lesson-kit/simDraft';
import { useMemo } from 'react';
import { ActionButton, Toggle } from '../../lesson-kit/controls';
import { EventLog, Pill } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { FAULTS, NO_FAULTS, runSuite, type Fault, type Faults } from './sim';

interface Run {
  n: number;
  faults: Faults;
}

const validFaults = shape<Faults>({ dbDown: bool, totalBug: bool, slow: bool, tokenExpired: bool });

export function BreakIt({ text, onInteract }: PanelProps) {
  const [faults, setFaults] = useSimState<Faults>('faults', NO_FAULTS, validFaults);
  const [history, setRuns] = useSimState<Run[]>('history', [], arrayOf(shape<Run>({ n: count, faults: validFaults }), 8));
  const runs = useMemo(() => history.map(({ n, faults }) => ({ n, run: runSuite(faults) })), [history]);
  const last = runs.at(-1);
  const stale = useMemo(() => last !== undefined && JSON.stringify(runSuite(faults)) !== JSON.stringify(last.run), [faults, last]);

  const setFault = (f: Fault) => (on: boolean) => {
    setFaults((x) => ({ ...x, [f]: on }));
    if (on) onInteract();
  };
  const run = () => setRuns((r) => [...r, { n: (r.at(-1)?.n ?? 0) + 1, faults }].slice(-8));

  return (
    <div className="break-it">
      <fieldset className="fault-list">
        <legend>{text('break.faultsHeading')}</legend>
        {FAULTS.map((f) => (
          <Toggle key={f} label={text(`break.fault.${f}`)} checked={faults[f]} onChange={setFault(f)} testId={`fault-${f}`} />
        ))}
      </fieldset>
      <div className="break-it__buttons">
        <ActionButton tone="success" label={text('break.run')} onClick={run} testId="break-run" />
        <ActionButton
          label={text('break.fixAll')}
          onClick={() => setFaults(NO_FAULTS)}
          disabled={!FAULTS.some((f) => faults[f])}
          testId="break-fix"
        />
      </div>

      {last ? (
        <>
          <table className="break-it__table" data-testid="break-results">
            <thead>
              <tr>
                <th scope="col">{text('break.colTest')}</th>
                <th scope="col">{text('break.colResult')}</th>
                <th scope="col">{text('break.colDetail')}</th>
              </tr>
            </thead>
            <tbody>
              {last.run.results.map((r) => (
                <tr key={r.id} data-test={r.id} data-passed={r.passed}>
                  <th scope="row">{text(`break.test.${r.id}`)}</th>
                  <td data-label={text('break.colResult')}>
                    <Pill tone={r.passed ? 'ok' : 'bad'}>{r.passed ? text('break.pass') : text('break.fail')}</Pill>
                  </td>
                  <td data-label={text('break.colDetail')}>
                    {r.passed ? '—' : text(`break.reason.${r.reason}`, { expected: r.expected ?? '', actual: r.actual ?? '' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p
            className={`status-line status-line--${last.run.deployAllowed ? 'ok' : 'overloaded'}`}
            role="status"
            data-testid="break-gate"
            data-allowed={last.run.deployAllowed}
          >
            {last.run.deployAllowed ? text('break.gate.allowed') : text('break.gate.blocked', { passed: last.run.passed, total: last.run.total })}
          </p>
          {stale && <p className="break-it__hint" data-testid="break-stale">{text('break.stale')}</p>}
        </>
      ) : (
        <p className="break-it__hint">{text('break.notRun')}</p>
      )}

      <EventLog
        heading={text('break.logHeading')}
        empty={text('break.logEmpty')}
        testId="break-log"
        items={runs.map(({ n, run: r }) => ({
          key: String(n),
          type: r.deployAllowed ? 'allowed' : 'blocked',
          tone: r.deployAllowed ? 'ok' : 'bad',
          text: text(r.deployAllowed ? 'break.event.allowed' : 'break.event.blocked', { n, passed: r.passed, total: r.total }),
        }))}
      />
    </div>
  );
}
