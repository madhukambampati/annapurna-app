import type { DiagramConfig } from '../../engine';

export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 820, height: 330, tallNodes: true,
    nodes: [
      { id: 'A', kind: 'person', x: 105, y: 257, quiet: true, labelKey: 'b.node.A', noteKey: 'b.start.A' },
      { id: 'B', kind: 'person', x: 307, y: 257, quiet: true, labelKey: 'b.node.B', noteKey: 'b.start.B' },
      { id: 'C', kind: 'person', x: 512, y: 257, quiet: true, labelKey: 'b.node.C', noteKey: 'b.start.C' },
      { id: 'D', kind: 'person', x: 714, y: 257, quiet: true, labelKey: 'b.node.D', noteKey: 'b.start.D' },
      { id: 'H', kind: 'letter', x: 310, y: 69, quiet: true, labelKey: 'b.node.H', noteKey: 'b.start.H' },
    ],
    connectors: [
      { id: 'AB', from: 'A', to: 'B' },
      { id: 'BC', from: 'B', to: 'C' },
      { id: 'CD', from: 'C', to: 'D' },
      { id: 'CH', from: 'C', to: 'H' },
      { id: 'HA', from: 'H', to: 'A' },
    ],
    compact: {
      width: 360, height: 550,
      positions: {
        A: { x: 88, y: 205 },
        B: { x: 88, y: 344 },
        C: { x: 272, y: 344 },
        D: { x: 272, y: 483 },
        H: { x: 272, y: 65 },
      },
    },
  },
  steps: [
    {
      id: 'tie', descriptionKey: 'b.step.tie', whyKey: 'b.why.tie',
      activeNodes: ['A', 'B'],
      nodeNotes: { A: 'b.note.tieA', B: 'b.note.tieB' },
      activeConnectors: ['AB'],
      packets: [{ id: 'tie0', connectorId: 'AB', direction: 'forward', tone: 'response', labelKey: 'b.move.tie0' }],
    },
    {
      id: 'pick', descriptionKey: 'b.step.pick', whyKey: 'b.why.pick',
      activeNodes: ['C', 'H'],
      nodeNotes: { C: 'b.note.pickC', H: 'b.note.pickH' },
      activeConnectors: ['CH'],
      packets: [{ id: 'pick0', connectorId: 'CH', direction: 'forward', tone: 'request', labelKey: 'b.move.pick0' }],
    },
    {
      id: 'shiftB', descriptionKey: 'b.step.shiftB', whyKey: 'b.why.shiftB',
      activeNodes: ['B', 'C'],
      nodeNotes: { B: 'b.note.shiftBB', C: 'b.note.shiftBC' },
      activeConnectors: ['BC'],
      packets: [{ id: 'shiftB0', connectorId: 'BC', direction: 'forward', tone: 'request', labelKey: 'b.move.shiftB0' }],
    },
    {
      id: 'shiftA', descriptionKey: 'b.step.shiftA', whyKey: 'b.why.shiftA',
      activeNodes: ['A', 'B'],
      nodeNotes: { A: 'b.note.shiftAA', B: 'b.note.shiftAB' },
      activeConnectors: ['AB'],
      packets: [{ id: 'shiftA0', connectorId: 'AB', direction: 'forward', tone: 'request', labelKey: 'b.move.shiftA0' }],
    },
    {
      id: 'put', descriptionKey: 'b.step.put', whyKey: 'b.why.put',
      activeNodes: ['A', 'H'],
      nodeNotes: { A: 'b.note.putA', H: 'b.note.putH' },
      activeConnectors: ['HA'],
      packets: [{ id: 'put0', connectorId: 'HA', direction: 'forward', tone: 'response', labelKey: 'b.move.put0' }],
    },
    {
      id: 'end', descriptionKey: 'b.step.end', whyKey: 'b.why.end',
      activeNodes: ['A', 'B', 'C', 'D'],
      nodeNotes: { D: 'b.note.endD' },
      activeConnectors: ['CD'],
      packets: [{ id: 'end0', connectorId: 'CD', direction: 'forward', tone: 'response', labelKey: 'b.move.end0' }],
    },
  ],
};
