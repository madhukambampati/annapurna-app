import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'visitor', kind: 'person', x: 100, y: 190, labelKey: 'b.node.visitor', noteKey: 'b.note.visitor', quiet: true },
      { id: 'gate', kind: 'box', x: 400, y: 70, labelKey: 'b.node.gate', noteKey: 'b.note.gate', quiet: true },
      { id: 'exit', kind: 'box', x: 400, y: 310, labelKey: 'b.node.exit', noteKey: 'b.note.exit', quiet: true },
      { id: 'houses', kind: 'box', x: 700, y: 190, labelKey: 'b.node.houses', noteKey: 'b.note.houses', quiet: true },
    ],
    connectors: [
      { id: 'visitor-gate', from: 'visitor', to: 'gate' },
      { id: 'visitor-exit', from: 'visitor', to: 'exit' },
      { id: 'gate-houses', from: 'gate', to: 'houses' },
      { id: 'exit-houses', from: 'exit', to: 'houses' },
    ],
    compact: { width: 360, height: 540, positions: { visitor: { x: 180, y: 60 }, gate: { x: 90, y: 260 }, exit: { x: 270, y: 260 }, houses: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["visitor", "gate"], activeConnectors: ["visitor-gate"], nodeNotes: { gate: 'b.n.s0.gate' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["gate", "houses"], activeConnectors: ["gate-houses"], nodeNotes: { houses: 'b.n.s1.houses' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["visitor", "houses"], activeConnectors: [], nodeNotes: { houses: 'b.n.s2.houses' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["exit", "houses"], activeConnectors: ["exit-houses"], nodeNotes: { exit: 'b.n.s3.exit' } },
  ],
};
