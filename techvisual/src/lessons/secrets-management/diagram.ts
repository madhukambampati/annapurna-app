import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'app', kind: 'pod', x: 100, y: 190, labelKey: 'node.app', noteKey: 'note.app' },
      { id: 'id', kind: 'server', x: 400, y: 70, labelKey: 'node.id', noteKey: 'note.id' },
      { id: 'vault', kind: 'server', x: 400, y: 310, labelKey: 'node.vault', noteKey: 'note.vault' },
      { id: 'db', kind: 'database', x: 700, y: 190, labelKey: 'node.db', noteKey: 'note.db' },
    ],
    connectors: [
      { id: 'app-id', from: 'app', to: 'id' },
      { id: 'app-vault', from: 'app', to: 'vault' },
      { id: 'id-db', from: 'id', to: 'db' },
      { id: 'vault-db', from: 'vault', to: 'db' },
    ],
    compact: { width: 360, height: 540, positions: { app: { x: 180, y: 60 }, id: { x: 90, y: 260 }, vault: { x: 270, y: 260 }, db: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'identity', descriptionKey: 'step.identity', whyKey: 'why.identity', activeNodes: ["app", "id"], activeConnectors: ["app-id"], nodeNotes: { id: 'n.identity.id' }, packets: [pk('identity0', 'app-id', 'p.identity.0', 'request', 'forward')] },
    { id: 'request', descriptionKey: 'step.request', whyKey: 'why.request', activeNodes: ["app", "vault"], activeConnectors: ["app-vault"], nodeNotes: { vault: 'n.request.vault' }, packets: [pk('request0', 'app-vault', 'p.request.0', 'request', 'forward')] },
    { id: 'dynamic', descriptionKey: 'step.dynamic', whyKey: 'why.dynamic', activeNodes: ["vault", "db"], activeConnectors: ["vault-db"], nodeNotes: { db: 'n.dynamic.db' }, packets: [pk('dynamic0', 'vault-db', 'p.dynamic.0', 'request', 'forward')] },
    { id: 'rotate', descriptionKey: 'step.rotate', whyKey: 'why.rotate', activeNodes: ["id", "db"], activeConnectors: ["id-db"], nodeNotes: { db: 'n.rotate.db' }, packets: [pk('rotate0', 'id-db', 'p.rotate.0', 'error', 'forward')] },
  ],
};
