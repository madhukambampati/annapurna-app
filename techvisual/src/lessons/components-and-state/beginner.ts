import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'ref', kind: 'person', x: 100, y: 190, labelKey: 'b.node.ref', noteKey: 'b.note.ref', quiet: true },
      { id: 'book', kind: 'book', x: 400, y: 70, labelKey: 'b.node.book', noteKey: 'b.note.book', quiet: true },
      { id: 'plan', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.plan', noteKey: 'b.note.plan', quiet: true },
      { id: 'board', kind: 'image', x: 700, y: 190, labelKey: 'b.node.board', noteKey: 'b.note.board', quiet: true },
    ],
    connectors: [
      { id: 'ref-book', from: 'ref', to: 'book' },
      { id: 'ref-plan', from: 'ref', to: 'plan' },
      { id: 'book-board', from: 'book', to: 'board' },
      { id: 'plan-board', from: 'plan', to: 'board' },
    ],
    compact: { width: 360, height: 540, positions: { ref: { x: 180, y: 60 }, book: { x: 90, y: 260 }, plan: { x: 270, y: 260 }, board: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["ref", "book"], activeConnectors: ["ref-book"], nodeNotes: { book: 'b.n.s0.book' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["ref", "plan"], activeConnectors: ["ref-plan"], nodeNotes: { plan: 'b.n.s1.plan' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["book", "board"], activeConnectors: ["book-board"], nodeNotes: { board: 'b.n.s2.board' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["plan", "board"], activeConnectors: ["plan-board"], nodeNotes: { board: 'b.n.s3.board' } },
  ],
};
