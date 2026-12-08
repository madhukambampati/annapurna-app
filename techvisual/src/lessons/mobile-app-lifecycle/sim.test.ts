import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, backgrounded, offlineEdits } from './sim';

describe('mobile-app-lifecycle model', () => {
  it('short trip resumes', () => {
    expect(backgrounded(false, 2)).toMatchObject({"key": "resumed"});
  });
  it('killed without saving loses work', () => {
    expect(backgrounded(false, 20)).toMatchObject({"key": "lost", "lost": true});
  });
  it('saved state restores', () => {
    expect(backgrounded(true, 20)).toMatchObject({"key": "restored"});
  });
  it('online only loses edits', () => {
    expect(offlineEdits('online-only')).toMatchObject({"key": "lost"});
  });
  it('retries without ids duplicate', () => {
    expect(offlineEdits('queue-no-id')).toMatchObject({"key": "duplicated"});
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
