// The header and role finder deliberately avoid importing the full catalogue.
// Use stable public keys so all three search surfaces share the same vocabulary.
const aliases = new Map<string, string>([
  ['path:qa-engineer', 'manual software testing tester QA quality assurance'],
  ['path:qa-automation', 'automation automated testing tester'],
  ['path:etl-testing', 'ETL tester data warehouse testing'],
  ['path:ai-quality', 'AI tester testing evaluation'],
  ['path:business-analyst', 'BA business analysis requirements'],
  ['path:frontend', 'front end web developer'],
  ['path:backend', 'back end server developer'],
  ['path:fullstack', 'full stack web software developer'],
  ['path:mobile', 'mobile app developer'],
  ['path:sre', 'SRE'],
  ['path:fde', 'FDE'],
  ['path:network-engineer', 'networking'],
  ['path:security', 'cyber security'],
  ['path:database-engineer', 'database administrator DBA'],
  ['path:data-scientist', 'data science'],
  ['path:data-analyst', 'data analytics'],
  ['path:ai-engineer', 'artificial intelligence'],
  ['path:ml-engineer', 'ML'],
  ['lesson:requirements-acceptance-criteria', 'manual software testing tester QA quality assurance'],
  ['lesson:test-design-techniques', 'manual software testing tester QA'],
  ['lesson:defect-lifecycle', 'manual software testing tester QA'],
]);

export const searchAliases = (key: string) => aliases.get(key) ?? '';

const firstSteps = [
  'path:qa-engineer', 'lesson:requirements-acceptance-criteria', 'lesson:test-design-techniques',
  'path:business-analyst', 'lesson:defect-lifecycle',
];
const nonStarterPaths = new Set([
  'path:qa-automation', 'path:inference-engineering',
  'path:data-structures', 'path:algorithms', 'path:quantum-computing',
]);
const filler = new Set(('how where what which can should do does i am m a an the to become be want like learn learning ' +
  'for as in into with my from scratch new first start starting get find choose fresher freshers beginner beginners ' +
  'job jobs career careers path paths roadmap role roles course courses it tech').split(' '));

/** Remove conversational framing only on discovery queries. Keep technical qualifiers. */
export function discovery(terms: string[]) {
  const phrase = terms.join(' ');
  const noCode = /\b(?:no|without)(?: any)? (?:coding|code|programming)(?: experience| knowledge| skills)?\b/;
  const manual = noCode.test(phrase);
  const career = /\b(?:become|careers?|freshers?|beginners?|from scratch)\b/.test(phrase)
    || /^(?:start|jobs?|how to|i want to|(?:how|where) (?:do|should|can) i)\b/.test(phrase)
    || /\b(?:testers?|testing|qa)\b.*\bjobs?$/.test(phrase);
  const words = career || manual
    ? phrase.replace(noCode, '').split(' ').filter(word => word && !filler.has(word))
    : terms;
  const subject = words.join(' ');
  const testing = /^(?:(?:software|manual) )*(?:testers?|testing|qa|quality assurance)$/.test(subject);
  const broad = (career || manual) && words.length === 0;

  function boost(key: string, level?: string) {
    if (key === 'path:qa-automation' && /^(?:qa )?automation (?:testing|tester)$/.test(subject)) return 120;
    if (broad || testing) {
      const rank = firstSteps.indexOf(key);
      if (rank >= 0) return 160 - 24 * rank;
    }
    if (broad && manual) return 0;
    if (career && key.startsWith('path:') && !nonStarterPaths.has(key)) return 16;
    if (career && level === 'beginner') return 4;
    return 0;
  }
  return { words, broad, boost };
}
