import { closestWord } from '../search/spelling';
import { searchWithSuggestion, type SearchDoc } from '../search/search';
import { MAX_QUESTION, STUDY_NOTES } from './studyNotes';

const ignored = new Set(
  'the how what which difference you can explain does about please help know give compare tell simple with why from work works example this lesson again when and for would should could meaning mean words that below your any have ante enti cheppandi ela gurinchi cheppu मतलब क्या कैसे समझाइए बताओ ఏంటి అంటే ఎలా గురించి చెప్పండి'.split(' '),
);
const aliases = STUDY_NOTES.flatMap(note => note.terms.map(term => term.normalize('NFC').toLowerCase()));

/** A question may contain several unknown words. Rank links, never present guesses as answers. */
export function closestMaterials(docs: readonly SearchDoc[], question: string, lessonId?: string) {
  const words = question.slice(0, MAX_QUESTION).normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  const terms = [...new Set(words.filter(word => word.length >= 3 && !ignored.has(word)))].slice(0, 6);
  const scores = new Map<SearchDoc, number>();
  for (const term of terms) {
    if (/[a-z]/.test(term)) {
      const { hits, suggestion } = searchWithSuggestion(docs, term, { kinds: ['lesson', 'topic'] }, 10);
      for (const { doc, score } of hits) {
        // Prefer distinctive terms over generic words that occur everywhere.
        scores.set(doc, (scores.get(doc) ?? 0) + (suggestion ? 0.75 : 1) * score / Math.sqrt(hits.length));
      }
    } else {
      // The English catalogue does not index Telugu or Devanagari spellings.
      const alias = closestWord(term, aliases);
      const key = alias && STUDY_NOTES.find(note => note.terms.includes(alias))?.source;
      const doc = key && docs.find(d => d.key === key);
      if (doc) scores.set(doc, (scores.get(doc) ?? 0) + 12);
    }
  }
  const ranked = [...scores.keys()].sort((a, b) => scores.get(b)! - scores.get(a)!);
  // Opening Help from a lesson is useful context, but never evidence of a match.
  const context = docs.find(doc => doc.key === 'lesson:' + lessonId);
  const reason = ranked.length ? 'question' : context ? 'lesson' : 'starter';
  if (!ranked.length && context) ranked.push(context);
  const topic = ranked[0]?.topic;
  if (topic) {
    // Fill a short list from the same subject, even if it has few beginner lessons.
    ranked.push(...docs.filter(d => d.key === 'topic:' + topic));
    const related = docs.filter(d => d.kind === 'lesson' && d.topic === topic);
    ranked.push(...related.filter(d => d.level === 'beginner'), ...related);
  }

  // When no term is recognisable, label these explicitly as starting points.
  for (const id of ['variables-types-memory', 'open-a-website', 'test-design-techniques']) {
    const start = docs.find(doc => doc.key === 'lesson:' + id);
    if (start) ranked.push(start);
  }
  return { links: [...new Set(ranked)].slice(0, 3), reason } as const;
}
