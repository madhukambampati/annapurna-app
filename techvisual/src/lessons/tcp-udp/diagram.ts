import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 220,
    tallNodes: true,
    nodes: [
      { id: 'client', kind: 'client', x: 100, y: 120, labelKey: 'node.client', noteKey: 'note.client' },
      { id: 'net', kind: 'generic', x: 380, y: 120, labelKey: 'node.net', noteKey: 'note.net', stateLabelKeys: { degraded: 'state.lossy' } },
      { id: 'server', kind: 'server', x: 660, y: 120, labelKey: 'node.server', noteKey: 'note.server' },
    ],
    connectors: [
      { id: 'client-net', from: 'client', to: 'net' },
      { id: 'net-server', from: 'net', to: 'server' },
    ],
    compact: { width: 360, height: 500, positions: { client: { x: 180, y: 60 }, net: { x: 180, y: 250 }, server: { x: 180, y: 440 } } },
  },
  steps: [
    { id: 'syn', descriptionKey: 'step.syn', whyKey: 'why.syn', activeNodes: ['client', 'net', 'server'], activeConnectors: ['client-net', 'net-server'], packets: [pk('s1', 'client-net', 'packet.syn'), pk('s2', 'net-server', 'packet.syn')] },
    { id: 'synack', descriptionKey: 'step.synack', whyKey: 'why.synack', activeNodes: ['server', 'net', 'client'], activeConnectors: ['net-server', 'client-net'], packets: [pk('a1', 'net-server', 'packet.synack', 'response', 'reverse'), pk('a2', 'client-net', 'packet.synack', 'response', 'reverse')] },
    { id: 'data', descriptionKey: 'step.data', whyKey: 'why.data', activeNodes: ['client', 'net', 'server'], activeConnectors: ['client-net', 'net-server'], nodeNotes: { client: 'note.established', server: 'note.established' }, packets: [pk('d1', 'client-net', 'packet.ackData'), pk('d2', 'net-server', 'packet.seg1')] },
    { id: 'lost', descriptionKey: 'step.lost', whyKey: 'why.lost', activeNodes: ['client', 'net'], activeConnectors: ['client-net'], nodeStates: { net: 'degraded' }, nodeNotes: { net: 'note.dropped', client: 'note.noAck' }, packets: [pk('l', 'client-net', 'packet.seg2', 'error')] },
    { id: 'resend', descriptionKey: 'step.resend', whyKey: 'why.resend', activeNodes: ['client', 'net', 'server'], activeConnectors: ['client-net', 'net-server'], nodeNotes: { client: 'note.resend', server: 'note.inOrder' }, packets: [pk('r1', 'net-server', 'packet.seg2'), pk('r2', 'net-server', 'packet.ack', 'response', 'reverse')] },
    { id: 'udp', descriptionKey: 'step.udp', whyKey: 'why.udp', activeNodes: ['client', 'net', 'server'], activeConnectors: ['client-net', 'net-server'], nodeStates: { net: 'degraded' }, nodeNotes: { client: 'note.udp', server: 'note.gap' }, packets: [pk('u1', 'client-net', 'packet.dgram'), pk('u2', 'net-server', 'packet.dgram')] },
  ],
};
