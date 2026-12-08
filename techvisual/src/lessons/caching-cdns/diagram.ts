import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'user', kind: 'client', x: 100, y: 190, labelKey: 'node.user', noteKey: 'note.user' },
      { id: 'cdn', kind: 'cache', x: 400, y: 70, labelKey: 'node.cdn', noteKey: 'note.cdn' },
      { id: 'redis', kind: 'cache', x: 400, y: 310, labelKey: 'node.redis', noteKey: 'note.redis' },
      { id: 'origin', kind: 'server', x: 700, y: 190, labelKey: 'node.origin', noteKey: 'note.origin' },
    ],
    connectors: [
      { id: 'user-cdn', from: 'user', to: 'cdn' },
      { id: 'user-redis', from: 'user', to: 'redis' },
      { id: 'cdn-origin', from: 'cdn', to: 'origin' },
      { id: 'redis-origin', from: 'redis', to: 'origin' },
    ],
    compact: { width: 360, height: 540, positions: { user: { x: 180, y: 60 }, cdn: { x: 90, y: 260 }, redis: { x: 270, y: 260 }, origin: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'cdnHit', descriptionKey: 'step.cdnHit', whyKey: 'why.cdnHit', activeNodes: ["user", "cdn"], activeConnectors: ["user-cdn"], nodeNotes: { cdn: 'n.cdnHit.cdn' }, packets: [pk('cdnHit0', 'user-cdn', 'p.cdnHit.0', 'request', 'forward'), pk('cdnHit1', 'user-cdn', 'p.cdnHit.1', 'response', 'reverse')] },
    { id: 'cdnMiss', descriptionKey: 'step.cdnMiss', whyKey: 'why.cdnMiss', activeNodes: ["user", "cdn", "origin"], activeConnectors: ["user-cdn", "cdn-origin"], nodeNotes: { cdn: 'n.cdnMiss.cdn', origin: 'n.cdnMiss.origin' }, packets: [pk('cdnMiss0', 'cdn-origin', 'p.cdnMiss.0', 'request', 'forward')] },
    { id: 'aside', descriptionKey: 'step.aside', whyKey: 'why.aside', activeNodes: ["user", "redis", "origin"], activeConnectors: ["user-redis", "redis-origin"], nodeNotes: { redis: 'n.aside.redis', origin: 'n.aside.origin' }, packets: [pk('aside0', 'user-redis', 'p.aside.0', 'request', 'forward'), pk('aside1', 'redis-origin', 'p.aside.1', 'request', 'forward')] },
    { id: 'invalidate', descriptionKey: 'step.invalidate', whyKey: 'why.invalidate', activeNodes: ["redis", "origin"], activeConnectors: ["redis-origin"], nodeNotes: { redis: 'n.invalidate.redis', origin: 'n.invalidate.origin' }, packets: [pk('invalidate0', 'redis-origin', 'p.invalidate.0', 'error', 'reverse')] },
    { id: 'stampede', descriptionKey: 'step.stampede', whyKey: 'why.stampede', activeNodes: ["redis", "origin"], activeConnectors: ["redis-origin"], nodeNotes: { origin: 'n.stampede.origin' }, packets: [pk('stampede0', 'redis-origin', 'p.stampede.0', 'error', 'forward')] },
  ],
};
