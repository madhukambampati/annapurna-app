import { interpolate, type Vars } from '../i18n/format';

export type TextFn = (key: string, vars?: Vars) => string;

/** Look up a lesson string by key; missing keys render as the key so they are visible in review. */
export function makeText(strings: Record<string, string>): TextFn {
  return (key, vars) => interpolate(strings[key] ?? key, vars);
}
