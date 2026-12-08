import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'staff', kind: 'person', x: 100, y: 190, labelKey: 'b.node.staff', noteKey: 'b.note.staff', quiet: true },
      { id: 'reception', kind: 'checklist', x: 400, y: 70, labelKey: 'b.node.reception', noteKey: 'b.note.reception', quiet: true },
      { id: 'vault', kind: 'box', x: 400, y: 310, labelKey: 'b.node.vault', noteKey: 'b.note.vault', quiet: true },
      { id: 'office', kind: 'box', x: 700, y: 190, labelKey: 'b.node.office', noteKey: 'b.note.office', quiet: true },
    ],
    connectors: [
      { id: 'staff-reception', from: 'staff', to: 'reception' },
      { id: 'staff-vault', from: 'staff', to: 'vault' },
      { id: 'reception-office', from: 'reception', to: 'office' },
      { id: 'vault-office', from: 'vault', to: 'office' },
    ],
    compact: { width: 360, height: 540, positions: { staff: { x: 180, y: 60 }, reception: { x: 90, y: 260 }, vault: { x: 270, y: 260 }, office: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["staff", "reception"], activeConnectors: ["staff-reception"], nodeNotes: { reception: 'b.n.s0.reception' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["reception", "office"], activeConnectors: ["reception-office"], nodeNotes: { office: 'b.n.s1.office' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["staff", "vault"], activeConnectors: ["staff-vault"], nodeNotes: { vault: 'b.n.s2.vault' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["office", "vault"], activeConnectors: ["vault-office"], nodeNotes: { vault: 'b.n.s3.vault' } },
  ],
};
