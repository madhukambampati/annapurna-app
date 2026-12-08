import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'visitor', kind: 'person', x: 100, y: 190, labelKey: 'b.node.visitor', noteKey: 'b.note.visitor', quiet: true },
      { id: 'gate', kind: 'checklist', x: 400, y: 70, labelKey: 'b.node.gate', noteKey: 'b.note.gate', quiet: true },
      { id: 'desk', kind: 'box', x: 400, y: 310, labelKey: 'b.node.desk', noteKey: 'b.note.desk', quiet: true },
      { id: 'site', kind: 'box', x: 700, y: 190, labelKey: 'b.node.site', noteKey: 'b.note.site', quiet: true },
    ],
    connectors: [
      { id: 'visitor-gate', from: 'visitor', to: 'gate' },
      { id: 'visitor-desk', from: 'visitor', to: 'desk' },
      { id: 'gate-site', from: 'gate', to: 'site' },
      { id: 'desk-site', from: 'desk', to: 'site' },
    ],
    compact: { width: 360, height: 540, positions: { visitor: { x: 180, y: 60 }, gate: { x: 90, y: 260 }, desk: { x: 270, y: 260 }, site: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["visitor", "gate"], activeConnectors: ["visitor-gate"], nodeNotes: { gate: 'b.n.s0.gate' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["gate"], activeConnectors: [], nodeNotes: { gate: 'b.n.s1.gate' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["visitor", "desk"], activeConnectors: ["visitor-desk"], nodeNotes: { desk: 'b.n.s2.desk' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["desk", "site"], activeConnectors: ["desk-site"], nodeNotes: { site: 'b.n.s3.site' } },
  ],
};
