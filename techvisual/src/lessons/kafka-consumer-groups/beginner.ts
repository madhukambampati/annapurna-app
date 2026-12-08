import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'belts', kind: 'box', x: 100, y: 190, labelKey: 'b.node.belts', noteKey: 'b.note.belts', quiet: true },
      { id: 'p1', kind: 'person', x: 400, y: 70, labelKey: 'b.node.p1', noteKey: 'b.note.p1', quiet: true },
      { id: 'p2', kind: 'person', x: 400, y: 310, labelKey: 'b.node.p2', noteKey: 'b.note.p2', quiet: true },
      { id: 'boss', kind: 'person', x: 700, y: 190, labelKey: 'b.node.boss', noteKey: 'b.note.boss', quiet: true },
    ],
    connectors: [
      { id: 'belts-p1', from: 'belts', to: 'p1' },
      { id: 'belts-p2', from: 'belts', to: 'p2' },
      { id: 'p1-boss', from: 'p1', to: 'boss' },
      { id: 'p2-boss', from: 'p2', to: 'boss' },
    ],
    compact: { width: 360, height: 540, positions: { belts: { x: 180, y: 60 }, p1: { x: 90, y: 260 }, p2: { x: 270, y: 260 }, boss: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["belts", "p1", "p2"], activeConnectors: ["belts-p1", "belts-p2"], nodeNotes: { p1: 'b.n.s0.p1', p2: 'b.n.s0.p2' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["p1", "boss"], activeConnectors: ["p1-boss"], nodeNotes: { boss: 'b.n.s1.boss' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["p2", "boss"], activeConnectors: ["p2-boss"], nodeNotes: { boss: 'b.n.s2.boss' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["p1", "boss"], activeConnectors: ["p1-boss"], nodeNotes: { p1: 'b.n.s3.p1' } },
  ],
};
