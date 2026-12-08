import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'person', x: 100, y: 190, labelKey: 'b.node.you', noteKey: 'b.note.you', quiet: true },
      { id: 'main', kind: 'book', x: 400, y: 70, labelKey: 'b.node.main', noteKey: 'b.note.main', quiet: true },
      { id: 'near', kind: 'book', x: 400, y: 310, labelKey: 'b.node.near', noteKey: 'b.note.near', quiet: true },
      { id: 'far', kind: 'book', x: 700, y: 190, labelKey: 'b.node.far', noteKey: 'b.note.far', quiet: true },
    ],
    connectors: [
      { id: 'you-main', from: 'you', to: 'main' },
      { id: 'you-near', from: 'you', to: 'near' },
      { id: 'main-far', from: 'main', to: 'far' },
      { id: 'near-far', from: 'near', to: 'far' },
    ],
    compact: { width: 360, height: 540, positions: { you: { x: 180, y: 60 }, main: { x: 90, y: 260 }, near: { x: 270, y: 260 }, far: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["you", "main"], activeConnectors: ["you-main"], nodeNotes: { main: 'b.n.s0.main' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["main", "far"], activeConnectors: ["main-far"], nodeNotes: { far: 'b.n.s1.far' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["you", "near", "far"], activeConnectors: ["you-near"], nodeNotes: { you: 'b.n.s2.you' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["near", "far"], activeConnectors: ["near-far"], nodeNotes: { far: 'b.n.s3.far' } },
  ],
};
