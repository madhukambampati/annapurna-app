import type { DiagramConfig } from '../../engine';

export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 820, height: 330, tallNodes: true,
    nodes: [
      { id: 'A', kind: 'book', x: 130, y: 70, quiet: true, labelKey: 'b.node.A', noteKey: 'b.start.A' },
      { id: 'B', kind: 'book', x: 410, y: 70, quiet: true, labelKey: 'b.node.B', noteKey: 'b.start.B' },
      { id: 'C', kind: 'book', x: 690, y: 70, quiet: true, labelKey: 'b.node.C', noteKey: 'b.start.C' },
      { id: 'D', kind: 'book', x: 690, y: 257, quiet: true, labelKey: 'b.node.D', noteKey: 'b.start.D' },
      { id: 'E', kind: 'book', x: 410, y: 257, quiet: true, labelKey: 'b.node.E', noteKey: 'b.start.E' },
      { id: 'H', kind: 'checklist', x: 130, y: 257, quiet: true, labelKey: 'b.node.H', noteKey: 'b.start.H' },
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
      id: 'first', descriptionKey: 'b.step.first', whyKey: 'b.why.first',
      activeNodes: ['A', 'B', 'C', 'H'],
      nodeNotes: { H: 'b.note.firstH' },
    },
    {
      id: 'replace', descriptionKey: 'b.step.replace', whyKey: 'b.why.replace',
      activeNodes: ['B', 'C', 'D'],
      nodeNotes: { A: 'b.note.replaceA', D: 'b.note.replaceD', H: 'b.note.replaceH' },
      activeConnectors: ['CD'],
      packets: [{ id: 'replace0', connectorId: 'CD', direction: 'forward', tone: 'request', labelKey: 'b.move.replace0' }],
    },
    {
      id: 'compare', descriptionKey: 'b.step.compare', whyKey: 'b.why.compare',
      activeNodes: ['B', 'C', 'D', 'H'],
      nodeNotes: { H: 'b.note.compareH', D: 'b.note.compareD' },
    },
    {
      id: 'last', descriptionKey: 'b.step.last', whyKey: 'b.why.last',
      activeNodes: ['C', 'D', 'E'],
      nodeNotes: { A: 'b.note.lastA', B: 'b.note.lastB', E: 'b.note.lastE', H: 'b.note.lastH' },
      activeConnectors: ['DE'],
      packets: [{ id: 'last0', connectorId: 'DE', direction: 'forward', tone: 'request', labelKey: 'b.move.last0' }],
    },
    {
      id: 'finish', descriptionKey: 'b.step.finish', whyKey: 'b.why.finish',
      activeNodes: ['C', 'D', 'E', 'H'],
      nodeNotes: { B: 'b.note.finishB', E: 'b.note.finishE', H: 'b.note.finishH' },
    },
  ],
};
