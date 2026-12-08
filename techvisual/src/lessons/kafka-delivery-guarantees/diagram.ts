import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'producer', kind: 'api', x: 100, y: 190, labelKey: 'node.producer', noteKey: 'note.producer' },
      { id: 'broker', kind: 'slot', x: 400, y: 70, labelKey: 'node.broker', noteKey: 'note.broker' },
      { id: 'db', kind: 'database', x: 400, y: 310, labelKey: 'node.db', noteKey: 'note.db' },
      { id: 'consumer', kind: 'server', x: 700, y: 190, labelKey: 'node.consumer', noteKey: 'note.consumer' },
    ],
    connectors: [
      { id: 'producer-broker', from: 'producer', to: 'broker' },
      { id: 'producer-db', from: 'producer', to: 'db' },
      { id: 'broker-consumer', from: 'broker', to: 'consumer' },
      { id: 'db-consumer', from: 'db', to: 'consumer' },
    ],
    compact: { width: 360, height: 540, positions: { producer: { x: 180, y: 60 }, broker: { x: 90, y: 260 }, db: { x: 270, y: 260 }, consumer: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'produce', descriptionKey: 'step.produce', whyKey: 'why.produce', activeNodes: ["producer", "broker"], activeConnectors: ["producer-broker"], nodeNotes: { broker: 'n.produce.broker' }, packets: [pk('produce0', 'producer-broker', 'p.produce.0', 'request', 'forward'), pk('produce1', 'producer-broker', 'p.produce.1', 'response', 'reverse')] },
    { id: 'retry', descriptionKey: 'step.retry', whyKey: 'why.retry', activeNodes: ["producer", "broker"], activeConnectors: ["producer-broker"], nodeNotes: { broker: 'n.retry.broker' }, packets: [pk('retry0', 'producer-broker', 'p.retry.0', 'request', 'forward')] },
    { id: 'process', descriptionKey: 'step.process', whyKey: 'why.process', activeNodes: ["broker", "consumer"], activeConnectors: ["broker-consumer"], nodeNotes: { consumer: 'n.process.consumer' }, packets: [pk('process0', 'broker-consumer', 'p.process.0', 'request', 'forward')] },
    { id: 'dedupe', descriptionKey: 'step.dedupe', whyKey: 'why.dedupe', activeNodes: ["consumer", "db"], activeConnectors: ["db-consumer"], nodeNotes: { db: 'n.dedupe.db' }, packets: [pk('dedupe0', 'db-consumer', 'p.dedupe.0', 'request', 'reverse')] },
  ],
};
