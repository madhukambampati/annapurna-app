import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'cust', kind: 'person', x: 100, y: 190, labelKey: 'b.node.cust', noteKey: 'b.note.cust', quiet: true },
      { id: 'counter', kind: 'box', x: 400, y: 70, labelKey: 'b.node.counter', noteKey: 'b.note.counter', quiet: true },
      { id: 'book', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.book', noteKey: 'b.note.book', quiet: true },
      { id: 'kitchen', kind: 'box', x: 700, y: 190, labelKey: 'b.node.kitchen', noteKey: 'b.note.kitchen', quiet: true },
    ],
    connectors: [
      { id: 'cust-counter', from: 'cust', to: 'counter' },
      { id: 'cust-book', from: 'cust', to: 'book' },
      { id: 'counter-kitchen', from: 'counter', to: 'kitchen' },
      { id: 'book-kitchen', from: 'book', to: 'kitchen' },
    ],
    compact: { width: 360, height: 540, positions: { cust: { x: 180, y: 60 }, counter: { x: 90, y: 260 }, book: { x: 270, y: 260 }, kitchen: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["cust", "counter"], activeConnectors: ["cust-counter"], nodeNotes: { counter: 'b.n.s0.counter' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["cust", "book"], activeConnectors: ["cust-book"], nodeNotes: { book: 'b.n.s1.book' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["counter", "kitchen"], activeConnectors: ["counter-kitchen"], nodeNotes: { kitchen: 'b.n.s2.kitchen' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["book", "kitchen"], activeConnectors: ["book-kitchen"], nodeNotes: { kitchen: 'b.n.s3.kitchen' } },
  ],
};
