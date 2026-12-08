import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 't1', kind: 'client', x: 110, y: 90, labelKey: 'node.t1', noteKey: 'note.t1', stateLabelKeys: { degraded: 'state.waiting' } },
      { id: 't2', kind: 'client', x: 110, y: 310, labelKey: 'node.t2', noteKey: 'note.t2', stateLabelKeys: { degraded: 'state.waiting', down: 'state.aborted' } },
      { id: 'rowA', kind: 'object', x: 420, y: 90, labelKey: 'node.rowA', noteKey: 'note.free' },
      { id: 'rowB', kind: 'object', x: 420, y: 310, labelKey: 'node.rowB', noteKey: 'note.free' },
      { id: 'detector', kind: 'server', x: 680, y: 200, labelKey: 'node.detector', noteKey: 'note.detector' },
    ],
    connectors: [
      { id: 't1-rowA', from: 't1', to: 'rowA' },
      { id: 't1-rowB', from: 't1', to: 'rowB' },
      { id: 't2-rowB', from: 't2', to: 'rowB' },
      { id: 't2-rowA', from: 't2', to: 'rowA' },
      { id: 'detector-rowA', from: 'detector', to: 'rowA' },
      { id: 'detector-rowB', from: 'detector', to: 'rowB' },
    ],
    compact: { width: 360, height: 580, positions: { t1: { x: 90, y: 70 }, t2: { x: 270, y: 70 }, rowA: { x: 90, y: 290 }, rowB: { x: 270, y: 290 }, detector: { x: 180, y: 500 } } },
  },
  steps: [
    {
      id: 'lockA', descriptionKey: 'step.lockA', whyKey: 'why.lockA', activeNodes: ['t1', 'rowA'], activeConnectors: ['t1-rowA'],
      nodeNotes: { rowA: 'note.byT1' }, packets: [pk('a', 't1-rowA', 'packet.update')],
    },
    {
      id: 'lockB', descriptionKey: 'step.lockB', whyKey: 'why.lockB', activeNodes: ['t2', 'rowB'], activeConnectors: ['t2-rowB'],
      nodeNotes: { rowA: 'note.byT1', rowB: 'note.byT2' }, packets: [pk('b', 't2-rowB', 'packet.update')],
    },
    {
      id: 't1waits', descriptionKey: 'step.t1waits', whyKey: 'why.t1waits', activeNodes: ['t1', 'rowB'], activeConnectors: ['t1-rowB'],
      nodeStates: { t1: 'degraded' }, nodeNotes: { rowA: 'note.byT1', rowB: 'note.byT2', t1: 'note.waitB' }, packets: [pk('w1', 't1-rowB', 'packet.wants')],
    },
    {
      id: 'cycle', descriptionKey: 'step.cycle', whyKey: 'why.cycle', activeNodes: ['t1', 't2', 'rowA', 'rowB'], activeConnectors: ['t2-rowA', 't1-rowB'],
      nodeStates: { t1: 'degraded', t2: 'degraded' }, nodeNotes: { rowA: 'note.byT1', rowB: 'note.byT2', t1: 'note.waitB', t2: 'note.waitA' }, packets: [pk('w2', 't2-rowA', 'packet.wants', 'error')],
    },
    {
      id: 'detect', descriptionKey: 'step.detect', whyKey: 'why.detect', activeNodes: ['detector', 'rowA', 'rowB', 't2'], activeConnectors: ['detector-rowA', 'detector-rowB'],
      nodeStates: { t1: 'degraded', t2: 'down' }, nodeNotes: { rowA: 'note.byT1', rowB: 'note.released', t1: 'note.waitB', t2: 'note.40P01', detector: 'note.found' },
      packets: [pk('d1', 'detector-rowA', 'packet.check'), pk('d2', 'detector-rowB', 'packet.abort', 'error')],
    },
    {
      id: 't1done', descriptionKey: 'step.t1done', whyKey: 'why.t1done', activeNodes: ['t1', 'rowB'], activeConnectors: ['t1-rowB'],
      nodeStates: { t2: 'down' }, nodeNotes: { rowA: 'note.free', rowB: 'note.free', t1: 'note.committed', t2: 'note.40P01' }, packets: [pk('c', 't1-rowB', 'packet.commit', 'response')],
    },
    {
      id: 'order', descriptionKey: 'step.order', whyKey: 'why.order', activeNodes: ['t1', 't2', 'rowA'], activeConnectors: ['t1-rowA', 't2-rowA'],
      nodeNotes: { rowA: 'note.byT1', t2: 'note.queued', t1: 'note.t1' }, packets: [pk('o1', 't1-rowA', 'packet.update'), pk('o2', 't2-rowA', 'packet.queue')],
    },
  ],
};
