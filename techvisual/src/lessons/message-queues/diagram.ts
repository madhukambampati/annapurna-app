import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'shop', kind: 'api', x: 100, y: 190, labelKey: 'node.shop', noteKey: 'note.shop' },
      { id: 'queue', kind: 'slot', x: 400, y: 70, labelKey: 'node.queue', noteKey: 'note.queue' },
      { id: 'dlq', kind: 'slot', x: 400, y: 310, labelKey: 'node.dlq', noteKey: 'note.dlq' },
      { id: 'worker', kind: 'server', x: 700, y: 190, labelKey: 'node.worker', noteKey: 'note.worker' },
    ],
    connectors: [
      { id: 'shop-queue', from: 'shop', to: 'queue' },
      { id: 'shop-dlq', from: 'shop', to: 'dlq' },
      { id: 'queue-worker', from: 'queue', to: 'worker' },
      { id: 'dlq-worker', from: 'dlq', to: 'worker' },
    ],
    compact: { width: 360, height: 540, positions: { shop: { x: 180, y: 60 }, queue: { x: 90, y: 260 }, dlq: { x: 270, y: 260 }, worker: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'publish', descriptionKey: 'step.publish', whyKey: 'why.publish', activeNodes: ["shop", "queue"], activeConnectors: ["shop-queue"], nodeNotes: { queue: 'n.publish.queue' }, packets: [pk('publish0', 'shop-queue', 'p.publish.0', 'request', 'forward')] },
    { id: 'consume', descriptionKey: 'step.consume', whyKey: 'why.consume', activeNodes: ["queue", "worker"], activeConnectors: ["queue-worker"], nodeNotes: { worker: 'n.consume.worker' }, packets: [pk('consume0', 'queue-worker', 'p.consume.0', 'request', 'forward'), pk('consume1', 'queue-worker', 'p.consume.1', 'response', 'reverse')] },
    { id: 'backlog', descriptionKey: 'step.backlog', whyKey: 'why.backlog', activeNodes: ["shop", "queue", "worker"], activeConnectors: ["shop-queue", "queue-worker"], nodeNotes: { queue: 'n.backlog.queue' } },
    { id: 'redeliver', descriptionKey: 'step.redeliver', whyKey: 'why.redeliver', activeNodes: ["queue", "worker"], activeConnectors: ["queue-worker"], nodeNotes: { worker: 'n.redeliver.worker' }, packets: [pk('redeliver0', 'queue-worker', 'p.redeliver.0', 'request', 'forward')] },
    { id: 'dlq', descriptionKey: 'step.dlq', whyKey: 'why.dlq', activeNodes: ["dlq", "worker"], activeConnectors: ["dlq-worker"], nodeNotes: { dlq: 'n.dlq.dlq' }, packets: [pk('dlq0', 'dlq-worker', 'p.dlq.0', 'error', 'reverse')] },
  ],
};
