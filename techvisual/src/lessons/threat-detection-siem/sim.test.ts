import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, detect, triage } from './sim';

describe('threat-detection-siem model', () => {
  it('high threshold misses the attack', () => {
    expect(detect('auth', 30)).toMatchObject({"key": "missed"});
  });
  it('no logs misses', () => {
    expect(detect('none', 10)).toMatchObject({"key": "missed"});
  });
  it('low threshold is noisy', () => {
    expect(detect('auth-cloud', 5)).toMatchObject({"key": "noisy"});
  });
  it('good coverage and tuning catches it', () => {
    expect(detect('auth-cloud', 15)).toMatchObject({"key": "caught"});
  });
  it('runbooks speed triage', () => {
    expect(triage('playbook')).toMatchObject({"key": "fast"});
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
