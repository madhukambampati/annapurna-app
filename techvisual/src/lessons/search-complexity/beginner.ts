import type { DiagramConfig } from '../../engine';

export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 820, height: 327, tallNodes: true,
    nodes: [
      { id: 'A', kind: 'file', x: 103, y: 66, quiet: true, labelKey: 'b.node.A', noteKey: 'b.start.A' },
      { id: 'B', kind: 'file', x: 307, y: 66, quiet: true, labelKey: 'b.node.B', noteKey: 'b.start.B' },
      { id: 'C', kind: 'file', x: 511, y: 66, quiet: true, labelKey: 'b.node.C', noteKey: 'b.start.C' },
      { id: 'D', kind: 'file', x: 715, y: 66, quiet: true, labelKey: 'b.node.D', noteKey: 'b.start.D' },
      { id: 'E', kind: 'file', x: 715, y: 256, quiet: true, labelKey: 'b.node.E', noteKey: 'b.start.E' },
      { id: 'F', kind: 'file', x: 511, y: 256, quiet: true, labelKey: 'b.node.F', noteKey: 'b.start.F' },
      { id: 'G', kind: 'file', x: 307, y: 256, quiet: true, labelKey: 'b.node.G', noteKey: 'b.start.G' },
      { id: 'H', kind: 'checklist', x: 103, y: 256, quiet: true, labelKey: 'b.node.H', noteKey: 'b.start.H' },
    ],
    connectors: [
      { id: 'AB', from: 'A', to: 'B' },
      { id: 'BC', from: 'B', to: 'C' },
      { id: 'CD', from: 'C', to: 'D' },
      { id: 'DE', from: 'D', to: 'E' },
      { id: 'EF', from: 'E', to: 'F' },
      { id: 'FG', from: 'F', to: 'G' },
    ],
    compact: {
      width: 360, height: 498,
      positions: {
        A: { x: 88, y: 58 },
        B: { x: 272, y: 58 },
        C: { x: 272, y: 185 },
        D: { x: 88, y: 185 },
        E: { x: 88, y: 312 },
        F: { x: 272, y: 312 },
        G: { x: 272, y: 439 },
        H: { x: 88, y: 439 },
      },
    },
  },
  steps: [
    {
      id: 'first', descriptionKey: 'b.step.first', whyKey: 'b.why.first',
      activeNodes: ['A', 'H'],
      nodeNotes: { A: 'b.note.firstA', H: 'b.note.firstH' },
    },
    {
      id: 'second', descriptionKey: 'b.step.second', whyKey: 'b.why.second',
      activeNodes: ['B', 'H'],
      nodeNotes: { B: 'b.note.secondB', H: 'b.note.secondH' },
      activeConnectors: ['AB'],
      packets: [{ id: 'second0', connectorId: 'AB', direction: 'forward', tone: 'request', labelKey: 'b.move.second0' }],
    },
    {
      id: 'third', descriptionKey: 'b.step.third', whyKey: 'b.why.third',
      activeNodes: ['C', 'H'],
      nodeNotes: { C: 'b.note.thirdC', H: 'b.note.thirdH' },
      activeConnectors: ['BC'],
      packets: [{ id: 'third0', connectorId: 'BC', direction: 'forward', tone: 'request', labelKey: 'b.move.third0' }],
    },
    {
      id: 'fourth', descriptionKey: 'b.step.fourth', whyKey: 'b.why.fourth',
      activeNodes: ['D', 'H'],
      nodeNotes: { D: 'b.note.fourthD', H: 'b.note.fourthH' },
      activeConnectors: ['CD'],
      packets: [{ id: 'fourth0', connectorId: 'CD', direction: 'forward', tone: 'request', labelKey: 'b.move.fourth0' }],
    },
    {
      id: 'fifth', descriptionKey: 'b.step.fifth', whyKey: 'b.why.fifth',
      activeNodes: ['E', 'H'],
      nodeNotes: { E: 'b.note.fifthE', H: 'b.note.fifthH' },
      activeConnectors: ['DE'],
      packets: [{ id: 'fifth0', connectorId: 'DE', direction: 'forward', tone: 'request', labelKey: 'b.move.fifth0' }],
    },
    {
      id: 'match', descriptionKey: 'b.step.match', whyKey: 'b.why.match',
      activeNodes: ['F', 'H'],
      nodeNotes: { F: 'b.note.matchF', H: 'b.note.matchH', G: 'b.note.matchG' },
      activeConnectors: ['EF'],
      packets: [{ id: 'match0', connectorId: 'EF', direction: 'forward', tone: 'response', labelKey: 'b.move.match0' }],
    },
  ],
};
