import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'desk', kind: 'person', x: 100, y: 190, labelKey: 'b.node.desk', noteKey: 'b.note.desk', quiet: true },
      { id: 'floor', kind: 'box', x: 400, y: 70, labelKey: 'b.node.floor', noteKey: 'b.note.floor', quiet: true },
      { id: 'postroom', kind: 'box', x: 400, y: 310, labelKey: 'b.node.postroom', noteKey: 'b.note.postroom', quiet: true },
      { id: 'other', kind: 'box', x: 700, y: 190, labelKey: 'b.node.other', noteKey: 'b.note.other', quiet: true },
    ],
    connectors: [
      { id: 'desk-floor', from: 'desk', to: 'floor' },
      { id: 'desk-postroom', from: 'desk', to: 'postroom' },
      { id: 'floor-other', from: 'floor', to: 'other' },
      { id: 'postroom-other', from: 'postroom', to: 'other' },
    ],
    compact: { width: 360, height: 540, positions: { desk: { x: 180, y: 60 }, floor: { x: 90, y: 260 }, postroom: { x: 270, y: 260 }, other: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["desk", "floor"], activeConnectors: ["desk-floor"], nodeNotes: { floor: 'b.n.s0.floor' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["desk", "postroom"], activeConnectors: ["desk-postroom"], nodeNotes: { postroom: 'b.n.s1.postroom' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["floor", "other"], activeConnectors: ["floor-other"], nodeNotes: { other: 'b.n.s2.other' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["postroom", "other"], activeConnectors: ["postroom-other"], nodeNotes: { other: 'b.n.s3.other' } },
  ],
};
