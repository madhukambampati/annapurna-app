import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 360,
    tallNodes: true,
    nodes: [
      { id: 'query', kind: 'file', x: 90, y: 180, labelKey: 'node.query', noteKey: 'note.noQuery' },
      { id: 'engine', kind: 'server', x: 300, y: 180, labelKey: 'node.engine', noteKey: 'note.engine', stateLabelKeys: { degraded: 'state.rejected' } },
      { id: 'customers', kind: 'database', x: 520, y: 70, labelKey: 'node.customers', noteKey: 'note.customers' },
      { id: 'orders', kind: 'database', x: 520, y: 290, labelKey: 'node.orders', noteKey: 'note.orders' },
      { id: 'result', kind: 'checklist', x: 700, y: 180, labelKey: 'node.result', noteKey: 'note.inner', hidden: true },
    ],
    connectors: [
      { id: 'query-engine', from: 'query', to: 'engine' },
      { id: 'engine-customers', from: 'engine', to: 'customers' },
      { id: 'engine-orders', from: 'engine', to: 'orders' },
      { id: 'engine-result', from: 'engine', to: 'result' },
    ],
    compact: {
      width: 360,
      height: 600,
      positions: { query: { x: 180, y: 70 }, engine: { x: 180, y: 220 }, customers: { x: 90, y: 380 }, orders: { x: 270, y: 380 }, result: { x: 180, y: 540 } },
    },
  },
  steps: [
    { id: 'tables', descriptionKey: 'step.tables', whyKey: 'why.tables', activeNodes: ['customers', 'orders'] },
    { id: 'pk', descriptionKey: 'step.pk', whyKey: 'why.pk', activeNodes: ['customers'], nodeNotes: { customers: 'note.pk' } },
    { id: 'fk', descriptionKey: 'step.fk', whyKey: 'why.fk', activeNodes: ['orders', 'customers'], nodeNotes: { orders: 'note.fk' } },
    { id: 'query', descriptionKey: 'step.query', whyKey: 'why.query', activeNodes: ['query', 'engine'], activeConnectors: ['query-engine'], nodeNotes: { query: 'note.join' }, packets: [pk('q', 'query-engine', 'packet.select')] },
    {
      id: 'match', descriptionKey: 'step.match', whyKey: 'why.match', activeNodes: ['engine', 'customers', 'orders'], activeConnectors: ['engine-customers', 'engine-orders'],
      nodeNotes: { engine: 'note.match' }, packets: [pk('m1', 'engine-customers', 'packet.read'), pk('m2', 'engine-orders', 'packet.read')],
    },
    {
      id: 'inner', descriptionKey: 'step.inner', whyKey: 'why.inner', activeNodes: ['engine', 'result'], activeConnectors: ['engine-result'],
      nodeVisibility: { result: true }, packets: [pk('i', 'engine-result', 'packet.rows3')],
    },
    {
      id: 'left', descriptionKey: 'step.left', whyKey: 'why.left', activeNodes: ['query', 'engine', 'result'], activeConnectors: ['query-engine', 'engine-result'],
      nodeNotes: { query: 'note.leftJoin', result: 'note.left' }, packets: [pk('l1', 'query-engine', 'packet.left'), pk('l2', 'engine-result', 'packet.rows4')],
    },
    {
      id: 'protect', descriptionKey: 'step.protect', whyKey: 'why.protect', activeNodes: ['query', 'engine', 'orders'], activeConnectors: ['query-engine'],
      nodeStates: { engine: 'degraded' }, nodeNotes: { query: 'note.insert', engine: 'note.fkError' },
      packets: [pk('x', 'query-engine', 'packet.insert', 'error'), pk('x2', 'query-engine', 'packet.error', 'error', 'reverse')],
    },
  ],
};
