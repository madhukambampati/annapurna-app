import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'sender', kind: 'person', x: 100, y: 190, labelKey: 'b.node.sender', noteKey: 'b.note.sender', quiet: true },
      { id: 'post', kind: 'letter', x: 400, y: 70, labelKey: 'b.node.post', noteKey: 'b.note.post', quiet: true },
      { id: 'ledger', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.ledger', noteKey: 'b.note.ledger', quiet: true },
      { id: 'reader', kind: 'person', x: 700, y: 190, labelKey: 'b.node.reader', noteKey: 'b.note.reader', quiet: true },
    ],
    connectors: [
      { id: 'sender-post', from: 'sender', to: 'post' },
      { id: 'sender-ledger', from: 'sender', to: 'ledger' },
      { id: 'post-reader', from: 'post', to: 'reader' },
      { id: 'ledger-reader', from: 'ledger', to: 'reader' },
    ],
    compact: { width: 360, height: 540, positions: { sender: { x: 180, y: 60 }, post: { x: 90, y: 260 }, ledger: { x: 270, y: 260 }, reader: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["sender", "post"], activeConnectors: ["sender-post"], nodeNotes: { post: 'b.n.s0.post' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["sender", "post"], activeConnectors: ["sender-post"], nodeNotes: { post: 'b.n.s1.post' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["post", "reader"], activeConnectors: ["post-reader"], nodeNotes: { reader: 'b.n.s2.reader' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["reader", "ledger"], activeConnectors: ["ledger-reader"], nodeNotes: { ledger: 'b.n.s3.ledger' } },
  ],
};
