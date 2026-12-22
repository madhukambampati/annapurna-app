import type { LanguageId } from '../../programming/types';
import { PROGRAMMING_DOCS } from '../../data/programmingDocs';
import { closestWord } from '../search/spelling';
import { searchWithSuggestion, type SearchDoc } from '../search/search';
import { namedLanguage, normalized } from './codingQuestions';
import { MAX_QUESTION, unscopedNotes } from './studyNotes';

const ignored = new Set(
  'the how what which difference you can explain does about please help know give compare tell simple with why from work works example this lesson again when and for would should could meaning mean words that below your any have ante enti cheppandi ela gurinchi cheppu मतलब क्या कैसे समझाइए बताओ ఏంటి అంటే ఎలా గురించి చెప్పండి'.split(' '),
);

// Only recommend a specific lesson for a recognisable subject. Catalogue
// tags and single words such as "error" or "code" are too weak on their own.
const aliases = new Map(unscopedNotes.flatMap(note =>
  note.terms.map(term => [normalized(term), note.source] as const)));
for (const term of ['python', 'variable', 'variables']) aliases.set(term, 'lesson:variables-types-memory');
const subjects = [...aliases.keys()].filter(word => !word.includes(' '));

export function closestMaterials(docs: readonly SearchDoc[], question: string, lessonId?: string, selected?: LanguageId) {
  const text = question.slice(0, MAX_QUESTION);
  const language = namedLanguage(text) ?? selected;
  const course = PROGRAMMING_DOCS.find(doc =>
    doc.key === 'programming:' + (language === 'other' ? 'index' : language ?? 'python'))!;
  const starter = { links: [course], reason: 'starter' } as const;
  if (language) return starter;

  const words = normalized(text).split(' ').filter(word => word.length >= 3 && !ignored.has(word));
  for (const word of words.slice(0, 6)) {
    const alias = closestWord(word, subjects);
    // Known function misspellings have already received a direct answer.
    // Do not suggest this lesson for a different word like fiction or junction.
    if ((alias === 'function' || alias === 'functions') && alias !== word) continue;
    // Retain the established typo links without completing a list with
    // unrelated lessons just to fill space.
    const key = alias && aliases.get(alias);
    if (key === 'topic:programming') return starter;
    if (key?.startsWith('lesson:')) {
      const match = docs.find(doc => doc.key === key);
      if (match) return { links: [match], reason: 'question' } as const;
    }
  }
  const title = words.join(' ');
  const match = title && docs.find(doc => doc.kind === 'lesson' && normalized(doc.title) === title);
  if (match) return { links: [match], reason: 'question' } as const;
  if (words.length >= 2 && words.length <= 4) {
    const { hits } = searchWithSuggestion(docs, title, { kinds: ['lesson'] }, 5);
    const close = hits.find(({ doc }) => {
      const terms = normalized(doc.title + ' ' + doc.topic + ' ' + doc.tags.join(' ')).split(' ');
      return words.every(word => terms.includes(word) || closestWord(word, terms));
    });
    if (close) return { links: [close.doc], reason: 'question' } as const;
  }
  const context = lessonId && docs.find(doc => doc.key === 'lesson:' + lessonId);
  return context ? { links: [context], reason: 'lesson' } as const : starter;
}
