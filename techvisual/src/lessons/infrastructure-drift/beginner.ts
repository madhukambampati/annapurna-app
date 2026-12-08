import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'plan', kind: 'book', x: 100, y: 190, labelKey: 'b.node.plan', noteKey: 'b.note.plan', quiet: true },
      { id: 'list', kind: 'checklist', x: 400, y: 70, labelKey: 'b.node.list', noteKey: 'b.note.list', quiet: true },
      { id: 'staff', kind: 'person', x: 400, y: 310, labelKey: 'b.node.staff', noteKey: 'b.note.staff', quiet: true },
      { id: 'office', kind: 'box', x: 700, y: 190, labelKey: 'b.node.office', noteKey: 'b.note.office', quiet: true },
    ],
    connectors: [
      { id: 'plan-list', from: 'plan', to: 'list' },
      { id: 'plan-staff', from: 'plan', to: 'staff' },
      { id: 'list-office', from: 'list', to: 'office' },
      { id: 'staff-office', from: 'staff', to: 'office' },
    ],
    compact: { width: 360, height: 540, positions: { plan: { x: 180, y: 60 }, list: { x: 90, y: 260 }, staff: { x: 270, y: 260 }, office: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["plan", "list"], activeConnectors: ["plan-list"], nodeNotes: { list: 'b.n.s0.list' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["staff", "office"], activeConnectors: ["staff-office"], nodeNotes: { office: 'b.n.s1.office' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["list", "office"], activeConnectors: ["list-office"], nodeNotes: { list: 'b.n.s2.list' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["plan", "list", "office"], activeConnectors: ["plan-list", "list-office"], nodeNotes: { office: 'b.n.s3.office' } },
  ],
};
