import { questionProblems } from '../platform/quiz/quiz';
import { CONTENT_STATUSES, INTERVIEW_QUESTION_COUNT, MIN_QUIZ_QUESTIONS, type LessonContent, type LessonIntroduction } from './schema';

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
  // The full lesson structure is required for published (English) content.
  if (m.language === 'en') p.push(...validateFullStructure(content));
  return p;
}

const PLACEHOLDER = /\b(TODO|TBD|lorem ipsum|placeholder|FIXME|coming soon)\b/i;
const list = (v: unknown, min: number): v is string[] => Array.isArray(v) && v.length >= min && v.every(nonEmpty);

const introLimits = { question: 85, meaning: 211, purpose: 175, example: 240, check: 175, answer: 195 } satisfies Record<keyof LessonIntroduction, number>;

function validateIntroduction(intro: LessonIntroduction): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const key of Object.keys(introLimits) as (keyof LessonIntroduction)[]) {
    const value = intro?.[key];
    if (!nonEmpty(value)) {
      problems.push(`missing introduction.${key}`);
      continue;
    }
    if (value.length > introLimits[key]) problems.push(`introduction.${key} exceeds ${introLimits[key]} characters`);
    if (seen.has(value.trim())) problems.push(`introduction.${key} repeats an earlier field`);
    if ((key === 'question' || key === 'check') && !value.trim().endsWith('?')) problems.push(`introduction.${key} needs a question`);
    seen.add(value.trim());
  }
  return problems;
}

function validateFullStructure(c: LessonContent): string[] {
  const p = validateIntroduction(c.introduction);
  const words = Object.entries(c.vocabulary ?? {});
  if (Array.isArray(c.vocabulary) || words.length < 2 || words.length > 6 ||
      words.some(([word, meaning]) => !nonEmpty(word) || !nonEmpty(meaning) || meaning.length > 180)) {
    p.push('vocabulary needs 2 to 6 terms with short explanations');
  }
  if (!list(c.objectives, 3)) p.push('objectives needs at least 3 items');
  if (!list(c.problem?.paragraphs, 1)) p.push('problem needs paragraphs');
  if (!nonEmpty(c.config?.intro) || !Array.isArray(c.config?.examples) || c.config.examples.length < 1) p.push('config needs an intro and examples');
  c.config?.examples?.forEach((e, i) => {
    if (![e.title, e.language, e.code, e.explanation].every(nonEmpty)) p.push(`config example ${i} is incomplete`);
  });
  if (!Array.isArray(c.mistakes) || c.mistakes.length < 3 || !c.mistakes.every((m) => nonEmpty(m.mistake) && nonEmpty(m.fix))) p.push('mistakes needs at least 3 complete items');
  if (!Array.isArray(c.troubleshooting) || c.troubleshooting.length < 2 || !c.troubleshooting.every((t) => [t.symptom, t.cause, t.check, t.fix].every(nonEmpty))) {
    p.push('troubleshooting needs at least 2 complete items');
  }
  if (!list(c.workplace?.paragraphs, 1)) p.push('workplace needs paragraphs');
  if (!Array.isArray(c.quiz) || c.quiz.length < MIN_QUIZ_QUESTIONS) p.push(`quiz needs at least ${MIN_QUIZ_QUESTIONS} questions`);
  const ids = new Set<string>();
  c.quiz?.forEach((q, i) => {
    if (ids.has(q.id)) p.push(`quiz id "${q.id}" repeated`);
    ids.add(q.id);
    for (const prob of questionProblems(q)) p.push(`quiz ${i}: ${prob}`);
  });
  if (!nonEmpty(c.assignment?.task) || !list(c.assignment?.steps, 2) || !list(c.assignment?.doneWhen, 1)) p.push('assignment needs task, steps and doneWhen');
  if (!list(c.summary, 3)) p.push('summary needs at least 3 points');
  if (!Array.isArray(c.simplifications) || c.simplifications.length < 1 || !c.simplifications.every((s) => nonEmpty(s.simplified) && nonEmpty(s.reality))) {
    p.push('simplifications needs at least one item');
  }
  if (!Array.isArray(c.references) || c.references.length < 2 || !c.references.every((r) => nonEmpty(r.title) && /^https:\/\//.test(r.url))) {
    p.push('references needs at least 2 https links');
  }
  const text = JSON.stringify(c);
  const hit = PLACEHOLDER.exec(text);
  if (hit) p.push(`placeholder text "${hit[0]}"`);
  return p;
}

/** Keys present in one language's strings but not the other's. */
export function stringKeyDiff(a: Record<string, string>, b: Record<string, string>): string[] {
  const ka = new Set(Object.keys(a));
  const kb = new Set(Object.keys(b));
  return [...[...ka].filter((k) => !kb.has(k)), ...[...kb].filter((k) => !ka.has(k))].sort();
}
