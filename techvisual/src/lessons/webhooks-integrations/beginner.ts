import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'shop', kind: 'box', x: 100, y: 190, labelKey: 'b.node.shop', noteKey: 'b.note.shop', quiet: true },
      { id: 'bell', kind: 'box', x: 400, y: 70, labelKey: 'b.node.bell', noteKey: 'b.note.bell', quiet: true },
      { id: 'book', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.book', noteKey: 'b.note.book', quiet: true },
      { id: 'home', kind: 'person', x: 700, y: 190, labelKey: 'b.node.home', noteKey: 'b.note.home', quiet: true },
    ],
    connectors: [
      { id: 'shop-bell', from: 'shop', to: 'bell' },
      { id: 'shop-book', from: 'shop', to: 'book' },
      { id: 'bell-home', from: 'bell', to: 'home' },
      { id: 'book-home', from: 'book', to: 'home' },
    ],
    compact: { width: 360, height: 540, positions: { shop: { x: 180, y: 60 }, bell: { x: 90, y: 260 }, book: { x: 270, y: 260 }, home: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["shop", "bell"], activeConnectors: ["shop-bell"], nodeNotes: { bell: 'b.n.s0.bell' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["shop", "book"], activeConnectors: ["shop-book"], nodeNotes: { book: 'b.n.s1.book' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["bell", "home"], activeConnectors: ["bell-home"], nodeNotes: { home: 'b.n.s2.home' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["book", "home"], activeConnectors: ["book-home"], nodeNotes: { book: 'b.n.s3.book' } },
  ],
};
