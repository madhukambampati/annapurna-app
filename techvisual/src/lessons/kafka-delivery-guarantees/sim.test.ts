import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, consumerCrash, producerRetry } from './sim';

describe('kafka-delivery-guarantees model', () => {
  it('commit before processing loses records', () => {
    expect(consumerCrash('before')).toMatchObject({"lost": 40, "key": "atMostOnce"});
  });
  it('commit after processing duplicates them', () => {
    expect(consumerCrash('after')).toMatchObject({"duplicates": 60, "key": "atLeastOnce"});
  });
  it('transactions give exactly once', () => {
    expect(consumerCrash('txn')).toMatchObject({"lost": 0, "duplicates": 0, "key": "exactlyOnce"});
  });
  it('acks=1 can lose records', () => {
    expect(producerRetry('1', false)).toMatchObject({"key": "canLose"});
  });
  it('acks=all with idempotence is safe', () => {
    expect(producerRetry('all', true)).toMatchObject({"key": "safe"});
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
