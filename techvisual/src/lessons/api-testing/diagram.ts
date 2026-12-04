import type { DiagramConfig } from '../../engine';

export const diagram: DiagramConfig = {
  scene: {
    width: 720,
    height: 220,
    tallNodes: true,
    nodes: [
      { id: 'test', kind: 'test', x: 90, y: 110, labelKey: 'node.test', noteKey: 'note.arrange', stateLabelKeys: { healthy: 'state.ready', down: 'state.failing' } },
      { id: 'api', kind: 'api', x: 360, y: 110, labelKey: 'node.api', noteKey: 'note.v1', stateLabelKeys: { healthy: 'state.running', degraded: 'state.buggy' } },
      { id: 'db', kind: 'database', x: 630, y: 110, labelKey: 'node.db', noteKey: 'note.user42' },
    ],
    connectors: [
      { id: 'test-api', from: 'test', to: 'api' },
      { id: 'api-db', from: 'api', to: 'db' },
    ],
    compact: {
      width: 360,
      height: 500,
      positions: { test: { x: 180, y: 60 }, api: { x: 180, y: 250 }, db: { x: 180, y: 440 } },
    },
  },
  steps: [
    { id: 'arrange', descriptionKey: 'step.arrange', activeNodes: ['test', 'db'] },
    {
      id: 'act',
      descriptionKey: 'step.act',
      activeConnectors: ['test-api'],
      packets: [{ id: 'req', connectorId: 'test-api', direction: 'forward', tone: 'request', labelKey: 'packet.get' }],
    },
    {
      id: 'query',
      descriptionKey: 'step.query',
      activeNodes: ['api'],
      activeConnectors: ['api-db'],
      packets: [{ id: 'q', connectorId: 'api-db', direction: 'forward', tone: 'request', labelKey: 'packet.query' }],
    },
    {
      id: 'row',
      descriptionKey: 'step.row',
      activeConnectors: ['api-db'],
      packets: [{ id: 'row', connectorId: 'api-db', direction: 'reverse', tone: 'response', labelKey: 'packet.row' }],
    },
    {
      id: 'response',
      descriptionKey: 'step.response',
      activeConnectors: ['test-api'],
      packets: [{ id: 'res', connectorId: 'test-api', direction: 'reverse', tone: 'response', labelKey: 'packet.ok' }],
    },
    { id: 'assert', descriptionKey: 'step.assert', activeNodes: ['test'], nodeStates: { test: 'healthy' }, nodeNotes: { test: 'note.passed' } },
    { id: 'bug', descriptionKey: 'step.bug', activeNodes: ['api'], nodeStates: { api: 'degraded' }, nodeNotes: { api: 'note.v2', test: 'note.arrange' } },
    {
      id: 'fail',
      descriptionKey: 'step.fail',
      activeNodes: ['test'],
      activeConnectors: ['test-api'],
      packets: [{ id: 'bad', connectorId: 'test-api', direction: 'reverse', tone: 'error', labelKey: 'packet.noEmail' }],
      nodeStates: { test: 'down' },
      nodeNotes: { test: 'note.failed' },
    },
    {
      id: 'fixed',
      descriptionKey: 'step.fixed',
      activeNodes: ['api', 'test'],
      nodeStates: { api: 'healthy', test: 'healthy' },
      nodeNotes: { api: 'note.v3', test: 'note.passed' },
    },
  ],
};
