import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, credentials, selfHeal } from './sim';

describe('gitops-argocd model', () => {
  it('no agent means silent drift', () => {
    expect(selfHeal('none')).toMatchObject({"key": "silentDrift"});
  });
  it('self-heal reverts within one cycle', () => {
    expect(selfHeal('selfHeal')).toMatchObject({"revertedMin": 3, "key": "healed"});
  });
  it('push to four clusters stores four keys', () => {
    expect(credentials('push', 4)).toMatchObject({"exposed": 4, "key": "manyKeys"});
  });
  it('pull stores none', () => {
    expect(credentials('pull', 4)).toMatchObject({"exposed": 0, "key": "pull"});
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
