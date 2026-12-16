import { arrayOf, bool, count, shape, useSimState } from '../../lesson-kit/simDraft';
import { ActionButton, Toggle } from '../../lesson-kit/controls';
import { EventLog, Pill, type Tone } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { loadPage, NO_FAULTS, type Faults, type StageStatus } from './sim';

const FAULT_KEYS: (keyof Faults)[] = ['primaryResolverDown', 'backupResolver', 'dnsRecordMissing', 'cachedAddress', 'serverDown', 'certificateExpired'];
const STATUS_TONE: Record<StageStatus, Tone | 'muted'> = { ok: 'ok', recovered: 'warn', failed: 'bad', skipped: 'muted' };

interface Attempt {
  n: number;
  faults: Faults;
}

const validFaults = shape<Faults>({
  primaryResolverDown: bool, backupResolver: bool, dnsRecordMissing: bool,
  cachedAddress: bool, serverDown: bool, certificateExpired: bool,
});

export function BreakIt({ text, onInteract }: PanelProps) {
  const [faults, setFaults] = useSimState<Faults>('faults', NO_FAULTS, validFaults);
  const [history, setAttempts] = useSimState<Attempt[]>('history', [], arrayOf(shape<Attempt>({ n: count, faults: validFaults }), 6));
  const attempts = history.map(({ n, faults }) => ({ n, result: loadPage(faults) }));
  const latest = attempts.at(-1)?.result;

  const load = () => {
    setAttempts((a) => [...a, { n: (a.at(-1)?.n ?? 0) + 1, faults }].slice(-6));
    onInteract();
  };

  return (
    <div className="break-it">
      <fieldset className="fault-list">
        <legend>{text('break.faultsHeading')}</legend>
        {FAULT_KEYS.map((k) => (
          <Toggle key={k} label={text(`break.fault.${k}`)} checked={faults[k]} onChange={(v) => setFaults((f) => ({ ...f, [k]: v }))} testId={`fault-${k}`} />
        ))}
      </fieldset>
      <div className="break-it__buttons">
        <ActionButton tone="success" label={text('break.load')} onClick={load} testId="break-load" />
        <ActionButton
          label={text('break.fixAll')}
          onClick={() => setFaults(NO_FAULTS)}
          testId="break-fix"
        />
      </div>

      {latest && (
        <div className="attempt" data-testid="break-result" data-outcome={latest.outcome}>
          <ol className="stage-list">
            {latest.stages.map((s) => (
              <li key={s.id} data-stage={s.id} data-status={s.status}>
                <span className="stage-list__name">{text(`break.stage.${s.id}`)}</span>
                <Pill tone={STATUS_TONE[s.status]}>{text(`break.status.${s.status}`)}</Pill>
                {s.reason && <span className="stage-list__reason">{text(`break.reason.${s.reason}`)}</span>}
              </li>
            ))}
          </ol>
          <div className={`browser-view browser-view--${latest.outcome}`}>
            <p className="browser-view__title">{text(`break.outcome.${latest.outcome}.title`)}</p>
            <p>{text(`break.outcome.${latest.outcome}.body`)}</p>
          </div>
        </div>
      )}

      <EventLog
        heading={text('break.logHeading')}
        empty={text('break.logEmpty')}
        testId="break-log"
        items={attempts.map((a) => ({
          key: String(a.n),
          type: a.result.outcome,
          tone: a.result.outcome === 'loaded' ? 'ok' : a.result.outcome === 'loadedSlowly' ? 'warn' : 'bad',
          text: text('break.logItem', { n: a.n, outcome: text(`break.outcome.${a.result.outcome}.title`) }),
        }))}
      />
    </div>
  );
}
