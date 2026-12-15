/**
 * Restricted Damerau–Levenshtein distance, capped at the threshold + 1.
 * Swapping two neighbouring letters counts as a single keystroke error.
 * We skip rows outside the edit band and never compare long pasted text.
 */
export function spellingDistance(input: string, word: string, limit: 1 | 2): number {
  const miss = limit + 1;
  if (input.length > 32 || word.length > 32 || Math.abs(input.length - word.length) > limit) return miss;
  if (input === word) return 0;
  let earlier: number[] = [];
  let last = Array.from({ length: word.length + 1 }, (_, i) => i);
  for (let i = 1; i <= input.length; i++) {
    const row = [i];
    let best = i;
    for (let j = Math.max(1, i - limit); j <= Math.min(word.length, i + limit); j++) {
      const edits = Math.min(
        (last[j] ?? miss) + 1,
        (row[j - 1] ?? miss) + 1,
        (last[j - 1] ?? miss) + Number(input[i - 1] !== word[j - 1]),
      );
      const swap = i > 1 && j > 1 && input[i - 1] === word[j - 2] && input[i - 2] === word[j - 1];
      row[j] = swap ? Math.min(edits, (earlier[j - 2] ?? miss) + 1) : edits;
      best = Math.min(best, row[j]!);
    }
    if (best > limit) return miss;
    earlier = last;
    last = row;
  }
  return Math.min(last[word.length] ?? miss, miss);
}

/** Avoid guessing at short acronyms or numbers. Prefer the nearest real catalogue word. */
export function closestWord(input: string, vocabulary: Iterable<string>): string | undefined {
  if (input.length < 4 || input.length > 32 || !/^[\p{L}\p{M}]+$/u.test(input)) return;
  const limit = input.length < 6 ? 1 : 2;
  let best = limit + 1;
  let suggestion: string | undefined;
  for (const word of vocabulary) {
    if (word === input) return input;
    if (word.length < 4 || Math.abs(input.length - word.length) >= best) continue;
    const distance = spellingDistance(input, word, limit);
    if (distance < best) {
      best = distance;
      suggestion = word;
    }
  }
  return suggestion;
}
