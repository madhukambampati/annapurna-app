import { useDraftState } from '../lib/useLessonDraft';

// Snapshots can come from edited browser data. Check each
// leaf and reject unknown keys before handing a snapshot to a simulation.
type Check<T> = (value: unknown) => value is T;

export const bool = (v: unknown): v is boolean => typeof v === 'boolean';
export const str = (max: number, pattern?: RegExp): Check<string> =>
  (v): v is string => typeof v === 'string' && v.length <= max && (!pattern || pattern.test(v));
export const integer = (min = 0, max = 2_147_483_647, step = 1): Check<number> =>
  (v): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max && (v - min) % step === 0;
export const count = integer();
export const range = ({ min, max, step }: { min: number; max: number; step?: number }) => integer(min, max, step);
export const choice = <const T extends string | number>(...options: T[]): Check<T> =>
  (v): v is T => options.some((option) => option === v);
export const arrayOf = <T>(check: Check<T>, max: number, min = 0): Check<T[]> =>
  (v): v is T[] => Array.isArray(v) && v.length <= max && v.length >= min && v.every(check);
export const maybe = <T>(check: Check<T>): Check<T | undefined> =>
  (v): v is T | undefined => v === undefined || check(v);
export const nullable = <T>(check: Check<T>): Check<T | null> =>
  (v): v is T | null => v === null || check(v);
export const where = <T>(check: Check<T>, valid: (v: T) => boolean): Check<T> =>
  (v): v is T => check(v) && valid(v);

function record(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
}

export function shape<T extends object>(checks: { [K in keyof T]-?: Check<T[K]> }): Check<T> {
  return (v): v is T => {
    if (!record(v) || Object.keys(v).some((key) => !Object.hasOwn(checks, key))) return false;
    for (const key in checks) if (!checks[key](v[key])) return false;
    return true;
  };
}

export function useSimState<T>(name: string, initial: T | (() => T), valid: Check<T>) {
  return useDraftState<T>(name, initial, (value) => valid(value) ? value : undefined);
}
