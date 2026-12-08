import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'waiter', kind: 'person', x: 100, y: 190, labelKey: 'b.node.waiter', noteKey: 'b.note.waiter', quiet: true },
      { id: 'rail', kind: 'letter', x: 400, y: 70, labelKey: 'b.node.rail', noteKey: 'b.note.rail', quiet: true },
      { id: 'problem', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.problem', noteKey: 'b.note.problem', quiet: true },
      { id: 'cook', kind: 'person', x: 700, y: 190, labelKey: 'b.node.cook', noteKey: 'b.note.cook', quiet: true },
    ],
    connectors: [
      { id: 'waiter-rail', from: 'waiter', to: 'rail' },
      { id: 'waiter-problem', from: 'waiter', to: 'problem' },
      { id: 'rail-cook', from: 'rail', to: 'cook' },
      { id: 'problem-cook', from: 'problem', to: 'cook' },
    ],
    compact: { width: 360, height: 540, positions: { waiter: { x: 180, y: 60 }, rail: { x: 90, y: 260 }, problem: { x: 270, y: 260 }, cook: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["waiter", "rail"], activeConnectors: ["waiter-rail"], nodeNotes: { rail: 'b.n.s0.rail' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["rail", "cook"], activeConnectors: ["rail-cook"], nodeNotes: { cook: 'b.n.s1.cook' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["waiter", "rail", "cook"], activeConnectors: ["waiter-rail", "rail-cook"], nodeNotes: { rail: 'b.n.s2.rail' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["problem", "cook"], activeConnectors: ["problem-cook"], nodeNotes: { problem: 'b.n.s3.problem' } },
  ],
};
