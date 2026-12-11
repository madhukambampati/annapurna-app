/** First authored visual workshops, in the suggested learning order. */
export const PILOT_LESSONS = [
  'variables-types-memory',
  'control-flow-functions',
  'open-a-website',
  'api-testing',
  'sql-tables-joins',
  'docker-image-vs-container',
  'kubernetes-node-failure',
  'ci-pipelines',
  'rag',
  'llm-inference-serving',
] as const;

export function hasWorkshop(lessonId: string): boolean {
  return PILOT_LESSONS.some((id) => id === lessonId);
}
