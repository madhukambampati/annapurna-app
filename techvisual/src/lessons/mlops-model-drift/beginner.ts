import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'notes', kind: 'book', x: 100, y: 190, labelKey: 'b.node.notes', noteKey: 'b.note.notes', quiet: true },
      { id: 'shelf', kind: 'box', x: 400, y: 70, labelKey: 'b.node.shelf', noteKey: 'b.note.shelf', quiet: true },
      { id: 'check', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.check', noteKey: 'b.note.check', quiet: true },
      { id: 'tv', kind: 'person', x: 700, y: 190, labelKey: 'b.node.tv', noteKey: 'b.note.tv', quiet: true },
    ],
    connectors: [
      { id: 'notes-shelf', from: 'notes', to: 'shelf' },
      { id: 'notes-check', from: 'notes', to: 'check' },
      { id: 'shelf-tv', from: 'shelf', to: 'tv' },
      { id: 'check-tv', from: 'check', to: 'tv' },
    ],
    compact: { width: 360, height: 540, positions: { notes: { x: 180, y: 60 }, shelf: { x: 90, y: 260 }, check: { x: 270, y: 260 }, tv: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["notes", "shelf"], activeConnectors: ["notes-shelf"], nodeNotes: { shelf: 'b.n.s0.shelf' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["shelf", "tv"], activeConnectors: ["shelf-tv"], nodeNotes: { tv: 'b.n.s1.tv' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["notes", "check"], activeConnectors: ["notes-check"], nodeNotes: { check: 'b.n.s2.check' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["check", "tv"], activeConnectors: ["check-tv"], nodeNotes: { tv: 'b.n.s3.tv' } },
  ],
};
