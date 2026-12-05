export type Vars = Record<string, string | number>;

/** Replace {name} placeholders. Unknown placeholders are left as-is so they are visible in review. */
export function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}

/** Keys of a flat message file, excluding metadata entries that start with "_". */
export function messageKeys(messages: Record<string, unknown>): string[] {
  return Object.keys(messages).filter((k) => !k.startsWith('_'));
}

/** Placeholder names used in a template, sorted. */
export function placeholders(template: string): string[] {
  return [...template.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort();
}
