import type { DiagramConfig } from '../../engine';

/** Simple view: two clerks keep one tally on a whiteboard, with one marker. Strings under b.* in content/concurrency-threads/en.json. */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 780,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'clerk1', kind: 'person', x: 100, y: 80, labelKey: 'b.node.clerk1', noteKey: 'b.n0', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'clerk2', kind: 'person', x: 100, y: 300, labelKey: 'b.node.clerk2', noteKey: 'b.n0', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'board', kind: 'box', x: 420, y: 190, labelKey: 'b.node.board', noteKey: 'b.n1', stateLabelKeys: { down: 'b.s2' }, quiet: true },
      { id: 'marker', kind: 'box', x: 680, y: 190, labelKey: 'b.node.marker', noteKey: 'b.n2', quiet: true },
    ],
    connectors: [
      { id: 'clerk1-board', from: 'clerk1', to: 'board' },
      { id: 'clerk2-board', from: 'clerk2', to: 'board' },
      { id: 'marker-board', from: 'marker', to: 'board' },
    ],
    compact: { width: 360, height: 540, positions: { clerk1: { x: 90, y: 60 }, clerk2: { x: 270, y: 60 }, board: { x: 180, y: 260 }, marker: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['clerk1', 'clerk2', 'board'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['clerk1', 'clerk2', 'board'], activeConnectors: ['clerk1-board', 'clerk2-board'], nodeNotes: { clerk1: 'b.n3', clerk2: 'b.n3' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['board'], activeConnectors: ['clerk1-board', 'clerk2-board'], nodeStates: { board: 'down' }, nodeNotes: { board: 'b.n4' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['clerk1', 'marker', 'board'], activeConnectors: ['clerk1-board', 'marker-board'], nodeStates: { clerk2: 'degraded' }, nodeNotes: { marker: 'b.n5', board: 'b.n6' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['clerk2', 'marker', 'board'], activeConnectors: ['clerk2-board', 'marker-board'], nodeNotes: { marker: 'b.n7', board: 'b.n8' } },
  ],
};
