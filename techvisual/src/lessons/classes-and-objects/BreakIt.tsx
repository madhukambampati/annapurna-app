import { arrayOf, bool, choice, count, integer, maybe, shape, useSimState } from '../../lesson-kit/simDraft';
import { ActionButton, Toggle } from '../../lesson-kit/controls';
import { EventLog, type Tone } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { act, ACTION_AMOUNTS, createAccount, invariantHolds, MAX_ACCOUNT_EVENTS, setEncapsulated, type AccountAction, type Outcome } from './sim';

const ACTIONS = Object.keys(ACTION_AMOUNTS) as AccountAction[];
const invalidAmount = (action: AccountAction) => action !== 'setDirectly' && ACTION_AMOUNTS[action] <= 0;
const TONES: Record<Outcome, Tone> = { applied: 'info', rejected: 'ok', compileError: 'ok' };

const balance = integer(-2_000_000_000);
const validAccount = shape<ReturnType<typeof createAccount>>({
  encapsulated: bool, balance,
  events: arrayOf(shape({
    n: count, action: choice(...ACTIONS), outcome: choice('applied', 'rejected', 'compileError'),
    reason: maybe(choice('notPositive', 'insufficientFunds', 'privateField')), balance,
  }), MAX_ACCOUNT_EVENTS),
});

export function BreakIt({ text, onInteract, checkpoint }: PanelProps) {
  const [s, setS] = useSimState('s', () => createAccount(false), validAccount);
  const last = s.events.at(-1);
  const acceptedInvalid = last?.outcome === 'applied' && invalidAmount(last.action);
  const valid = invariantHolds(s) && !acceptedInvalid;

  return (
    <div className="break-it">
      <Toggle
        label={text('break.encapsulation')}
        checked={s.encapsulated}
        onChange={(on) => setS((x) => setEncapsulated(x, on))}
        testId="oop-encapsulation"
      />
      <pre className="code-block" aria-label={text('break.codeLabel')}>
        <code>{s.encapsulated ? text('break.code.private') : text('break.code.public')}</code>
      </pre>
      <div className="break-it__buttons code-buttons">
        {ACTIONS.map((a) => (
          <ActionButton
            key={a}
            tone={a === 'deposit' ? 'neutral' : 'danger'}
            label={text(`break.action.${a}`)}
            onClick={() => {
              setS((x) => act(x, a));
              onInteract();
            }}
            testId={`oop-action-${a}`}
          />
        ))}
        <ActionButton label={text('break.reset')} onClick={() => setS((x) => createAccount(x.encapsulated))} testId="oop-account-reset" />
      </div>
      <p className="figure-line">
        {text('break.balance')} <strong data-testid="oop-balance" data-balance={s.balance}>{s.balance}</strong>
      </p>
      <p className={`status-line status-line--${valid ? 'ok' : 'overloaded'}`} role="status" data-testid="oop-invariant" data-valid={valid}>
        {valid ? text('break.valid') : acceptedInvalid ? text('break.invalidAmount') : text('break.invalid', { balance: s.balance })}
      </p>
      <EventLog
        heading={text('break.logHeading')}
        empty={text('break.logEmpty')}
        testId="oop-log"
        items={s.events.map((e) => ({
          key: String(e.n),
          type: e.outcome,
          tone: e.outcome === 'applied' && (e.balance < 0 || invalidAmount(e.action)) ? 'bad' : TONES[e.outcome],
          text: text(`break.event.${e.outcome}`, {
            n: e.n,
            action: text(`break.action.${e.action}`),
            reason: e.reason ? text(`break.reason.${e.reason}`) : '',
            balance: e.balance,
          }),
        }))}
      />
      {checkpoint?.(!invariantHolds(s), valid && s.encapsulated && s.events.some(e => e.outcome === 'compileError'))}
    </div>
  );
}
