import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, reach, storage } from './sim';

describe('docker-volumes-networking model', () => {
  it('the container filesystem is lost on re-create', () => {
    expect(storage('container')).toMatchObject({"rows": 0, "key": "lost"});
  });
  it('a named volume keeps data', () => {
    expect(storage('volume')).toMatchObject({"rows": 500, "key": "kept"});
  });
  it('the default bridge has no name resolution', () => {
    expect(reach('default', false)).toMatchObject({"byName": false, "key": "noDns"});
  });
  it('a user-defined network without a published port is private', () => {
    expect(reach('userDefined', false)).toMatchObject({"byName": true, "key": "private"});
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
