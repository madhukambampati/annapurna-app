import type { DiagramConfig } from '../../engine';

export const diagram: DiagramConfig = {
  introKey: 'tech.intro',
  scene: {
    width: 820, height: 330, tallNodes: true,
    nodes: [
      { id: 'A', kind: 'slot', x: 130, y: 70, quiet: true, labelKey: 'tech.node.A', noteKey: 'tech.start.A' },
      { id: 'B', kind: 'slot', x: 410, y: 70, quiet: true, labelKey: 'tech.node.B', noteKey: 'tech.start.B' },
      { id: 'C', kind: 'slot', x: 690, y: 70, quiet: true, labelKey: 'tech.node.C', noteKey: 'tech.start.C' },
      { id: 'D', kind: 'slot', x: 690, y: 257, quiet: true, labelKey: 'tech.node.D', noteKey: 'tech.start.D' },
      { id: 'E', kind: 'slot', x: 410, y: 257, quiet: true, labelKey: 'tech.node.E', noteKey: 'tech.start.E' },
      { id: 'H', kind: 'test', x: 130, y: 257, quiet: true, labelKey: 'tech.node.H', noteKey: 'tech.start.H' },
    ],
    connectors: [
      { id: 'AB', from: 'A', to: 'B' },
      { id: 'BC', from: 'B', to: 'C' },
      { id: 'CD', from: 'C', to: 'D' },
      { id: 'DE', from: 'D', to: 'E' },
    ],
    compact: {
      width: 360, height: 380,
      positions: {
        A: { x: 88, y: 60 },
        B: { x: 272, y: 60 },
        C: { x: 272, y: 188 },
        D: { x: 88, y: 188 },
        E: { x: 88, y: 316 },
        H: { x: 272, y: 316 },
      },
    },
  },
  steps: [
    {
      id: 'ends', descriptionKey: 'tech.step.ends', whyKey: 'tech.why.ends',
      activeNodes: ['A', 'E', 'H'],
      nodeNotes: { H: 'tech.note.endsH' },
    },
    {
      id: 'move', descriptionKey: 'tech.step.move', whyKey: 'tech.why.move',
      activeNodes: ['B', 'E'],
      nodeNotes: { A: 'tech.note.moveA', B: 'tech.note.moveB', H: 'tech.note.moveH' },
      activeConnectors: ['AB'],
      packets: [{ id: 'move0', connectorId: 'AB', direction: 'forward', tone: 'request', labelKey: 'tech.move.move0' }],
    },
    {
      id: 'check', descriptionKey: 'tech.step.check', whyKey: 'tech.why.check',
      activeNodes: ['B', 'E', 'H'],
      nodeNotes: { H: 'tech.note.checkH' },
    },
    {
      id: 'match', descriptionKey: 'tech.step.match', whyKey: 'tech.why.match',
      activeNodes: ['C', 'E', 'H'],
      nodeNotes: { B: 'tech.note.matchB', C: 'tech.note.matchC', H: 'tech.note.matchH' },
      activeConnectors: ['BC'],
      packets: [{ id: 'match0', connectorId: 'BC', direction: 'forward', tone: 'response', labelKey: 'tech.move.match0' }],
    },
    {
      id: 'checkRule', descriptionKey: 'tech.step.checkRule', whyKey: 'tech.why.checkRule',
      activeNodes: ['C', 'E', 'H'],
      nodeNotes: { H: 'tech.note.checkRuleH' },
    },
  ],
};
