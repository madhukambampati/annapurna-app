import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'customers', kind: 'person', x: 100, y: 190, labelKey: 'b.node.customers', noteKey: 'b.note.customers', quiet: true },
      { id: 'till1', kind: 'box', x: 400, y: 70, labelKey: 'b.node.till1', noteKey: 'b.note.till1', quiet: true },
      { id: 'till2', kind: 'box', x: 400, y: 310, labelKey: 'b.node.till2', noteKey: 'b.note.till2', quiet: true },
      { id: 'branch', kind: 'box', x: 700, y: 190, labelKey: 'b.node.branch', noteKey: 'b.note.branch', quiet: true },
    ],
    connectors: [
      { id: 'customers-till1', from: 'customers', to: 'till1' },
      { id: 'customers-till2', from: 'customers', to: 'till2' },
      { id: 'till1-branch', from: 'till1', to: 'branch' },
      { id: 'till2-branch', from: 'till2', to: 'branch' },
    ],
    compact: { width: 360, height: 540, positions: { customers: { x: 180, y: 60 }, till1: { x: 90, y: 260 }, till2: { x: 270, y: 260 }, branch: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["customers", "till1", "till2"], activeConnectors: ["customers-till1", "customers-till2"], nodeNotes: { till1: 'b.n.s0.till1', till2: 'b.n.s0.till2' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["customers", "till2"], activeConnectors: ["customers-till2"], nodeNotes: { till1: 'b.n.s1.till1' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["till2", "branch"], activeConnectors: ["till2-branch"], nodeNotes: { branch: 'b.n.s2.branch' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["customers", "branch"], activeConnectors: ["till1-branch"], nodeNotes: { branch: 'b.n.s3.branch' } },
  ],
};
