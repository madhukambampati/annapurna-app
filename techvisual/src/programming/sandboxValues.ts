import type { LanguageId } from './types';

// Python literals stay distinct from the strings "True", "False" and "None".
// A Python quotient is a float even when it divides evenly. Keep the type
// through assignments so 4 / 2 prints 2.0 and cannot silently index a list.
export class PythonFloat {
  readonly value: number;
  constructor(value: number) {
    if (!Number.isFinite(value) || Math.abs(value) > 1_000_000) {
      stop('This editor supports results between -1,000,000 and 1,000,000. Try smaller values.');
    }
    this.value = value;
  }
  toString() {
    if (Object.is(this.value, -0)) return '-0.0';
    if (Number.isInteger(this.value)) return this.value + '.0';
    if (Math.abs(this.value) < 0.0001) return this.value.toExponential().replace(/e-(\d)$/, 'e-0$1');
    return String(this.value);
  }
}
export type Scalar = string | number | boolean | null | PythonFloat;
// Keep collections flat and small. Keys come from data and never address a
// JavaScript property. Only Map.get/set and checked integer indexes are used.
export type Collection = Scalar[] | Map<string, Scalar>;
export type Value = Scalar | Collection;
export type ScalarType = 'string' | 'number';
export type DeclaredType = ScalarType | 'string[]' | 'number[]';

export function stop(message: string): never { throw new Error(message); }

export function scalar(value: Value): Scalar {
  if (Array.isArray(value) || value instanceof Map) stop('Use one item, such as values[0]. This instruction needs a number or text.');
  return value;
}

export function bounded(value: Scalar): Scalar {
  if (typeof value === 'string') {
    if (value.length > 256) stop('Keep each piece of text at most 256 characters long.');
  } else if (typeof value === 'number' && (!Number.isSafeInteger(value) || Math.abs(value) > 1_000_000)) {
    stop('Use whole numbers between -1,000,000 and 1,000,000, including intermediate results.');
  }
  return value;
}

export function describeValue(value: Scalar): string {
  if (value instanceof PythonFloat || typeof value === 'number') return String(value);
  if (value === null) return 'None';
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  return JSON.stringify(value);
}

export function display(value: Value): string | number {
  if (typeof value === 'number' && !Number.isFinite(value)) return String(value);
  if (typeof value === 'number' || typeof value === 'string') return value;
  if (value instanceof Map) {
    return '{' + [...value].map(([k, v]) => JSON.stringify(k) + ': ' + describeValue(v)).join(', ') + '}';
  }
  if (Array.isArray(value)) return '[' + value.map(describeValue).join(',') + ']';
  return describeValue(value);
}

function validateSize(items: Collection) {
  const size = items instanceof Map ? items.size : items.length;
  if (size > 32 || String(display(items)).length > 256) {
    stop('Keep a collection to 32 items and its displayed contents to 256 characters.');
  }
}

export function list(items: Scalar[], lang: LanguageId): Scalar[] {
  if (lang === 'rust' && !items.length) stop('Give the Rust array at least one item to show its type.');
  if ((lang === 'rust' || lang === 'typescript') && items.some(v => typeof v !== typeof items[0])) {
    stop('Use all numbers or all strings for an array in this exercise.');
  }
  validateSize(items);
  return items;
}

export function dictionary(entries: [string, Scalar][]): Map<string, Scalar> {
  const items = new Map(entries);
  validateSize(items);
  return items;
}

export function checkType(value: Value, declared: DeclaredType, name: string) {
  if (declared.endsWith('[]')) {
    if (Array.isArray(value) && value.every(item => typeof item === declared.slice(0, -2))) return;
  } else if (typeof value === declared) return;
  stop(`“${name}” needs a ${declared} value. Check its declaration and the expression on the right.`);
}

function position(lang: LanguageId, length: number, key: Scalar) {
  if (lang === 'python' && typeof key === 'boolean') key = Number(key);
  if (typeof key !== 'number' || !Number.isSafeInteger(key)) stop('Use a whole number to choose a position. The first item is at position 0.');
  const at = lang === 'python' && key < 0 ? length + key : key;
  if (at < 0 || at >= length) {
    const detail = lang === 'javascript' || lang === 'typescript' ? ' Reading here would give undefined.' : '';
    stop(`Position ${key} is outside these ${length} items.${detail} Count from 0.`);
  }
  return at;
}

function keyOf(key: Scalar): string {
  if (typeof key !== 'string') stop('Use text for dictionary keys in this practice area.');
  return key;
}

export function readItem(value: Value, key: Scalar, lang: LanguageId): Scalar {
  if (value instanceof Map) {
    const item = value.get(keyOf(key));
    if (item === undefined) stop(`No entry for ${JSON.stringify(key)}. Check the dictionary keys.`);
    return item;
  }
  if (Array.isArray(value)) return value[position(lang, value.length, key)]!;
  if (typeof value === 'string' && lang !== 'rust' && lang !== 'java') {
    const letters = lang === 'python' ? [...value] : value;
    return letters[position(lang, letters.length, key)]!;
  }
  stop('Only lists, arrays, dictionaries and supported text values can be indexed here.');
}

export function writeItem(items: Value, key: Scalar, value: Scalar, lang: LanguageId, type?: DeclaredType) {
  if (items instanceof Map) {
    validateSize(new Map(items).set(keyOf(key), value));
    items.set(keyOf(key), value);
  } else if (Array.isArray(items)) {
    const at = position(lang, items.length, key);
    const copy = items.slice();
    copy[at] = value;
    if (type) checkType(copy, type, 'this array');
    list(copy, lang);
    items[at] = value;
  } else stop('Update an item in a list, array or dictionary. Text cannot be changed in place here.');
}

// Validate bounds before allocating any array. A large input cannot create an
// enormous sequence, including when the loop body would have failed anyway.
export function range(values: Scalar[]): number[] {
  const nums = values.map(value => typeof value === 'number' || typeof value === 'boolean'
    ? Number(value) : stop('Each range limit must be a whole number.'));
  const start = nums.length > 1 ? nums[0]! : 0;
  const end = nums.length > 1 ? nums[1]! : nums[0]!;
  const step = nums[2] ?? 1;
  if (!step) stop('The step cannot be zero. Try a step of 1 or -1.');
  const size = Math.max(0, Math.ceil((end - start) / step));
  if (size > 160) stop('This range is too large. Practise with fewer turns to stay under the step limit.');
  return Array.from({ length: size }, (_, i) => start + step * i);
}
