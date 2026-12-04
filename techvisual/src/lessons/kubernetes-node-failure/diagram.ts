import type { DiagramConfig, Packet } from '../../engine';

const heartbeat = (id: string, connectorId: string): Packet => ({
  id, connectorId, direction: 'reverse', tone: 'response', labelKey: 'packet.heartbeat',
});
const workerLabels = { healthy: 'state.ready', degraded: 'state.noHeartbeat', down: 'state.notReady' };

export const diagram: DiagramConfig = {
  scene: {
    width: 720,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'cp', kind: 'cluster', x: 360, y: 60, labelKey: 'node.controlPlane', noteKey: 'note.wants3' },
      { id: 'n1', kind: 'server', x: 120, y: 270, labelKey: 'node.n1', noteKey: 'note.web1', stateLabelKeys: workerLabels },
      { id: 'n2', kind: 'server', x: 360, y: 270, labelKey: 'node.n2', noteKey: 'note.web2', stateLabelKeys: workerLabels },
      { id: 'n3', kind: 'server', x: 600, y: 270, labelKey: 'node.n3', noteKey: 'note.web3', stateLabelKeys: workerLabels },
    ],
    connectors: [
      { id: 'cp-n1', from: 'cp', to: 'n1' },
      { id: 'cp-n2', from: 'cp', to: 'n2' },
      { id: 'cp-n3', from: 'cp', to: 'n3' },
    ],
    compact: {
      width: 360,
      height: 520,
      positions: { cp: { x: 82, y: 260 }, n1: { x: 278, y: 70 }, n2: { x: 278, y: 260 }, n3: { x: 278, y: 450 } },
    },
  },
  steps: [
    { id: 'intro', descriptionKey: 'step.intro', activeNodes: ['cp'] },
    {
      id: 'heartbeats',
      descriptionKey: 'step.heartbeats',
      activeConnectors: ['cp-n1', 'cp-n2', 'cp-n3'],
      packets: [heartbeat('h1', 'cp-n1'), heartbeat('h2', 'cp-n2'), heartbeat('h3', 'cp-n3')],
    },
    { id: 'crash', descriptionKey: 'step.crash', activeNodes: ['n2'], nodeStates: { n2: 'degraded' }, nodeNotes: { n2: 'note.web2Lost' } },
    {
      id: 'missed',
      descriptionKey: 'step.missed',
      activeConnectors: ['cp-n1', 'cp-n3'],
      packets: [heartbeat('h4', 'cp-n1'), heartbeat('h5', 'cp-n3')],
    },
    { id: 'notReady', descriptionKey: 'step.notReady', activeNodes: ['cp', 'n2'], nodeStates: { n2: 'down' } },
    { id: 'wait', descriptionKey: 'step.wait', activeNodes: ['cp'] },
    { id: 'evict', descriptionKey: 'step.evict', activeNodes: ['cp'], nodeNotes: { n2: 'note.noPods', cp: 'note.creates4' } },
    {
      id: 'schedule',
      descriptionKey: 'step.schedule',
      activeNodes: ['n3'],
      activeConnectors: ['cp-n3'],
      packets: [{ id: 'p4', connectorId: 'cp-n3', direction: 'forward', tone: 'request', labelKey: 'packet.web4' }],
      nodeNotes: { n3: 'note.web3and4', cp: 'note.wants3' },
    },
    { id: 'running', descriptionKey: 'step.running', activeNodes: ['n1', 'n3'] },
    { id: 'recover', descriptionKey: 'step.recover', activeNodes: ['n2'], nodeStates: { n2: 'healthy' } },
  ],
};
