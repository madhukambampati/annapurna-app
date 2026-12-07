import type { DiagramConfig, Packet } from '../../engine';

const heartbeat = (id: string, connectorId: string): Packet => ({
  id, connectorId, direction: 'reverse', tone: 'response', labelKey: 'tech.packet.lease',
});
const workerLabels = { healthy: 'state.ready', degraded: 'state.noHeartbeat', down: 'state.notReady' };

/**
 * Technical view: the real control-plane components involved in replacing a
 * pod after a node failure. Everything talks through the API server; the
 * controllers and the scheduler watch it and write back their decisions.
 */
export const diagram: DiagramConfig = {
  introKey: 'tech.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'ctrl', kind: 'cluster', x: 120, y: 70, labelKey: 'tech.node.ctrl', noteKey: 'tech.note.have3' },
      { id: 'api', kind: 'api', x: 360, y: 70, labelKey: 'tech.node.api', noteKey: 'tech.note.endpoints3' },
      { id: 'sched', kind: 'cluster', x: 600, y: 70, labelKey: 'tech.node.sched', noteKey: 'tech.note.idle' },
      { id: 'n1', kind: 'server', x: 120, y: 320, labelKey: 'node.n1', noteKey: 'note.web1', stateLabelKeys: workerLabels },
      { id: 'n2', kind: 'server', x: 360, y: 320, labelKey: 'node.n2', noteKey: 'note.web2', stateLabelKeys: workerLabels },
      { id: 'n3', kind: 'server', x: 600, y: 320, labelKey: 'node.n3', noteKey: 'note.web3', stateLabelKeys: workerLabels },
    ],
    connectors: [
      { id: 'ctrl-api', from: 'ctrl', to: 'api', labelKey: 'tech.conn.watch' },
      { id: 'sched-api', from: 'sched', to: 'api', labelKey: 'tech.conn.watch' },
      { id: 'api-n1', from: 'api', to: 'n1' },
      { id: 'api-n2', from: 'api', to: 'n2' },
      { id: 'api-n3', from: 'api', to: 'n3' },
    ],
    compact: {
      width: 360,
      height: 640,
      positions: {
        ctrl: { x: 82, y: 80 }, api: { x: 82, y: 320 }, sched: { x: 82, y: 560 },
        n1: { x: 278, y: 150 }, n2: { x: 278, y: 320 }, n3: { x: 278, y: 490 },
      },
    },
  },
  steps: [
    {
      id: 'intro',
      descriptionKey: 'tech.step.intro',
      whyKey: 'why.intro',
      activeNodes: ['api', 'ctrl'],
    },
    {
      id: 'heartbeats',
      descriptionKey: 'tech.step.heartbeats',
      whyKey: 'why.heartbeats',
      activeNodes: ['n1', 'n2', 'n3'],
      activeConnectors: ['api-n1', 'api-n2', 'api-n3'],
      packets: [heartbeat('h1', 'api-n1'), heartbeat('h2', 'api-n2'), heartbeat('h3', 'api-n3')],
    },
    {
      id: 'crash',
      descriptionKey: 'tech.step.crash',
      whyKey: 'why.crash',
      activeNodes: ['n2'],
      nodeStates: { n2: 'degraded' },
      nodeNotes: { n2: 'note.web2Lost' },
    },
    {
      id: 'notReady',
      descriptionKey: 'tech.step.notReady',
      whyKey: 'why.notReady',
      activeNodes: ['ctrl', 'api', 'n2'],
      activeConnectors: ['ctrl-api'],
      packets: [{ id: 'mark', connectorId: 'ctrl-api', direction: 'forward', tone: 'error', labelKey: 'tech.packet.notReady' }],
      nodeStates: { n2: 'down' },
      nodeNotes: { api: 'tech.note.endpoints2' },
    },
    {
      id: 'wait',
      descriptionKey: 'tech.step.wait',
      whyKey: 'why.wait',
      activeNodes: ['ctrl'],
      nodeNotes: { ctrl: 'tech.note.waiting' },
    },
    {
      id: 'evict',
      descriptionKey: 'tech.step.evict',
      whyKey: 'why.evict',
      activeNodes: ['ctrl', 'api'],
      activeConnectors: ['ctrl-api'],
      packets: [{ id: 'create', connectorId: 'ctrl-api', direction: 'forward', tone: 'request', labelKey: 'tech.packet.create' }],
      nodeNotes: { ctrl: 'tech.note.have2', n2: 'note.noPods' },
    },
    {
      id: 'schedule',
      descriptionKey: 'tech.step.schedule',
      whyKey: 'why.schedule',
      activeNodes: ['sched', 'api'],
      activeConnectors: ['sched-api'],
      packets: [{ id: 'bind', connectorId: 'sched-api', direction: 'forward', tone: 'request', labelKey: 'tech.packet.bind' }],
      nodeNotes: { sched: 'tech.note.picked3' },
    },
    {
      id: 'kubelet',
      descriptionKey: 'tech.step.kubelet',
      whyKey: 'why.kubelet',
      activeNodes: ['n3'],
      activeConnectors: ['api-n3'],
      packets: [{ id: 'spec', connectorId: 'api-n3', direction: 'forward', tone: 'request', labelKey: 'tech.packet.podSpec' }],
      nodeNotes: { n3: 'tech.note.starting4', sched: 'tech.note.idle' },
    },
    {
      id: 'ready',
      descriptionKey: 'tech.step.ready',
      whyKey: 'why.ready',
      activeNodes: ['n3', 'api', 'ctrl'],
      activeConnectors: ['api-n3'],
      packets: [{ id: 'ready', connectorId: 'api-n3', direction: 'reverse', tone: 'response', labelKey: 'tech.packet.ready' }],
      nodeNotes: { n3: 'note.web3and4', api: 'tech.note.endpoints3', ctrl: 'tech.note.have3' },
    },
    {
      id: 'recover',
      descriptionKey: 'tech.step.recover',
      whyKey: 'why.recover',
      activeNodes: ['n2'],
      nodeStates: { n2: 'healthy' },
    },
  ],
};
