import { describe, expect, it } from 'vitest';
import {
  act, canAddVariable, copyObject, copyReference, createAccount, createObject, deposit, emptyMemory, invariantHolds,
  MAX_VARIABLES, setEncapsulated, sharedWith, STARTING_BALANCE, variablesFor,
} from './sim';

describe('objects and references', () => {
  it('each new object has its own data', () => {
    let m = createObject(createObject(emptyMemory()));
    m = deposit(m, 'a');
    expect(m.objects).toEqual([{ id: 1, balance: 100 }, { id: 2, balance: 0 }]);
    expect(sharedWith(m, 'a')).toEqual([]);
  });

  it('copying a reference shares one object', () => {
    let m = copyReference(createObject(emptyMemory()), 'a');
    expect(m.objects).toHaveLength(1);
    m = deposit(m, 'b');
    expect(m.objects[0]!.balance).toBe(100);
    expect(sharedWith(m, 'a')).toEqual(['b']);
    expect(variablesFor(m, 1)).toEqual(['a', 'b']);
  });

  it('copying an object makes an independent object with the same data', () => {
    let m = deposit(createObject(emptyMemory()), 'a');
    m = copyObject(m, 'a');
    m = deposit(m, 'b');
    expect(m.objects).toEqual([{ id: 1, balance: 100 }, { id: 2, balance: 200 }]);
    expect(sharedWith(m, 'b')).toEqual([]);
  });

  it('limits the number of variables and ignores unknown names', () => {
    let m = emptyMemory();
    for (let i = 0; i < MAX_VARIABLES + 2; i++) m = createObject(m);
    expect(m.variables).toHaveLength(MAX_VARIABLES);
    expect(canAddVariable(m)).toBe(false);
    expect(copyReference(m, 'a')).toBe(m);
    expect(deposit(emptyMemory(), 'zz')).toEqual(emptyMemory());
  });
});

describe('encapsulation', () => {
  it('without encapsulation, outside code can break the rule', () => {
    let s = createAccount(false);
    s = act(s, 'setDirectly');
    expect(s.balance).toBe(-1000);
    expect(invariantHolds(s)).toBe(false);
    s = act(createAccount(false), 'withdraw');
    expect(s.balance).toBe(STARTING_BALANCE - 500);
    expect(invariantHolds(s)).toBe(false);
    expect(act(createAccount(false), 'depositNegative').balance).toBe(100);
  });

  it('with encapsulation, the methods reject invalid changes', () => {
    const s = createAccount(true);
    expect(act(s, 'setDirectly').events[0]).toMatchObject({ outcome: 'compileError', reason: 'privateField', balance: STARTING_BALANCE });
    expect(act(s, 'withdraw').events[0]).toMatchObject({ outcome: 'rejected', reason: 'insufficientFunds' });
    expect(act(s, 'depositNegative').events[0]).toMatchObject({ outcome: 'rejected', reason: 'notPositive' });
    const ok = act(s, 'deposit');
    expect(ok.balance).toBe(STARTING_BALANCE + 100);
    expect(invariantHolds(ok)).toBe(true);
  });

  it('turning encapsulation on stops further damage but does not repair the balance', () => {
    let s = act(createAccount(false), 'setDirectly');
    s = setEncapsulated(s, true);
    s = act(s, 'setDirectly');
    expect(s.balance).toBe(-1000);
    expect(s.events.map((e) => e.n)).toEqual([1, 2]);
  });
});
