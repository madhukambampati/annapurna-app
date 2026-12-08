import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, placement, sgRule } from './sim';

describe('vpc-subnets-security-groups model', () => {
  it('a database in a public subnet is exposed', () => {
    expect(placement('public', false)).toMatchObject({"reachableFromInternet": true, "key": "exposed"});
  });
  it('a private subnet with NAT is private but can update', () => {
    expect(placement('private', true)).toMatchObject({"canUpdate": true, "key": "private"});
  });
  it('a private subnet without NAT is isolated', () => {
    expect(placement('private', false)).toMatchObject({"canUpdate": false, "key": "isolated"});
  });
  it('0.0.0.0/0 is open', () => {
    expect(sgRule('anywhere')).toMatchObject({"attempts": 4000, "key": "open"});
  });
  it('referencing the app security group is tight', () => {
    expect(sgRule('appSg')).toMatchObject({"attempts": 0, "key": "tight"});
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
