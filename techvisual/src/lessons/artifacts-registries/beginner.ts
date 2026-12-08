import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'bakery', kind: 'person', x: 100, y: 190, labelKey: 'b.node.bakery', noteKey: 'b.note.bakery', quiet: true },
      { id: 'store', kind: 'box', x: 400, y: 70, labelKey: 'b.node.store', noteKey: 'b.note.store', quiet: true },
      { id: 'taster', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.taster', noteKey: 'b.note.taster', quiet: true },
      { id: 'shops', kind: 'box', x: 700, y: 190, labelKey: 'b.node.shops', noteKey: 'b.note.shops', quiet: true },
    ],
    connectors: [
      { id: 'bakery-store', from: 'bakery', to: 'store' },
      { id: 'bakery-taster', from: 'bakery', to: 'taster' },
      { id: 'store-shops', from: 'store', to: 'shops' },
      { id: 'taster-shops', from: 'taster', to: 'shops' },
    ],
    compact: { width: 360, height: 540, positions: { bakery: { x: 180, y: 60 }, store: { x: 90, y: 260 }, taster: { x: 270, y: 260 }, shops: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["bakery", "store"], activeConnectors: ["bakery-store"], nodeNotes: { store: 'b.n.s0.store' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["bakery", "taster"], activeConnectors: ["bakery-taster"], nodeNotes: { taster: 'b.n.s1.taster' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["store", "shops"], activeConnectors: ["store-shops"], nodeNotes: { shops: 'b.n.s2.shops' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["taster", "shops"], activeConnectors: ["taster-shops"], nodeNotes: { shops: 'b.n.s3.shops' } },
  ],
};
