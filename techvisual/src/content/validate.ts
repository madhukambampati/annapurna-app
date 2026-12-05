import { CONTENT_STATUSES, INTERVIEW_QUESTION_COUNT, type LessonContent } from './schema';

const nonEmpty = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

/** Validate one lesson content file. Returns problems (empty when valid). */
export function validateLessonContent(content: LessonContent, requiredKeys: string[] = []): string[] {
  const p: string[] = [];
  const m = content._meta;
  if (!m) return ['missing _meta'];
  if (!(CONTENT_STATUSES as readonly string[]).includes(m.status)) p.push(`unknown status "${m.status}"`);
  if (m.language === 'te' && m.status === 'draft') {
    p.push('Telugu content must be marked "machine-drafted, needs owner review" until approved');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m.lastReviewed ?? '')) p.push('lastReviewed must be YYYY-MM-DD');
  if (!nonEmpty(content.title)) p.push('missing title');
  if (!nonEmpty(content.metaDescription)) p.push('missing metaDescription');
  else if (content.metaDescription.length > 200) p.push('metaDescription is longer than 200 characters');
  if (!content.analogy?.paragraphs?.length || !content.analogy.paragraphs.every(nonEmpty)) p.push('analogy needs paragraphs');
  if (!content.explanation?.paragraphs?.length || !content.explanation.paragraphs.every(nonEmpty)) {
    p.push('explanation needs paragraphs');
  }
  if (!nonEmpty(content.experiment?.intro)) p.push('missing experiment.intro');
  if (!nonEmpty(content.breakIt?.intro)) p.push('missing breakIt.intro');
  if (content.interview?.length !== INTERVIEW_QUESTION_COUNT) {
    p.push(`interview needs exactly ${INTERVIEW_QUESTION_COUNT} questions`);
  }
  content.interview?.forEach((q, i) => {
    if (!nonEmpty(q.question) || !nonEmpty(q.answer)) p.push(`interview item ${i} is incomplete`);
  });
  for (const key of requiredKeys) {
    if (!nonEmpty(content.strings?.[key])) p.push(`missing string "${key}"`);
  }
  return p;
}

/** Keys present in one language's strings but not the other's. */
export function stringKeyDiff(a: Record<string, string>, b: Record<string, string>): string[] {
  const ka = new Set(Object.keys(a));
  const kb = new Set(Object.keys(b));
  return [...[...ka].filter((k) => !kb.has(k)), ...[...kb].filter((k) => !ka.has(k))].sort();
}
