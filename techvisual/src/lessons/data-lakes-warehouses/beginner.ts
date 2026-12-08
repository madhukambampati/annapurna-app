import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'stuff', kind: 'box', x: 100, y: 190, labelKey: 'b.node.stuff', noteKey: 'b.note.stuff', quiet: true },
      { id: 'unit', kind: 'box', x: 400, y: 70, labelKey: 'b.node.unit', noteKey: 'b.note.unit', quiet: true },
      { id: 'library', kind: 'book', x: 400, y: 310, labelKey: 'b.node.library', noteKey: 'b.note.library', quiet: true },
      { id: 'reader', kind: 'person', x: 700, y: 190, labelKey: 'b.node.reader', noteKey: 'b.note.reader', quiet: true },
    ],
    connectors: [
      { id: 'stuff-unit', from: 'stuff', to: 'unit' },
      { id: 'stuff-library', from: 'stuff', to: 'library' },
      { id: 'unit-reader', from: 'unit', to: 'reader' },
      { id: 'library-reader', from: 'library', to: 'reader' },
    ],
    compact: { width: 360, height: 540, positions: { stuff: { x: 180, y: 60 }, unit: { x: 90, y: 260 }, library: { x: 270, y: 260 }, reader: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["stuff", "unit"], activeConnectors: ["stuff-unit"], nodeNotes: { unit: 'b.n.s0.unit' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["stuff", "library"], activeConnectors: ["stuff-library"], nodeNotes: { library: 'b.n.s1.library' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["unit", "reader"], activeConnectors: ["unit-reader"], nodeNotes: { unit: 'b.n.s2.unit' } },
  ],
};
