import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'ui', kind: 'person', x: 100, y: 190, labelKey: 'node.ui', noteKey: 'note.ui' },
      { id: 'db', kind: 'database', x: 400, y: 70, labelKey: 'node.db', noteKey: 'note.db' },
      { id: 'queue', kind: 'checklist', x: 400, y: 310, labelKey: 'node.queue', noteKey: 'note.queue' },
      { id: 'api', kind: 'server', x: 700, y: 190, labelKey: 'node.api', noteKey: 'note.api' },
    ],
    connectors: [
      { id: 'ui-db', from: 'ui', to: 'db' },
      { id: 'ui-queue', from: 'ui', to: 'queue' },
      { id: 'db-api', from: 'db', to: 'api' },
      { id: 'queue-api', from: 'queue', to: 'api' },
    ],
    compact: { width: 360, height: 540, positions: { ui: { x: 180, y: 60 }, db: { x: 90, y: 260 }, queue: { x: 270, y: 260 }, api: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'local', descriptionKey: 'step.local', whyKey: 'why.local', activeNodes: ["ui", "db"], activeConnectors: ["ui-db"], nodeNotes: { db: 'n.local.db' }, packets: [pk('local0', 'ui-db', 'p.local.0', 'request', 'forward')] },
    { id: 'queue', descriptionKey: 'step.queue', whyKey: 'why.queue', activeNodes: ["ui", "queue"], activeConnectors: ["ui-queue"], nodeNotes: { queue: 'n.queue.queue' }, packets: [pk('queue0', 'ui-queue', 'p.queue.0', 'request', 'forward')] },
    { id: 'sync', descriptionKey: 'step.sync', whyKey: 'why.sync', activeNodes: ["db", "api"], activeConnectors: ["db-api"], nodeNotes: { api: 'n.sync.api' }, packets: [pk('sync0', 'db-api', 'p.sync.0', 'request', 'forward')] },
    { id: 'confirm', descriptionKey: 'step.confirm', whyKey: 'why.confirm', activeNodes: ["queue", "api"], activeConnectors: ["queue-api"], nodeNotes: { queue: 'n.confirm.queue' }, packets: [pk('confirm0', 'queue-api', 'p.confirm.0', 'response', 'reverse')] },
  ],
};
