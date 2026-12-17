import { MAX_LINE_LENGTH } from './terminal';

/** Suggest the shared prefix only. Never choose an arbitrary action for the learner. */
export function completion(value: string, choices: readonly string[]) {
  if (!value.trim()) return;
  const prefix = value.toLowerCase();
  const matches = choices.filter(s => s.toLowerCase().startsWith(prefix));
  if (!matches.length || matches.includes(value)) return;
  let common = matches[0]!;
  for (const match of matches.slice(1)) {
    while (!match.startsWith(common)) common = common.slice(0, -1);
  }
  return { value: common.length >= value.length ? common : value, matches };
}

export function editAtCursor(value: string, start: number, end: number, key: 'u' | 'k' | 'w') {
  const before = value.slice(0, start);
  const left = key === 'u' ? '' : key === 'w' && start === end ? before.trimEnd().replace(/\S+$/, '') : before;
  return { value: left + (key === 'k' ? '' : value.slice(end)), cursor: left.length };
}

export function commandError(text: string) {
  if (text.length > MAX_LINE_LENGTH) return `Use at most ${MAX_LINE_LENGTH} characters. Shorten the command and try again.`;
  if (/[\r\n\u2028\u2029]/.test(text)) return 'Enter one command at a time. Multiple lines cannot run together.';
  return '';
}
