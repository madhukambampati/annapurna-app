import { spellingDistance } from '../search/spelling';

/** Offer only an unambiguous spelling from this simulator. Never auto-run a correction. */
export function correction(word: string, choices: readonly string[], prefix = ''): string | undefined {
  if (!/^[a-zA-Z][a-zA-Z.\d-]{1,31}$/.test(word) || choices.includes(word)) return;
  const limit = word.length < 6 ? 1 : 2;
  let best = limit + 1;
  let match: string | undefined;
  for (const choice of new Set(choices)) {
    const distance = spellingDistance(word.toLowerCase(), choice.toLowerCase(), limit);
    if (distance < best) {
      best = distance;
      match = choice;
    } else if (distance === best) {
      match = undefined;
    }
  }
  if (match) return 'Did you mean "' + prefix + match + '"?';
}

/** Suggestions contain full examples. Only command names belong in spelling hints. */
export function commandNames(suggestions: readonly string[]) {
  return ['help', 'clear', ...suggestions.map(line => line.trim().split(/\s+/, 1)[0]!)];
}
