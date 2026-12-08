import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'person', x: 100, y: 190, labelKey: 'b.node.you', noteKey: 'b.note.you', quiet: true },
      { id: 'desk', kind: 'box', x: 400, y: 70, labelKey: 'b.node.desk', noteKey: 'b.note.desk', quiet: true },
      { id: 'shelf', kind: 'box', x: 400, y: 310, labelKey: 'b.node.shelf', noteKey: 'b.note.shelf', quiet: true },
      { id: 'store', kind: 'box', x: 700, y: 190, labelKey: 'b.node.store', noteKey: 'b.note.store', quiet: true },
    ],
    connectors: [
      { id: 'you-desk', from: 'you', to: 'desk' },
      { id: 'you-shelf', from: 'you', to: 'shelf' },
      { id: 'desk-store', from: 'desk', to: 'store' },
      { id: 'shelf-store', from: 'shelf', to: 'store' },
    ],
    compact: { width: 360, height: 540, positions: { you: { x: 180, y: 60 }, desk: { x: 90, y: 260 }, shelf: { x: 270, y: 260 }, store: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["you", "desk"], activeConnectors: ["you-desk"], nodeNotes: { desk: 'b.n.s0.desk' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["you", "desk", "store"], activeConnectors: ["you-desk", "desk-store"], nodeNotes: { store: 'b.n.s1.store' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["you", "shelf"], activeConnectors: ["you-shelf"], nodeNotes: { shelf: 'b.n.s2.shelf' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["shelf", "store"], activeConnectors: ["shelf-store"], nodeNotes: { shelf: 'b.n.s3.shelf' } },
  ],
};
