/**
 * Simplified, deterministic models for the classes-and-objects lesson.
 * They model ideas common to class-based languages (Java, C#, Python, …),
 * not any one language's exact rules.
 */

// ---------- Experiment: objects, variables and references ----------

export const MAX_VARIABLES = 4;
export const VARIABLE_NAMES = ['a', 'b', 'c', 'd'] as const;
export const DEPOSIT_AMOUNT = 100;

export interface HeapObject {
  /** Object identity, shown as #1, #2, … */
  id: number;
  balance: number;
}

export interface Variable {
  name: string;
  /** Id of the object this variable refers to. */
  ref: number;
}

export interface Memory {
  objects: HeapObject[];
  variables: Variable[];
  nextId: number;
}

export const emptyMemory = (): Memory => ({ objects: [], variables: [], nextId: 1 });

const nextName = (m: Memory) => VARIABLE_NAMES[m.variables.length];
export const canAddVariable = (m: Memory) => m.variables.length < MAX_VARIABLES;

/** `x = new BankAccount()`: a new object and a new variable referring to it. */
export function createObject(m: Memory): Memory {
  const name = nextName(m);
  if (!name) return m;
  const obj = { id: m.nextId, balance: 0 };
  return { objects: [...m.objects, obj], variables: [...m.variables, { name, ref: obj.id }], nextId: m.nextId + 1 };
}

/** `y = x`: copies the reference, not the object. */
export function copyReference(m: Memory, from: string): Memory {
  const name = nextName(m);
  const src = m.variables.find((v) => v.name === from);
  if (!name || !src) return m;
  return { ...m, variables: [...m.variables, { name, ref: src.ref }] };
}

/** `y = x.copy()`: a new object with the same data. */
export function copyObject(m: Memory, from: string): Memory {
  const name = nextName(m);
  const src = m.variables.find((v) => v.name === from);
  const obj = src && m.objects.find((o) => o.id === src.ref);
  if (!name || !obj) return m;
  const copy = { id: m.nextId, balance: obj.balance };
  return { objects: [...m.objects, copy], variables: [...m.variables, { name, ref: copy.id }], nextId: m.nextId + 1 };
}

/** `x.deposit(100)`: changes the object x refers to. */
export function deposit(m: Memory, via: string, amount = DEPOSIT_AMOUNT): Memory {
  const v = m.variables.find((x) => x.name === via);
  if (!v) return m;
  return { ...m, objects: m.objects.map((o) => (o.id === v.ref ? { ...o, balance: o.balance + amount } : o)) };
}

/** Every variable that sees the change when `name` is used to change its object. */
export function sharedWith(m: Memory, name: string): string[] {
  const v = m.variables.find((x) => x.name === name);
  if (!v) return [];
  return m.variables.filter((x) => x.ref === v.ref && x.name !== name).map((x) => x.name);
}

export const variablesFor = (m: Memory, objectId: number) => m.variables.filter((v) => v.ref === objectId).map((v) => v.name);

// ---------- Break the system: encapsulation and invariants ----------

export type AccountAction = 'deposit' | 'withdraw' | 'withdrawNegative' | 'withdrawZero' | 'depositNegative' | 'setDirectly';

export const ACTION_AMOUNTS: Record<AccountAction, number> = {
  deposit: 100,
  withdraw: 500,
  withdrawNegative: -100,
  withdrawZero: 0,
  depositNegative: -200,
  setDirectly: -1000,
};

export type Outcome = 'applied' | 'rejected' | 'compileError';
export type RejectReason = 'notPositive' | 'insufficientFunds' | 'privateField';

export interface AccountEvent {
  n: number;
  action: AccountAction;
  outcome: Outcome;
  reason?: RejectReason;
  balance: number;
}

export interface AccountState {
  /** true: balance is private and only changed through validated methods. */
  encapsulated: boolean;
  balance: number;
  events: AccountEvent[];
}

export const STARTING_BALANCE = 300;
export const MAX_ACCOUNT_EVENTS = 8;

export const createAccount = (encapsulated = false): AccountState => ({ encapsulated, balance: STARTING_BALANCE, events: [] });

/** The rule every BankAccount must keep: the balance is never negative. */
export const invariantHolds = (s: AccountState) => s.balance >= 0;

export const setEncapsulated = (s: AccountState, encapsulated: boolean): AccountState => ({ ...s, encapsulated });

export function act(s: AccountState, action: AccountAction): AccountState {
  const amount = ACTION_AMOUNTS[action];
  let outcome: Outcome = 'applied';
  let reason: RejectReason | undefined;
  let balance = s.balance;

  if (action === 'setDirectly') {
    // With a private field, code outside the class does not even compile.
    if (s.encapsulated) [outcome, reason] = ['compileError', 'privateField'];
    else balance = amount;
  } else if (s.encapsulated && amount <= 0) {
    [outcome, reason] = ['rejected', 'notPositive'];
  } else if (action === 'withdraw' || action === 'withdrawNegative' || action === 'withdrawZero') {
    if (s.encapsulated && amount > s.balance) [outcome, reason] = ['rejected', 'insufficientFunds'];
    else balance = s.balance - amount;
  } else {
    balance = s.balance + amount;
  }
  const event: AccountEvent = { n: (s.events.at(-1)?.n ?? 0) + 1, action, outcome, balance, ...(reason ? { reason } : {}) };
  return { ...s, balance, events: [...s.events, event].slice(-MAX_ACCOUNT_EVENTS) };
}
