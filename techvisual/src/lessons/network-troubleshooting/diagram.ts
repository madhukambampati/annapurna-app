import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 300,
    tallNodes: true,
    nodes: [
      { id: 'laptop', kind: 'client', x: 100, y: 210, labelKey: 'node.laptop', noteKey: 'note.laptop' },
      { id: 'dns', kind: 'dns', x: 100, y: 60, labelKey: 'node.dns', noteKey: 'note.dns' },
      { id: 'firewall', kind: 'generic', x: 380, y: 210, labelKey: 'node.firewall', noteKey: 'note.firewall', stateLabelKeys: { degraded: 'state.dropsIcmp' } },
      { id: 'server', kind: 'server', x: 660, y: 210, labelKey: 'node.server', noteKey: 'note.server', stateLabelKeys: { down: 'state.notListening' } },
    ],
    connectors: [
      { id: 'laptop-dns', from: 'laptop', to: 'dns' },
      { id: 'laptop-firewall', from: 'laptop', to: 'firewall' },
      { id: 'firewall-server', from: 'firewall', to: 'server' },
    ],
    compact: { width: 360, height: 360, positions: { laptop: { x: 90, y: 70 }, dns: { x: 270, y: 70 }, firewall: { x: 90, y: 280 }, server: { x: 270, y: 280 } } },
  },
  steps: [
    {
      id: 'dig', descriptionKey: 'step.dig', whyKey: 'why.dig', activeNodes: ['laptop', 'dns'], activeConnectors: ['laptop-dns'],
      nodeStates: { server: 'down' }, nodeNotes: { laptop: 'note.dig' }, packets: [pk('q', 'laptop-dns', 'packet.query'), pk('a', 'laptop-dns', 'packet.answer', 'response', 'reverse')],
    },
    {
      id: 'ping', descriptionKey: 'step.ping', whyKey: 'why.ping', activeNodes: ['laptop', 'firewall'], activeConnectors: ['laptop-firewall'],
      nodeStates: { firewall: 'degraded', server: 'down' }, nodeNotes: { laptop: 'note.ping' }, packets: [pk('p', 'laptop-firewall', 'packet.icmp', 'error')],
    },
    {
      id: 'nc', descriptionKey: 'step.nc', whyKey: 'why.nc', activeNodes: ['laptop', 'firewall', 'server'], activeConnectors: ['laptop-firewall', 'firewall-server'],
      nodeStates: { server: 'down' }, nodeNotes: { laptop: 'note.refused' },
      packets: [pk('s', 'firewall-server', 'packet.syn'), pk('r', 'firewall-server', 'packet.rst', 'error', 'reverse')],
    },
    { id: 'server', descriptionKey: 'step.server', whyKey: 'why.server', activeNodes: ['server'], nodeStates: { server: 'down' }, nodeNotes: { server: 'note.ss' } },
    {
      id: 'fixed', descriptionKey: 'step.fixed', whyKey: 'why.fixed', activeNodes: ['laptop', 'firewall', 'server'], activeConnectors: ['laptop-firewall', 'firewall-server'],
      nodeNotes: { server: 'note.listening', laptop: 'note.ok' }, packets: [pk('g', 'laptop-firewall', 'packet.get'), pk('ok', 'firewall-server', 'packet.200', 'response', 'reverse')],
    },
  ],
};
