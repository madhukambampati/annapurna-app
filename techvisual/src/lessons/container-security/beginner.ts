import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'burglar', kind: 'person', x: 100, y: 190, labelKey: 'b.node.burglar', noteKey: 'b.note.burglar', quiet: true },
      { id: 'flat', kind: 'box', x: 400, y: 70, labelKey: 'b.node.flat', noteKey: 'b.note.flat', quiet: true },
      { id: 'inspect', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.inspect', noteKey: 'b.note.inspect', quiet: true },
      { id: 'building', kind: 'box', x: 700, y: 190, labelKey: 'b.node.building', noteKey: 'b.note.building', quiet: true },
    ],
    connectors: [
      { id: 'burglar-flat', from: 'burglar', to: 'flat' },
      { id: 'burglar-inspect', from: 'burglar', to: 'inspect' },
      { id: 'flat-building', from: 'flat', to: 'building' },
      { id: 'inspect-building', from: 'inspect', to: 'building' },
    ],
    compact: { width: 360, height: 540, positions: { burglar: { x: 180, y: 60 }, flat: { x: 90, y: 260 }, inspect: { x: 270, y: 260 }, building: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["burglar", "flat"], activeConnectors: ["burglar-flat"], nodeNotes: { flat: 'b.n.s0.flat' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["flat"], activeConnectors: [], nodeNotes: { flat: 'b.n.s1.flat' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["flat", "building"], activeConnectors: ["flat-building"], nodeNotes: { building: 'b.n.s2.building' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["inspect", "building"], activeConnectors: ["inspect-building"], nodeNotes: { inspect: 'b.n.s3.inspect' } },
  ],
};
