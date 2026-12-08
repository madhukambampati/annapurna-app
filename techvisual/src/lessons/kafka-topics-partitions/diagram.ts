import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'producer', kind: 'api', x: 100, y: 190, labelKey: 'node.producer', noteKey: 'note.producer' },
      { id: 'p0', kind: 'slot', x: 400, y: 70, labelKey: 'node.p0', noteKey: 'note.p0' },
      { id: 'p1', kind: 'slot', x: 400, y: 310, labelKey: 'node.p1', noteKey: 'note.p1' },
      { id: 'consumer', kind: 'server', x: 700, y: 190, labelKey: 'node.consumer', noteKey: 'note.consumer' },
    ],
    connectors: [
      { id: 'producer-p0', from: 'producer', to: 'p0' },
      { id: 'producer-p1', from: 'producer', to: 'p1' },
      { id: 'p0-consumer', from: 'p0', to: 'consumer' },
      { id: 'p1-consumer', from: 'p1', to: 'consumer' },
    ],
    compact: { width: 360, height: 540, positions: { producer: { x: 180, y: 60 }, p0: { x: 90, y: 260 }, p1: { x: 270, y: 260 }, consumer: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'key', descriptionKey: 'step.key', whyKey: 'why.key', activeNodes: ["producer", "p1"], activeConnectors: ["producer-p1"], nodeNotes: { p1: 'n.key.p1' }, packets: [pk('key0', 'producer-p1', 'p.key.0', 'request', 'forward')] },
    { id: 'append', descriptionKey: 'step.append', whyKey: 'why.append', activeNodes: ["p1"], activeConnectors: [], nodeNotes: { p1: 'n.append.p1' } },
    { id: 'spread', descriptionKey: 'step.spread', whyKey: 'why.spread', activeNodes: ["producer", "p0"], activeConnectors: ["producer-p0"], nodeNotes: { p0: 'n.spread.p0' }, packets: [pk('spread0', 'producer-p0', 'p.spread.0', 'request', 'forward')] },
    { id: 'read', descriptionKey: 'step.read', whyKey: 'why.read', activeNodes: ["p1", "consumer"], activeConnectors: ["p1-consumer"], nodeNotes: { consumer: 'n.read.consumer' }, packets: [pk('read0', 'p1-consumer', 'p.read.0', 'request', 'forward')] },
  ],
};
