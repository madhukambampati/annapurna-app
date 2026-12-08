import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, forkPr, leakWindow } from './sim';

describe('pipeline-security model', () => {
  it('a 90-day key is exposed for months', () => {
    expect(leakWindow('static', 90)).toMatchObject({"hours": 2160, "key": "exposedMonths"});
  });
  it('OIDC tokens are short-lived', () => {
    expect(leakWindow('oidc', 90)).toMatchObject({"hours": 1, "key": "shortLived"});
  });
  it('pull_request_target with write is a takeover', () => {
    expect(forkPr('target', 'write')).toMatchObject({"canPush": true, "key": "repoTakeover"});
  });
  it('pull_request is sandboxed', () => {
    expect(forkPr('pr', 'write')).toMatchObject({"secrets": false, "key": "sandboxed"});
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
