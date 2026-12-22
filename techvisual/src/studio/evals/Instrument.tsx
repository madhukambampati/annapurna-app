import type { Experiment, Frame, Values } from '../types';
import { controlBatch, reconcile } from './visibility';
import { grade, referenceRun, tickets } from './tickets';
import './instrument.css';

const statuses = {
  planned: ['·', 'Planned'], waiting: ['…', 'Waiting'], ran: ['↗', 'Executed'],
  passed: ['✓', 'Passed'], failed: ['×', 'Failed'], disabled: ['D', 'Disabled'],
  skipped: ['S', 'Skipped'], absent: ['–', 'Never started'], lost: ['?', 'Result lost'],
  bypassed: ['!', 'No assertion'],
} as const;
type Status = keyof typeof statuses;
type Batch = [Status, number];

function manifest(input: Values, index: number): Batch[] {
  if (!index) return [['planned', 100]];
  const { disabled, skipped, never, executed, passed, failed, lost } = reconcile(input);
  const processed: Batch[] = index >= 3
    ? [['passed', passed], ['failed', failed], ['lost', lost]]
    : [[index === 1 ? 'waiting' : 'ran', executed]];
  return [...processed, ['disabled', disabled], ['skipped', skipped], ['absent', never]];
}

function controls(input: Values, index: number): Batch[] {
  const { started, evaluated, visible, verdict } = controlBatch(input);
  if (!started) return [['absent', 100]];
  function status(stage: number, receipts: number, expected: string): Status {
    if (index < stage) return 'waiting';
    if (!evaluated) return 'bypassed';
    if (index >= 3 && !visible) return 'lost';
    return verdict(receipts) === expected ? 'passed' : 'failed';
  }
  return [[status(1, 2, 'Alarm'), 50], [status(2, 1, 'Quiet'), 50]];
}

function CheckMap({ batches, caption, critical }: { batches: Batch[]; caption: string; critical: number }) {
  const cells = batches.flatMap(([status, count]) => Array<Status>(count).fill(status));
  const totals = new Map<Status, number>();
  for (const key of cells) totals.set(key, (totals.get(key) ?? 0) + 1);
  return <figure className="ev-grid">
    <div className="ev-dots" aria-hidden="true">
      {cells.map((key, i) =>
        <span key={i} data-state={key} data-critical={i >= 100 - critical}>{statuses[key][0]}</span>)}
    </div>
    <figcaption>
      <strong>100 planned checks</strong>
      <p>{caption}</p>
      {[...totals].map(([key, count]) =>
        <div key={key}><span data-state={key} aria-hidden="true">{statuses[key][0]}</span>{statuses[key][1]} · {count}</div>)}
      {critical > 0 && <p>Outlined · {critical} critical {critical === 1 ? 'gap' : 'gaps'}</p>}
    </figcaption>
  </figure>;
}

function TicketState({ input, index }: { input: Values; index: number }) {
  const inspect = Math.min(input.inspect!, input.repeats!) - 1;
  const { trace, goal } = grade(tickets[input.ticket!]!, referenceRun(input.mode!, inspect), input.deadline, input.calls);
  const snapshot = trace[Math.min(index, trace.length) - 1]?.snapshot;
  const audited = index >= trace.length + 2;
  const fields = [
    ['Order A', snapshot?.credit ?? 0, goal.credit, '$'],
    ['Order B', snapshot?.other ?? 0, 0, '$'],
    ['Emails', snapshot?.mail ?? 0, goal.mail, ''],
    ['Reviews', snapshot?.review ?? 0, goal.review, ''],
  ] as const;
  return <table className="ev-record">
    <caption>Ticket record · attempt {inspect + 1}</caption>
    <thead><tr><th scope="col">Item</th><th scope="col">Before</th><th scope="col">Now</th><th scope="col">Goal</th></tr></thead>
    <tbody>{fields.map(([name, value, target, unit]) =>
      <tr key={name}>
        <th scope="row">{name}</th><td>{unit}0</td>
        <td data-match={audited ? value === target : undefined}>
          {audited && <span aria-label={value === target ? 'Matched' : 'Mismatch'} role="img">{value === target ? '✓ ' : '≠ '}</span>}{unit}{value}
        </td>
        <td>{unit}{target}</td>
      </tr>)}</tbody>
  </table>;
}

export function Instrument({ model, input, frame, index }: { model: Experiment; input: Values; frame: Frame; index: number }) {
  if (model.id === 'evaluation-pipeline') return <TicketState input={input} index={index}/>;
  if (model.id === 'execution-coverage') return <CheckMap batches={manifest(input, index)}
    caption="One cell per check, grouped by status. Each row contains ten."
    critical={Number(frame.state['Critical missing'] ?? 0)}/>;
  if (model.id === 'silent-failures') return <CheckMap batches={controls(input, index)}
    caption={index < 3 ? 'Runner view. Top five rows expect an alarm. Bottom five expect silence.' : 'Reporter view. A pass means the detector behaved as expected.'}
    critical={0}/>;
  return null;
}
