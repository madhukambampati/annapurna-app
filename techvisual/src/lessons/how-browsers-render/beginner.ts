import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'box', kind: 'box', x: 100, y: 190, labelKey: 'b.node.box', noteKey: 'b.note.box', quiet: true },
      { id: 'list', kind: 'checklist', x: 400, y: 70, labelKey: 'b.node.list', noteKey: 'b.note.list', quiet: true },
      { id: 'style', kind: 'book', x: 400, y: 310, labelKey: 'b.node.style', noteKey: 'b.note.style', quiet: true },
      { id: 'room', kind: 'box', x: 700, y: 190, labelKey: 'b.node.room', noteKey: 'b.note.room', quiet: true },
    ],
    connectors: [
      { id: 'box-list', from: 'box', to: 'list' },
      { id: 'box-style', from: 'box', to: 'style' },
      { id: 'list-room', from: 'list', to: 'room' },
      { id: 'style-room', from: 'style', to: 'room' },
    ],
    compact: { width: 360, height: 540, positions: { box: { x: 180, y: 60 }, list: { x: 90, y: 260 }, style: { x: 270, y: 260 }, room: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["box", "list"], activeConnectors: ["box-list"], nodeNotes: { list: 'b.n.s0.list' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["box", "style"], activeConnectors: ["box-style"], nodeNotes: { style: 'b.n.s1.style' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["list", "room"], activeConnectors: ["list-room"], nodeNotes: { room: 'b.n.s2.room' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["style", "room"], activeConnectors: ["style-room"], nodeNotes: { room: 'b.n.s3.room' } },
  ],
};
