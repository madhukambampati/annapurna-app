import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'client', kind: 'client', x: 100, y: 190, labelKey: 'node.client', noteKey: 'note.client' },
      { id: 'server', kind: 'server', x: 400, y: 70, labelKey: 'node.server', noteKey: 'note.server' },
      { id: 'ca', kind: 'server', x: 400, y: 310, labelKey: 'node.ca', noteKey: 'note.ca' },
      { id: 'cm', kind: 'tool', x: 700, y: 190, labelKey: 'node.cm', noteKey: 'note.cm' },
    ],
    connectors: [
      { id: 'client-server', from: 'client', to: 'server' },
      { id: 'client-ca', from: 'client', to: 'ca' },
      { id: 'server-cm', from: 'server', to: 'cm' },
      { id: 'ca-cm', from: 'ca', to: 'cm' },
    ],
    compact: { width: 360, height: 540, positions: { client: { x: 180, y: 60 }, server: { x: 90, y: 260 }, ca: { x: 270, y: 260 }, cm: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'chain', descriptionKey: 'step.chain', whyKey: 'why.chain', activeNodes: ["client", "server"], activeConnectors: ["client-server"], nodeNotes: { server: 'n.chain.server' }, packets: [pk('chain0', 'client-server', 'p.chain.0', 'request', 'forward'), pk('chain1', 'client-server', 'p.chain.1', 'response', 'reverse')] },
    { id: 'verify', descriptionKey: 'step.verify', whyKey: 'why.verify', activeNodes: ["client"], activeConnectors: [], nodeNotes: { client: 'n.verify.client' } },
    { id: 'renew', descriptionKey: 'step.renew', whyKey: 'why.renew', activeNodes: ["server", "cm"], activeConnectors: ["server-cm"], nodeNotes: { cm: 'n.renew.cm' }, packets: [pk('renew0', 'server-cm', 'p.renew.0', 'response', 'reverse')] },
    { id: 'mtls', descriptionKey: 'step.mtls', whyKey: 'why.mtls', activeNodes: ["ca", "cm"], activeConnectors: ["ca-cm"], nodeNotes: { ca: 'n.mtls.ca' }, packets: [pk('mtls0', 'ca-cm', 'p.mtls.0', 'request', 'forward')] },
  ],
};
