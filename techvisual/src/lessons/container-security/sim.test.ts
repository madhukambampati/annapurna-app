import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, blastRadius, staleness } from './sim';

describe('container-security model', () => {
  it('root with a writable filesystem is weakened', () => {
    expect(blastRadius(true, false, false, false)).toMatchObject({"score": 40, "key": "weakened"});
  });
  it('non-root and read-only is contained', () => {
    expect(blastRadius(false, false, true, false)).toMatchObject({"score": 10, "key": "contained"});
  });
  it('the Docker socket gives host takeover', () => {
    expect(blastRadius(false, false, true, true)).toMatchObject({"hostTakeover": true, "key": "hostTakeover"});
  });
  it('six months without rebuilding ships many CVEs', () => {
    expect(staleness(180, false)).toMatchObject({"shipped": 39, "key": "exposed"});
  });
  it('a scan gate blocks them', () => {
    expect(staleness(180, true)).toMatchObject({"shipped": 0, "key": "patched"});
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
