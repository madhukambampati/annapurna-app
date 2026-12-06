export const TRACK_IDS = ['devops', 'cloud', 'ai', 'agentic'] as const;
export type TrackId = (typeof TRACK_IDS)[number];

export const TRACK_LESSONS: Record<TrackId, readonly string[]> = {
  devops: ['docker-image-vs-container', 'api-testing', 'kubernetes-node-failure'],
  cloud: ['open-a-website', 'load-balancing', 'kubernetes-node-failure'],
  ai: ['how-llms-work', 'rag'],
  agentic: ['how-llms-work', 'rag', 'ai-agent-loop'],
};

export function isTrack(value: unknown): value is TrackId {
  return TRACK_IDS.some((id) => id === value);
}
