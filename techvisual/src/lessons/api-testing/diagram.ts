import type { DiagramConfig } from '../../engine';

/**
 * Technical view of one API test: the request passes the auth check, the
 * business logic computes the order, the database stores it, a response is
 * built, and the test's assertions check that response field by field.
 */
export const diagram: DiagramConfig = {
  introKey: 'tech.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'runner', kind: 'test', x: 100, y: 70, labelKey: 'node.test', noteKey: 'tech.note.arrange', stateLabelKeys: { healthy: 'tech.state.idle' } },
      { id: 'auth', kind: 'tool', x: 360, y: 70, labelKey: 'tech.node.auth', noteKey: 'tech.note.waiting', stateLabelKeys: { healthy: 'state.running', degraded: 'tech.state.rejected' } },
      { id: 'logic', kind: 'function', x: 620, y: 70, labelKey: 'tech.node.logic', noteKey: 'tech.note.waiting', stateLabelKeys: { healthy: 'state.running', degraded: 'state.buggy' } },
      { id: 'assert', kind: 'checklist', x: 100, y: 320, labelKey: 'tech.node.assert', noteKey: 'tech.note.notRun', stateLabelKeys: { healthy: 'state.ready', down: 'state.failing' } },
      { id: 'resp', kind: 'letter', x: 360, y: 320, labelKey: 'tech.node.resp', noteKey: 'tech.note.waiting', quiet: true },
      { id: 'db', kind: 'database', x: 620, y: 320, labelKey: 'node.db', noteKey: 'tech.note.price', quiet: true },
    ],
    connectors: [
      { id: 'runner-auth', from: 'runner', to: 'auth', directed: true },
      { id: 'auth-logic', from: 'auth', to: 'logic', directed: true },
      { id: 'logic-db', from: 'logic', to: 'db' },
      { id: 'logic-resp', from: 'logic', to: 'resp', directed: true },
      { id: 'auth-resp', from: 'auth', to: 'resp', directed: true, hidden: true },
      { id: 'resp-runner', from: 'resp', to: 'runner', directed: true },
      { id: 'resp-assert', from: 'resp', to: 'assert', labelKey: 'tech.conn.checked', directed: true },
    ],
    compact: {
      width: 360,
      height: 480,
      positions: {
        runner: { x: 90, y: 70 }, auth: { x: 270, y: 70 },
        resp: { x: 90, y: 240 }, logic: { x: 270, y: 240 },
        assert: { x: 90, y: 410 }, db: { x: 270, y: 410 },
      },
    },
  },
  steps: [
    {
      id: 'arrange',
      descriptionKey: 'tech.step.arrange',
      whyKey: 'why.arrange',
      activeNodes: ['runner', 'db'],
    },
    {
      id: 'send',
      descriptionKey: 'tech.step.send',
      whyKey: 'why.send',
      activeNodes: ['runner', 'auth'],
      activeConnectors: ['runner-auth'],
      packets: [{ id: 'req', connectorId: 'runner-auth', direction: 'forward', tone: 'request', labelKey: 'tech.packet.post' }],
      nodeNotes: { auth: 'tech.note.checkToken' },
    },
    {
      id: 'logic',
      descriptionKey: 'tech.step.logic',
      whyKey: 'why.logic',
      activeNodes: ['logic'],
      activeConnectors: ['auth-logic'],
      packets: [{ id: 'ok', connectorId: 'auth-logic', direction: 'forward', tone: 'request', labelKey: 'tech.packet.order' }],
      nodeNotes: { auth: 'tech.note.tokenOk', logic: 'tech.note.total30' },
    },
    {
      id: 'save',
      descriptionKey: 'tech.step.save',
      whyKey: 'why.save',
      activeNodes: ['db'],
      activeConnectors: ['logic-db'],
      packets: [{ id: 'ins', connectorId: 'logic-db', direction: 'forward', tone: 'request', labelKey: 'tech.packet.insert' }],
      nodeNotes: { db: 'tech.note.order7' },
    },
    {
      id: 'respond',
      descriptionKey: 'tech.step.respond',
      whyKey: 'why.respond',
      activeNodes: ['resp', 'runner'],
      activeConnectors: ['logic-resp', 'resp-runner'],
      packets: [
        { id: 'r1', connectorId: 'logic-resp', direction: 'forward', tone: 'response', labelKey: 'tech.packet.order7' },
        { id: 'r2', connectorId: 'resp-runner', direction: 'forward', tone: 'response', labelKey: 'tech.packet.201' },
      ],
      nodeNotes: { resp: 'tech.note.resp201' },
    },
    {
      id: 'assert',
      descriptionKey: 'tech.step.assert',
      whyKey: 'why.assert',
      activeNodes: ['assert'],
      activeConnectors: ['resp-assert'],
      nodeNotes: { assert: 'tech.note.pass4' },
    },
    {
      id: 'bug',
      descriptionKey: 'tech.step.bug',
      whyKey: 'why.bug',
      activeNodes: ['logic', 'resp'],
      activeConnectors: ['logic-resp'],
      packets: [{ id: 'b1', connectorId: 'logic-resp', direction: 'forward', tone: 'error', labelKey: 'tech.packet.total10' }],
      nodeStates: { logic: 'degraded' },
      nodeNotes: { logic: 'tech.note.total10', resp: 'tech.note.resp201bad', assert: 'tech.note.notRun' },
    },
    {
      id: 'caught',
      descriptionKey: 'tech.step.caught',
      whyKey: 'why.caught',
      activeNodes: ['assert'],
      activeConnectors: ['resp-assert'],
      nodeStates: { assert: 'down' },
      nodeNotes: { assert: 'tech.note.fail1' },
    },
    {
      id: 'noToken',
      descriptionKey: 'tech.step.noToken',
      whyKey: 'why.noToken',
      activeNodes: ['auth', 'assert'],
      activeConnectors: ['runner-auth', 'auth-resp'],
      connectorVisibility: { 'auth-resp': true },
      packets: [
        { id: 'n1', connectorId: 'runner-auth', direction: 'forward', tone: 'request', labelKey: 'tech.packet.noToken' },
        { id: 'n2', connectorId: 'auth-resp', direction: 'forward', tone: 'error', labelKey: 'tech.packet.401' },
      ],
      nodeStates: { logic: 'healthy', auth: 'degraded', assert: 'healthy' },
      nodeNotes: { auth: 'tech.note.noToken', logic: 'tech.note.notCalled', resp: 'tech.note.resp401', assert: 'tech.note.expect401' },
    },
  ],
};
