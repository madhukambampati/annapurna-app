import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'person', x: 100, y: 190, labelKey: 'b.node.you', noteKey: 'b.note.you', quiet: true },
      { id: 'workshop', kind: 'box', x: 400, y: 70, labelKey: 'b.node.workshop', noteKey: 'b.note.workshop', quiet: true },
      { id: 'items', kind: 'box', x: 400, y: 310, labelKey: 'b.node.items', noteKey: 'b.note.items', quiet: true },
      { id: 'van', kind: 'box', x: 700, y: 190, labelKey: 'b.node.van', noteKey: 'b.note.van', quiet: true },
    ],
    connectors: [
      { id: 'you-workshop', from: 'you', to: 'workshop' },
      { id: 'you-items', from: 'you', to: 'items' },
      { id: 'workshop-van', from: 'workshop', to: 'van' },
      { id: 'items-van', from: 'items', to: 'van' },
    ],
    compact: { width: 360, height: 540, positions: { you: { x: 180, y: 60 }, workshop: { x: 90, y: 260 }, items: { x: 270, y: 260 }, van: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["you", "workshop"], activeConnectors: ["you-workshop"], nodeNotes: { workshop: 'b.n.s0.workshop' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["workshop", "van"], activeConnectors: ["workshop-van"], nodeNotes: { van: 'b.n.s1.van' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["items", "van"], activeConnectors: ["items-van"], nodeNotes: { van: 'b.n.s2.van' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["you", "items"], activeConnectors: ["you-items"], nodeNotes: { you: 'b.n.s3.you' } },
  ],
};
