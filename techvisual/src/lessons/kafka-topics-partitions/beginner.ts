import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'sender', kind: 'person', x: 100, y: 190, labelKey: 'b.node.sender', noteKey: 'b.note.sender', quiet: true },
      { id: 'lane0', kind: 'letter', x: 400, y: 70, labelKey: 'b.node.lane0', noteKey: 'b.note.lane0', quiet: true },
      { id: 'lane1', kind: 'letter', x: 400, y: 310, labelKey: 'b.node.lane1', noteKey: 'b.note.lane1', quiet: true },
      { id: 'reader', kind: 'person', x: 700, y: 190, labelKey: 'b.node.reader', noteKey: 'b.note.reader', quiet: true },
    ],
    connectors: [
      { id: 'sender-lane0', from: 'sender', to: 'lane0' },
      { id: 'sender-lane1', from: 'sender', to: 'lane1' },
      { id: 'lane0-reader', from: 'lane0', to: 'reader' },
      { id: 'lane1-reader', from: 'lane1', to: 'reader' },
    ],
    compact: { width: 360, height: 540, positions: { sender: { x: 180, y: 60 }, lane0: { x: 90, y: 260 }, lane1: { x: 270, y: 260 }, reader: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["sender", "lane1"], activeConnectors: ["sender-lane1"], nodeNotes: { lane1: 'b.n.s0.lane1' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["lane1"], activeConnectors: [], nodeNotes: { lane1: 'b.n.s1.lane1' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["sender", "lane0"], activeConnectors: ["sender-lane0"], nodeNotes: { lane0: 'b.n.s2.lane0' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["lane1", "reader"], activeConnectors: ["lane1-reader"], nodeNotes: { reader: 'b.n.s3.reader' } },
  ],
};
