import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'trick', kind: 'person', x: 100, y: 190, labelKey: 'b.node.trick', noteKey: 'b.note.trick', quiet: true },
      { id: 'clerk', kind: 'person', x: 400, y: 70, labelKey: 'b.node.clerk', noteKey: 'b.note.clerk', quiet: true },
      { id: 'reader', kind: 'person', x: 400, y: 310, labelKey: 'b.node.reader', noteKey: 'b.note.reader', quiet: true },
      { id: 'files', kind: 'box', x: 700, y: 190, labelKey: 'b.node.files', noteKey: 'b.note.files', quiet: true },
    ],
    connectors: [
      { id: 'trick-clerk', from: 'trick', to: 'clerk' },
      { id: 'trick-reader', from: 'trick', to: 'reader' },
      { id: 'clerk-files', from: 'clerk', to: 'files' },
      { id: 'reader-files', from: 'reader', to: 'files' },
    ],
    compact: { width: 360, height: 540, positions: { trick: { x: 180, y: 60 }, clerk: { x: 90, y: 260 }, reader: { x: 270, y: 260 }, files: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["trick", "clerk"], activeConnectors: ["trick-clerk"], nodeNotes: { clerk: 'b.n.s0.clerk' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["clerk", "files"], activeConnectors: ["clerk-files"], nodeNotes: { files: 'b.n.s1.files' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["trick", "reader"], activeConnectors: ["trick-reader"], nodeNotes: { reader: 'b.n.s2.reader' } },
  ],
};
