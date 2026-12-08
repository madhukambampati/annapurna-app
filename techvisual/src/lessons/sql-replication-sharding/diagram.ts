import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'app', kind: 'server', x: 100, y: 190, labelKey: 'node.app', noteKey: 'note.app' },
      { id: 'primary', kind: 'database', x: 400, y: 80, labelKey: 'node.primary', noteKey: 'note.primary', stateLabelKeys: { down: 'state.failed' } },
      { id: 'r1', kind: 'database', x: 400, y: 300, labelKey: 'node.r1', noteKey: 'note.replica', stateLabelKeys: { degraded: 'state.behind' } },
      { id: 'r2', kind: 'database', x: 680, y: 190, labelKey: 'node.r2', noteKey: 'note.replica', stateLabelKeys: { degraded: 'state.behind' } },
    ],
    connectors: [
      { id: 'app-primary', from: 'app', to: 'primary' },
      { id: 'app-r1', from: 'app', to: 'r1' },
      { id: 'primary-r1', from: 'primary', to: 'r1' },
      { id: 'primary-r2', from: 'primary', to: 'r2' },
      { id: 'r1-r2', from: 'r1', to: 'r2' },
    ],
    compact: { width: 360, height: 520, positions: { app: { x: 180, y: 60 }, primary: { x: 90, y: 240 }, r1: { x: 270, y: 240 }, r2: { x: 180, y: 440 } } },
  },
  steps: [
    {
      id: 'write', descriptionKey: 'step.write', whyKey: 'why.write', activeNodes: ['app', 'primary'], activeConnectors: ['app-primary'],
      nodeNotes: { primary: 'note.v2' }, packets: [pk('w', 'app-primary', 'packet.update'), pk('ok', 'app-primary', 'packet.ok', 'response', 'reverse')],
    },
    {
      id: 'stream', descriptionKey: 'step.stream', whyKey: 'why.stream', activeNodes: ['primary', 'r1', 'r2'], activeConnectors: ['primary-r1', 'primary-r2'],
      nodeStates: { r1: 'degraded', r2: 'degraded' }, nodeNotes: { primary: 'note.v2', r1: 'note.v1', r2: 'note.v1' },
      packets: [pk('s1', 'primary-r1', 'packet.wal'), pk('s2', 'primary-r2', 'packet.wal')],
    },
    {
      id: 'stale', descriptionKey: 'step.stale', whyKey: 'why.stale', activeNodes: ['app', 'r1'], activeConnectors: ['app-r1'],
      nodeStates: { r1: 'degraded' }, nodeNotes: { primary: 'note.v2', r1: 'note.v1', app: 'note.sawOld' },
      packets: [pk('q', 'app-r1', 'packet.select'), pk('old', 'app-r1', 'packet.old', 'error', 'reverse')],
    },
    {
      id: 'sync', descriptionKey: 'step.sync', whyKey: 'why.sync', activeNodes: ['app', 'primary', 'r1'], activeConnectors: ['app-primary', 'primary-r1'],
      nodeNotes: { primary: 'note.v3', r1: 'note.v3', app: 'note.waiting' },
      packets: [pk('w3', 'app-primary', 'packet.update'), pk('ack', 'primary-r1', 'packet.ack', 'response', 'reverse')],
    },
    {
      id: 'fail', descriptionKey: 'step.fail', whyKey: 'why.fail', activeNodes: ['primary', 'r1', 'r2'], activeConnectors: ['r1-r2'],
      nodeStates: { primary: 'down', r2: 'degraded' }, nodeNotes: { r1: 'note.promoted', r2: 'note.follows' },
      packets: [pk('f', 'r1-r2', 'packet.wal')],
    },
    {
      id: 'lost', descriptionKey: 'step.lost', whyKey: 'why.lost', activeNodes: ['app', 'r1'], activeConnectors: ['app-r1'],
      nodeStates: { primary: 'down' }, nodeNotes: { r1: 'note.newPrimary', app: 'note.lostWrites' },
      packets: [pk('w4', 'app-r1', 'packet.update'), pk('ok4', 'app-r1', 'packet.ok', 'response', 'reverse')],
    },
  ],
};
