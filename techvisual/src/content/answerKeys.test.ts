import { describe, expect, it } from 'vitest';
import type { LessonContent } from './schema';
import { optionOrder } from '../platform/quiz/quiz';
import { SCENARIOS } from '../data/scenarios';
import { choiceOrder } from '../platform/scenario/scenario';

/**
 * Answer keys must not be guessable (QA audit TV-001, TV-002): the right
 * option must not stand out by being much longer, and must not sit in the
 * same display position most of the time.
 */
const lessons = import.meta.glob<LessonContent>('../../content/*/en.json', { eager: true, import: 'default' });

interface Item { id: string; options: string[]; correct: number[]; order: number[] }

const lessonItems: Item[] = Object.entries(lessons).flatMap(([path, c]) =>
  (c.quiz ?? []).map((q) => ({ id: `${path.split('/')[3]}:${q.id}`, options: q.options, correct: q.correct, order: optionOrder(q) })),
);
const scenarioItems: Item[] = SCENARIOS.flatMap((s) =>
  (['rootCause', 'fix'] as const).map((stage) => ({
    id: `${s.id}:${stage}`,
    options: s[stage].map((c) => c.text),
    correct: s[stage].flatMap((c, i) => (c.correct ? [i] : [])),
    order: choiceOrder(s, stage),
  })),
);

/** Longest correct option compared with the longest wrong one. */
const lengths = (q: Item) => ({
  right: Math.max(...q.correct.map((i) => q.options[i]!.length)),
  wrong: Math.max(...q.options.filter((_, i) => !q.correct.includes(i)).map((o) => o.length)),
});
const ratio = (q: Item) => lengths(q).right / lengths(q).wrong;
/** Short options (a few words) may differ by a handful of characters without giving anything away. */
const standsOut = (q: Item) => ratio(q) > MAX_RATIO && lengths(q).right - lengths(q).wrong > 12;
const MAX_RATIO = 1.25;

for (const [name, items] of [['lesson quizzes', lessonItems], ['incident choices', scenarioItems]] as const) {
  describe(`${name}: answer keys are not guessable`, () => {
    it('has questions to check', () => expect(items.length).toBeGreaterThan(50));

    it(`the right answer is never much longer (over ${MAX_RATIO}x and 12+ characters) than the longest wrong one`, () => {
      expect(items.filter(standsOut).map((q) => `${q.id} ${ratio(q).toFixed(2)}`)).toEqual([]);
    });

    it('"pick the longest option" works no more than 40% of the time', () => {
      const longest = items.filter((q) => ratio(q) > 1).length;
      expect(longest / items.length).toBeLessThanOrEqual(0.4);
    });

    it('the right answer is spread across display positions (none above 40%)', () => {
      const counts = new Map<number, number>();
      for (const q of items) {
        const pos = q.order.indexOf(q.correct[0]!);
        counts.set(pos, (counts.get(pos) ?? 0) + 1);
      }
      for (const n of counts.values()) expect(n / items.length).toBeLessThanOrEqual(0.4);
    });
  });
}
