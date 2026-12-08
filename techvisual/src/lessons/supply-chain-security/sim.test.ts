import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, confusion, deploy } from './sim';

describe('supply-chain-security model', () => {
  it('ranges without scope are compromised', () => {
    expect(confusion('ranges', false)).toMatchObject({"installed": true, "key": "compromised"});
  });
  it('scoped packages are protected', () => {
    expect(confusion('ranges', true)).toMatchObject({"key": "protected"});
  });
  it('trusting tags runs tampered images', () => {
    expect(deploy('tag')).toMatchObject({"runs": true});
  });
  it('signature verification blocks tampering', () => {
    expect(deploy('sig')).toMatchObject({"runs": false, "key": "signed"});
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
