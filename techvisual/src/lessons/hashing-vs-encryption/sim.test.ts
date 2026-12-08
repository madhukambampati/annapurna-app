import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, crack, fit } from './sim';

describe('hashing-vs-encryption model', () => {
  it('unsalted SHA-256 is cracked', () => {
    expect(crack('sha256', false)).toMatchObject({"key": "cracked"});
  });
  it('Argon2id is resistant', () => {
    expect(crack('argon2', true)).toMatchObject({"key": "resistant"});
  });
  it('encryption is reversible', () => {
    expect(crack('aes', true)).toMatchObject({"key": "reversible"});
  });
  it('passwords need a slow hash', () => {
    expect(fit('passwords', 'slowhash')).toMatchObject({"key": "right"});
  });
  it('card numbers need encryption', () => {
    expect(fit('card', 'encrypt')).toMatchObject({"key": "right"});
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
