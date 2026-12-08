import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'browser', kind: 'client', x: 100, y: 190, labelKey: 'node.browser', noteKey: 'note.browser' },
      { id: 'web', kind: 'container', x: 400, y: 70, labelKey: 'node.web', noteKey: 'note.web' },
      { id: 'vol', kind: 'file', x: 400, y: 310, labelKey: 'node.vol', noteKey: 'note.vol' },
      { id: 'db', kind: 'container', x: 700, y: 190, labelKey: 'node.db', noteKey: 'note.db' },
    ],
    connectors: [
      { id: 'browser-web', from: 'browser', to: 'web' },
      { id: 'browser-vol', from: 'browser', to: 'vol' },
      { id: 'web-db', from: 'web', to: 'db' },
      { id: 'vol-db', from: 'vol', to: 'db' },
    ],
    compact: { width: 360, height: 540, positions: { browser: { x: 180, y: 60 }, web: { x: 90, y: 260 }, vol: { x: 270, y: 260 }, db: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'publish', descriptionKey: 'step.publish', whyKey: 'why.publish', activeNodes: ["browser", "web"], activeConnectors: ["browser-web"], nodeNotes: { web: 'n.publish.web' }, packets: [pk('publish0', 'browser-web', 'p.publish.0', 'request', 'forward')] },
    { id: 'dns', descriptionKey: 'step.dns', whyKey: 'why.dns', activeNodes: ["web", "db"], activeConnectors: ["web-db"], nodeNotes: { db: 'n.dns.db' }, packets: [pk('dns0', 'web-db', 'p.dns.0', 'request', 'forward')] },
    { id: 'write', descriptionKey: 'step.write', whyKey: 'why.write', activeNodes: ["vol", "db"], activeConnectors: ["vol-db"], nodeNotes: { vol: 'n.write.vol' }, packets: [pk('write0', 'vol-db', 'p.write.0', 'request', 'reverse')] },
    { id: 'recreate', descriptionKey: 'step.recreate', whyKey: 'why.recreate', activeNodes: ["vol", "db"], activeConnectors: ["vol-db"], nodeNotes: { db: 'n.recreate.db', vol: 'n.recreate.vol' } },
  ],
};
