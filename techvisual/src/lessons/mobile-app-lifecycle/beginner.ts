import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'person', x: 100, y: 190, labelKey: 'b.node.you', noteKey: 'b.note.you', quiet: true },
      { id: 'bag', kind: 'box', x: 400, y: 70, labelKey: 'b.node.bag', noteKey: 'b.note.bag', quiet: true },
      { id: 'list', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.list', noteKey: 'b.note.list', quiet: true },
      { id: 'post', kind: 'letter', x: 700, y: 190, labelKey: 'b.node.post', noteKey: 'b.note.post', quiet: true },
    ],
    connectors: [
      { id: 'you-bag', from: 'you', to: 'bag' },
      { id: 'you-list', from: 'you', to: 'list' },
      { id: 'bag-post', from: 'bag', to: 'post' },
      { id: 'list-post', from: 'list', to: 'post' },
    ],
    compact: { width: 360, height: 540, positions: { you: { x: 180, y: 60 }, bag: { x: 90, y: 260 }, list: { x: 270, y: 260 }, post: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["you", "bag"], activeConnectors: ["you-bag"], nodeNotes: { bag: 'b.n.s0.bag' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["you", "list"], activeConnectors: ["you-list"], nodeNotes: { list: 'b.n.s1.list' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["bag", "post"], activeConnectors: ["bag-post"], nodeNotes: { post: 'b.n.s2.post' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["list", "post"], activeConnectors: ["list-post"], nodeNotes: { list: 'b.n.s3.list' } },
  ],
};
