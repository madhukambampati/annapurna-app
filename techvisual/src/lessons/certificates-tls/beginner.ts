import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'officer', kind: 'person', x: 100, y: 190, labelKey: 'b.node.officer', noteKey: 'b.note.officer', quiet: true },
      { id: 'traveller', kind: 'person', x: 400, y: 70, labelKey: 'b.node.traveller', noteKey: 'b.note.traveller', quiet: true },
      { id: 'office', kind: 'book', x: 400, y: 310, labelKey: 'b.node.office', noteKey: 'b.note.office', quiet: true },
      { id: 'reminder', kind: 'checklist', x: 700, y: 190, labelKey: 'b.node.reminder', noteKey: 'b.note.reminder', quiet: true },
    ],
    connectors: [
      { id: 'officer-traveller', from: 'officer', to: 'traveller' },
      { id: 'officer-office', from: 'officer', to: 'office' },
      { id: 'traveller-reminder', from: 'traveller', to: 'reminder' },
      { id: 'office-reminder', from: 'office', to: 'reminder' },
    ],
    compact: { width: 360, height: 540, positions: { officer: { x: 180, y: 60 }, traveller: { x: 90, y: 260 }, office: { x: 270, y: 260 }, reminder: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["officer", "traveller"], activeConnectors: ["officer-traveller"], nodeNotes: { officer: 'b.n.s0.officer' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["officer", "office"], activeConnectors: ["officer-office"], nodeNotes: { office: 'b.n.s1.office' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["traveller", "reminder"], activeConnectors: ["traveller-reminder"], nodeNotes: { reminder: 'b.n.s2.reminder' } },
  ],
};
