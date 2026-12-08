import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'arrive', kind: 'person', x: 100, y: 190, labelKey: 'b.node.arrive', noteKey: 'b.note.arrive', quiet: true },
      { id: 'queue', kind: 'checklist', x: 400, y: 70, labelKey: 'b.node.queue', noteKey: 'b.note.queue', quiet: true },
      { id: 'manager', kind: 'person', x: 400, y: 310, labelKey: 'b.node.manager', noteKey: 'b.note.manager', quiet: true },
      { id: 'till', kind: 'box', x: 700, y: 190, labelKey: 'b.node.till', noteKey: 'b.note.till', quiet: true },
    ],
    connectors: [
      { id: 'arrive-queue', from: 'arrive', to: 'queue' },
      { id: 'arrive-manager', from: 'arrive', to: 'manager' },
      { id: 'queue-till', from: 'queue', to: 'till' },
      { id: 'manager-till', from: 'manager', to: 'till' },
    ],
    compact: { width: 360, height: 540, positions: { arrive: { x: 180, y: 60 }, queue: { x: 90, y: 260 }, manager: { x: 270, y: 260 }, till: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["arrive", "queue"], activeConnectors: ["arrive-queue"], nodeNotes: { queue: 'b.n.s0.queue' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["queue", "till"], activeConnectors: ["queue-till"], nodeNotes: { till: 'b.n.s1.till' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["manager", "till"], activeConnectors: ["manager-till"], nodeNotes: { manager: 'b.n.s2.manager' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["arrive", "manager"], activeConnectors: ["arrive-manager"], nodeNotes: { manager: 'b.n.s3.manager' } },
  ],
};
