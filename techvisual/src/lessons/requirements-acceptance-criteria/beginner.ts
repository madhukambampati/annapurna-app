import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'cust', kind: 'person', x: 100, y: 190, labelKey: 'b.node.cust', noteKey: 'b.note.cust', quiet: true },
      { id: 'order', kind: 'letter', x: 400, y: 70, labelKey: 'b.node.order', noteKey: 'b.note.order', quiet: true },
      { id: 'check', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.check', noteKey: 'b.note.check', quiet: true },
      { id: 'baker', kind: 'person', x: 700, y: 190, labelKey: 'b.node.baker', noteKey: 'b.note.baker', quiet: true },
    ],
    connectors: [
      { id: 'cust-order', from: 'cust', to: 'order' },
      { id: 'cust-check', from: 'cust', to: 'check' },
      { id: 'order-baker', from: 'order', to: 'baker' },
      { id: 'check-baker', from: 'check', to: 'baker' },
    ],
    compact: { width: 360, height: 540, positions: { cust: { x: 180, y: 60 }, order: { x: 90, y: 260 }, check: { x: 270, y: 260 }, baker: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["cust", "order"], activeConnectors: ["cust-order"], nodeNotes: { order: 'b.n.s0.order' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["cust", "check"], activeConnectors: ["cust-check"], nodeNotes: { check: 'b.n.s1.check' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["order", "baker"], activeConnectors: ["order-baker"], nodeNotes: { baker: 'b.n.s2.baker' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["check", "baker"], activeConnectors: ["check-baker"], nodeNotes: { baker: 'b.n.s3.baker' } },
  ],
};
