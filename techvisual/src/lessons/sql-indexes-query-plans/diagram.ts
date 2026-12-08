import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'query', kind: 'file', x: 100, y: 190, labelKey: 'node.query', noteKey: 'note.query' },
      { id: 'planner', kind: 'server', x: 310, y: 190, labelKey: 'node.planner', noteKey: 'note.planner' },
      { id: 'table', kind: 'database', x: 560, y: 80, labelKey: 'node.table', noteKey: 'note.table', stateLabelKeys: { degraded: 'state.scanning' } },
      { id: 'index', kind: 'book', x: 560, y: 300, labelKey: 'node.index', noteKey: 'note.index', hidden: true },
      { id: 'result', kind: 'checklist', x: 720, y: 190, labelKey: 'node.result', noteKey: 'note.result' },
    ],
    connectors: [
      { id: 'query-planner', from: 'query', to: 'planner' },
      { id: 'planner-table', from: 'planner', to: 'table' },
      { id: 'planner-index', from: 'planner', to: 'index' },
      { id: 'index-table', from: 'index', to: 'table' },
      { id: 'table-result', from: 'table', to: 'result' },
    ],
    compact: {
      width: 360,
      height: 600,
      positions: { query: { x: 90, y: 70 }, planner: { x: 270, y: 70 }, index: { x: 90, y: 270 }, table: { x: 270, y: 270 }, result: { x: 270, y: 480 } },
    },
  },
  steps: [
    {
      id: 'query', descriptionKey: 'step.query', whyKey: 'why.query', activeNodes: ['query', 'planner'], activeConnectors: ['query-planner'],
      packets: [pk('q', 'query-planner', 'packet.sql')],
    },
    { id: 'estimate', descriptionKey: 'step.estimate', whyKey: 'why.estimate', activeNodes: ['planner'], nodeNotes: { planner: 'note.estimate' } },
    {
      id: 'seq', descriptionKey: 'step.seq', whyKey: 'why.seq', activeNodes: ['planner', 'table', 'result'], activeConnectors: ['planner-table', 'table-result'],
      nodeStates: { table: 'degraded' }, nodeNotes: { planner: 'note.seqPlan', table: 'note.readAll', result: 'note.rows20' },
      packets: [pk('s1', 'planner-table', 'packet.seq'), pk('s2', 'table-result', 'packet.rows', 'response')],
    },
    {
      id: 'create', descriptionKey: 'step.create', whyKey: 'why.create', activeNodes: ['index', 'table'], activeConnectors: ['index-table'],
      nodeVisibility: { index: true }, packets: [pk('c', 'index-table', 'packet.build', 'request', 'reverse')],
    },
    {
      id: 'lookup', descriptionKey: 'step.lookup', whyKey: 'why.lookup', activeNodes: ['planner', 'index'], activeConnectors: ['planner-index'],
      nodeVisibility: { index: true }, nodeNotes: { planner: 'note.idxPlan', index: 'note.found' },
      packets: [pk('l', 'planner-index', 'packet.lookup')],
    },
    {
      id: 'fetch', descriptionKey: 'step.fetch', whyKey: 'why.fetch', activeNodes: ['index', 'table', 'result'], activeConnectors: ['index-table', 'table-result'],
      nodeVisibility: { index: true }, nodeNotes: { planner: 'note.idxPlan', table: 'note.read20', result: 'note.rows20' },
      packets: [pk('f1', 'index-table', 'packet.rowIds'), pk('f2', 'table-result', 'packet.rows', 'response')],
    },
    {
      id: 'explain', descriptionKey: 'step.explain', whyKey: 'why.explain', activeNodes: ['query', 'planner'], activeConnectors: ['query-planner'],
      nodeVisibility: { index: true }, nodeNotes: { planner: 'note.explain' },
      packets: [pk('e', 'query-planner', 'packet.plan', 'response', 'reverse')],
    },
    {
      id: 'writes', descriptionKey: 'step.writes', whyKey: 'why.writes', activeNodes: ['table', 'index'], activeConnectors: ['index-table'],
      nodeVisibility: { index: true }, nodeNotes: { table: 'note.insert', index: 'note.indexUpdated' },
      packets: [pk('w', 'index-table', 'packet.update', 'request', 'reverse')],
    },
  ],
};
