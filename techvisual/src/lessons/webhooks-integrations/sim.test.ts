import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, receiver, syncMode } from './sim';

describe('webhooks-integrations model', () => {
  it('full polling every 10 minutes is wasteful', () => {
    expect(syncMode('full', 10)).toMatchObject({"key": "wasteful"});
  });
  it('incremental polling every hour is stale', () => {
    expect(syncMode('incremental', 60)).toMatchObject({"key": "stale"});
  });
  it('webhooks are fresh', () => {
    expect(syncMode('webhook', 10)).toMatchObject({"key": "fresh", "delayMin": 0});
  });
  it('no signature check is unsafe', () => {
    expect(receiver(false, true)).toMatchObject({"key": "unsafe"});
  });
  it('verify and dedupe is safe', () => {
    expect(receiver(true, true)).toMatchObject({"key": "safe"});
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
