import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, backlog, poison } from './sim';

describe('message-queues model', () => {
  it('enough consumers keep up', () => {
    expect(backlog(80, 4)).toMatchObject({"queued": 0, "key": "keepingUp"});
  });
  it('too few consumers build a backlog', () => {
    expect(backlog(120, 4)).toMatchObject({"queued": 24000, "key": "fallingBehind"});
  });
  it('without a DLQ a poison message blocks the consumer', () => {
    expect(poison(false, 5)).toMatchObject({"attempts": 1000, "key": "blocked"});
  });
  it('a DLQ isolates it after a few attempts', () => {
    expect(poison(true, 5)).toMatchObject({"attempts": 5, "key": "isolated"});
  });
});

function changes(m: PanelModel) {
  const start = initialInputs(m);
  const before = m.evaluate(start).statusKey;
  return m.controls.some((c) => {
    const vals = c.kind === 'toggle' ? [!c.initial] : c.kind === 'choice' ? c.options.map((o) => o.value) : [c.max, c.min];
    return vals.some((v) => m.evaluate({ ...start, [c.id]: v }).statusKey !== before);
  });
}

describe('panels', () => {
  it('one control change alters each panel status', () => {
    expect(changes(EXPERIMENT)).toBe(true);
    expect(changes(BREAK_IT)).toBe(true);
  });
});
