import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'client', kind: 'client', x: 100, y: 190, labelKey: 'node.client', noteKey: 'note.client' },
      { id: 'gw', kind: 'api', x: 400, y: 70, labelKey: 'node.gw', noteKey: 'note.gw' },
      { id: 'gw2', kind: 'api', x: 400, y: 310, labelKey: 'node.gw2', noteKey: 'note.gw2' },
      { id: 'redis', kind: 'cache', x: 700, y: 190, labelKey: 'node.redis', noteKey: 'note.redis' },
    ],
    connectors: [
      { id: 'client-gw', from: 'client', to: 'gw' },
      { id: 'client-gw2', from: 'client', to: 'gw2' },
      { id: 'gw-redis', from: 'gw', to: 'redis' },
      { id: 'gw2-redis', from: 'gw2', to: 'redis' },
    ],
    compact: { width: 360, height: 540, positions: { client: { x: 180, y: 60 }, gw: { x: 90, y: 260 }, gw2: { x: 270, y: 260 }, redis: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'take', descriptionKey: 'step.take', whyKey: 'why.take', activeNodes: ["client", "gw"], activeConnectors: ["client-gw"], nodeNotes: { gw: 'n.take.gw' }, packets: [pk('take0', 'client-gw', 'p.take.0', 'request', 'forward')] },
    { id: 'shared', descriptionKey: 'step.shared', whyKey: 'why.shared', activeNodes: ["gw", "gw2", "redis"], activeConnectors: ["gw-redis", "gw2-redis"], nodeNotes: { redis: 'n.shared.redis' }, packets: [pk('shared0', 'gw-redis', 'p.shared.0', 'request', 'forward'), pk('shared1', 'gw2-redis', 'p.shared.1', 'request', 'forward')] },
    { id: 'reject', descriptionKey: 'step.reject', whyKey: 'why.reject', activeNodes: ["client", "gw2"], activeConnectors: ["client-gw2"], nodeNotes: { gw2: 'n.reject.gw2' }, packets: [pk('reject0', 'client-gw2', 'p.reject.0', 'error', 'reverse')] },
    { id: 'backoff', descriptionKey: 'step.backoff', whyKey: 'why.backoff', activeNodes: ["client"], activeConnectors: [], nodeNotes: { client: 'n.backoff.client' } },
  ],
};
