import { PythonFloat, bounded, describeValue, stop, type Scalar, type Value } from './sandboxValues';

export const literals = new Map<string, boolean | null>([
  ['True', true], ['False', false], ['None', null],
]);

export function truth(value: Value): boolean {
  if (value instanceof Map) return value.size !== 0;
  if (Array.isArray(value)) return value.length !== 0;
  return Boolean(value instanceof PythonFloat ? value.value : value);
}

// In Python a bool is a kind of integer. None is never a number.
export function numeric(value: Scalar) {
  if (value instanceof PythonFloat) return value.value;
  return typeof value === 'boolean' ? Number(value) : value;
}

export function integer(value: Value) {
  if (value instanceof PythonFloat) return Math.trunc(value.value);
  if (typeof value === 'boolean' || typeof value === 'number') return Number(value);
  if (typeof value !== 'string' || !/^[+-]?\d+$/.test(value.trim())) {
    stop('For int(), use a whole number or text containing one, such as int("5").');
  }
  return bounded(Number(value));
}

export function equal(left: Value, right: Value): boolean {
  if (left === right) return true;
  if (Array.isArray(left)) {
    return Array.isArray(right) && left.length === right.length && left.every((item, i) => equal(item, right[i]!));
  }
  if (left instanceof Map) {
    return right instanceof Map && left.size === right.size
      && [...left].every(([key, item]) => right.has(key) && equal(item, right.get(key)!));
  }
  if (right instanceof Map || Array.isArray(right)) return false;
  return numeric(left) === numeric(right);
}

export function compare(op: string, left: Value, right: Value) {
  if (op === '==' || op === '!=') return equal(left, right) === (op === '==');
  if (op === 'is' || op === 'is not') {
    if (left !== null && right !== null && typeof left !== 'boolean' && typeof right !== 'boolean') {
      stop('Use == to compare values. Try is None to check for a missing value.');
    }
    return (left === right) === (op === 'is');
  }
  const a = left instanceof PythonFloat ? left.value : typeof left === 'boolean' ? Number(left) : left;
  const b = right instanceof PythonFloat ? right.value : typeof right === 'boolean' ? Number(right) : right;
  if (typeof a !== 'number' || typeof b !== 'number') {
    stop('This editor orders numbers only. Use == or != to compare other values.');
  }
  if (op === '<') return a < b;
  if (op === '>') return a > b;
  if (op === '<=') return a <= b;
  return a >= b;
}

// Quotes distinguish a Python string from a literal inside a collection.
function repr(item: Scalar) {
  const quoted = describeValue(item);
  if (typeof item !== 'string' || (item.includes("'") && !item.includes('"'))) return quoted;
  const body = quoted.slice(1, -1).replaceAll('\\"', '"').replaceAll("'", "\\'");
  return "'" + body + "'";
}

export function pythonOutput(value: Value) {
  if (value instanceof Map) return '{' + [...value].map(([k, v]) => repr(k) + ': ' + repr(v)).join(', ') + '}';
  if (Array.isArray(value)) return '[' + value.map(repr).join(', ') + ']';
  if (value instanceof PythonFloat || value === null || typeof value === 'boolean') return describeValue(value);
  return value;
}
