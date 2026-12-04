import type { DiagramConfig } from '../../engine';

/** Small demo diagram that exercises every engine feature. Not a lesson. */
export const previewDiagram: DiagramConfig = {
  scene: {
    width: 720,
    height: 220,
    nodes: [
      { id: 'browser', kind: 'client', x: 100, y: 110, labelKey: 'node.browser' },
      { id: 'server', kind: 'server', x: 360, y: 110, labelKey: 'node.server' },
      { id: 'db', kind: 'database', x: 620, y: 110, labelKey: 'node.database' },
    ],
    connectors: [
      { id: 'browser-server', from: 'browser', to: 'server' },
      { id: 'server-db', from: 'server', to: 'db' },
    ],
    compact: {
      width: 300,
      height: 400,
      positions: { browser: { x: 150, y: 50 }, server: { x: 150, y: 200 }, db: { x: 150, y: 350 } },
    },
  },
  steps: [
    { id: 'idle', descriptionKey: 'step.idle' },
    {
      id: 'request',
      descriptionKey: 'step.request',
      activeNodes: ['browser'],
      activeConnectors: ['browser-server'],
      packets: [{ id: 'req', connectorId: 'browser-server', direction: 'forward', tone: 'request', labelKey: 'packet.request' }],
    },
    {
      id: 'query',
      descriptionKey: 'step.query',
      activeNodes: ['server'],
      activeConnectors: ['server-db'],
      packets: [{ id: 'q', connectorId: 'server-db', direction: 'forward', tone: 'request', labelKey: 'packet.query' }],
    },
    {
      id: 'db-down',
      descriptionKey: 'step.dbDown',
      activeNodes: ['db'],
      nodeStates: { db: 'down', server: 'degraded' },
    },
    {
      id: 'error',
      descriptionKey: 'step.error',
      activeNodes: ['server'],
      activeConnectors: ['browser-server'],
      packets: [{ id: 'err', connectorId: 'browser-server', direction: 'reverse', tone: 'error', labelKey: 'packet.error' }],
    },
    { id: 'recover', descriptionKey: 'step.recover', activeNodes: ['db'], nodeStates: { db: 'healthy', server: 'healthy' } },
    {
      id: 'retry',
      descriptionKey: 'step.retry',
      activeConnectors: ['browser-server', 'server-db'],
      packets: [{ id: 'q2', connectorId: 'server-db', direction: 'forward', tone: 'request', labelKey: 'packet.query' }],
    },
    {
      id: 'success',
      descriptionKey: 'step.success',
      activeNodes: ['browser'],
      activeConnectors: ['browser-server'],
      packets: [{ id: 'ok', connectorId: 'browser-server', direction: 'reverse', tone: 'response', labelKey: 'packet.data' }],
    },
  ],
};
