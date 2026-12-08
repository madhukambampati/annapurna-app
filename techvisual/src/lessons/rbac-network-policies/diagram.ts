import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'dev', kind: 'client', x: 100, y: 190, labelKey: 'node.dev', noteKey: 'note.dev' },
      { id: 'api', kind: 'api', x: 400, y: 70, labelKey: 'node.api', noteKey: 'note.api' },
      { id: 'front', kind: 'pod', x: 400, y: 310, labelKey: 'node.front', noteKey: 'note.front' },
      { id: 'db', kind: 'database', x: 700, y: 190, labelKey: 'node.db', noteKey: 'note.db' },
    ],
    connectors: [
      { id: 'dev-api', from: 'dev', to: 'api' },
      { id: 'dev-front', from: 'dev', to: 'front' },
      { id: 'api-db', from: 'api', to: 'db' },
      { id: 'front-db', from: 'front', to: 'db' },
    ],
    compact: { width: 360, height: 540, positions: { dev: { x: 180, y: 60 }, api: { x: 90, y: 260 }, front: { x: 270, y: 260 }, db: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'authn', descriptionKey: 'step.authn', whyKey: 'why.authn', activeNodes: ["dev", "api"], activeConnectors: ["dev-api"], nodeNotes: { api: 'n.authn.api' }, packets: [pk('authn0', 'dev-api', 'p.authn.0', 'request', 'forward')] },
    { id: 'authz', descriptionKey: 'step.authz', whyKey: 'why.authz', activeNodes: ["dev", "api"], activeConnectors: ["dev-api"], nodeNotes: { api: 'n.authz.api' } },
    { id: 'deny', descriptionKey: 'step.deny', whyKey: 'why.deny', activeNodes: ["dev", "api"], activeConnectors: ["dev-api"], nodeNotes: { api: 'n.deny.api' }, packets: [pk('deny0', 'dev-api', 'p.deny.0', 'error', 'forward')] },
    { id: 'netpol', descriptionKey: 'step.netpol', whyKey: 'why.netpol', activeNodes: ["front", "db"], activeConnectors: ["front-db"], nodeNotes: { db: 'n.netpol.db' }, packets: [pk('netpol0', 'front-db', 'p.netpol.0', 'error', 'forward')] },
  ],
};
