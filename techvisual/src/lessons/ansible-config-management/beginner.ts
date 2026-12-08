import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'chef', kind: 'person', x: 100, y: 190, labelKey: 'b.node.chef', noteKey: 'b.note.chef', quiet: true },
      { id: 'list', kind: 'checklist', x: 400, y: 70, labelKey: 'b.node.list', noteKey: 'b.note.list', quiet: true },
      { id: 'check', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.check', noteKey: 'b.note.check', quiet: true },
      { id: 'kitchens', kind: 'box', x: 700, y: 190, labelKey: 'b.node.kitchens', noteKey: 'b.note.kitchens', quiet: true },
    ],
    connectors: [
      { id: 'chef-list', from: 'chef', to: 'list' },
      { id: 'chef-check', from: 'chef', to: 'check' },
      { id: 'list-kitchens', from: 'list', to: 'kitchens' },
      { id: 'check-kitchens', from: 'check', to: 'kitchens' },
    ],
    compact: { width: 360, height: 540, positions: { chef: { x: 180, y: 60 }, list: { x: 90, y: 260 }, check: { x: 270, y: 260 }, kitchens: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["chef", "list"], activeConnectors: ["chef-list"], nodeNotes: { list: 'b.n.s0.list' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["chef", "check"], activeConnectors: ["chef-check"], nodeNotes: { check: 'b.n.s1.check' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["list", "kitchens"], activeConnectors: ["list-kitchens"], nodeNotes: { kitchens: 'b.n.s2.kitchens' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["check", "kitchens"], activeConnectors: ["check-kitchens"], nodeNotes: { kitchens: 'b.n.s3.kitchens' } },
  ],
};
