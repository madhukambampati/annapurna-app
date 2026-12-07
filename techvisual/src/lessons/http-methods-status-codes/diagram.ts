import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId: 'c-s', direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 300,
    tallNodes: true,
    nodes: [
      { id: 'client', kind: 'client', x: 140, y: 150, labelKey: 'node.client' },
      { id: 'server', kind: 'api', x: 460, y: 150, labelKey: 'node.server' },
      { id: 'db', kind: 'database', x: 670, y: 150, labelKey: 'node.db' },
    ],
    connectors: [
      { id: 'c-s', from: 'client', to: 'server' },
      { id: 's-d', from: 'server', to: 'db' },
    ],
    compact: { width: 360, height: 460, positions: { client: { x: 180, y: 60 }, server: { x: 180, y: 220 }, db: { x: 180, y: 380 } } },
  },
  steps: [
    { id: 'get', descriptionKey: 'step.get', whyKey: 'why.get', activeNodes: ['client', 'server'], activeConnectors: ['c-s'], packets: [pk('a', 'packet.get')], nodeNotes: { client: 'note.accept' } },
    { id: 'ok', descriptionKey: 'step.ok', whyKey: 'why.ok', activeNodes: ['server', 'db', 'client'], activeConnectors: ['s-d', 'c-s'], packets: [pk('b', 'packet.200', 'response', 'reverse')], nodeNotes: { server: 'note.cache' } },
    { id: 'missing', descriptionKey: 'step.missing', whyKey: 'why.missing', activeNodes: ['client', 'server'], activeConnectors: ['c-s'], packets: [pk('c', 'packet.get99'), pk('d', 'packet.404', 'error', 'reverse')], nodeNotes: { server: 'note.notFound' } },
    { id: 'post', descriptionKey: 'step.post', whyKey: 'why.post', activeNodes: ['client', 'server'], activeConnectors: ['c-s'], packets: [pk('e', 'packet.post'), pk('f', 'packet.401', 'error', 'reverse')], nodeNotes: { client: 'note.noToken', server: 'note.authenticate' } },
    { id: 'token', descriptionKey: 'step.token', whyKey: 'why.token', activeNodes: ['client', 'server', 'db'], activeConnectors: ['c-s', 's-d'], packets: [pk('g', 'packet.postToken')], nodeNotes: { client: 'note.bearer' } },
    { id: 'created', descriptionKey: 'step.created', whyKey: 'why.created', activeNodes: ['server', 'client', 'db'], activeConnectors: ['c-s'], packets: [pk('h', 'packet.201', 'response', 'reverse')], nodeNotes: { server: 'note.location', db: 'note.saved' } },
    { id: 'invalid', descriptionKey: 'step.invalid', whyKey: 'why.invalid', activeNodes: ['client', 'server'], activeConnectors: ['c-s'], packets: [pk('i', 'packet.badBody'), pk('j', 'packet.422', 'error', 'reverse')], nodeNotes: { server: 'note.validation' } },
    { id: 'busy', descriptionKey: 'step.busy', whyKey: 'why.busy', activeNodes: ['server', 'client'], activeConnectors: ['c-s'], packets: [pk('k', 'packet.503', 'error', 'reverse')], nodeStates: { server: 'degraded' }, nodeNotes: { server: 'note.retryAfter' } },
  ],
};
