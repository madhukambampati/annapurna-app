import { interpolate, type Vars } from '../i18n/format';

export type TextFn = (key: string, vars?: Vars) => string;

/** Model controls, predictions and repair hints share the same human-readable setting. */
export function sliderValue(text: TextFn, value: number, unitKey?: string): string {
  if (!unitKey) return String(value);
  const unit = text(unitKey);
  if (unit.includes('{value}')) return interpolate(unit, { value });
  return String(value) + (/^[%°/]/.test(unit) ? '' : ' ') + unit;
}

/** Look up a lesson string by key; missing keys render as the key so they are visible in review. */
export function makeText(strings: Record<string, string>): TextFn {
  return (key, vars) => interpolate(strings[key] ?? key, vars);
}
