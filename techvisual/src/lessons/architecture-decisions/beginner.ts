import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'needs', kind: 'checklist', x: 100, y: 190, labelKey: 'b.node.needs', noteKey: 'b.note.needs', quiet: true },
      { id: 'cars', kind: 'box', x: 400, y: 70, labelKey: 'b.node.cars', noteKey: 'b.note.cars', quiet: true },
      { id: 'compare', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.compare', noteKey: 'b.note.compare', quiet: true },
      { id: 'note', kind: 'letter', x: 700, y: 190, labelKey: 'b.node.note', noteKey: 'b.note.note', quiet: true },
    ],
    connectors: [
      { id: 'needs-cars', from: 'needs', to: 'cars' },
      { id: 'needs-compare', from: 'needs', to: 'compare' },
      { id: 'cars-note', from: 'cars', to: 'note' },
      { id: 'compare-note', from: 'compare', to: 'note' },
    ],
    compact: { width: 360, height: 540, positions: { needs: { x: 180, y: 60 }, cars: { x: 90, y: 260 }, compare: { x: 270, y: 260 }, note: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["needs", "cars"], activeConnectors: ["needs-cars"], nodeNotes: { cars: 'b.n.s0.cars' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["needs", "compare"], activeConnectors: ["needs-compare"], nodeNotes: { compare: 'b.n.s1.compare' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["cars", "note"], activeConnectors: ["cars-note"], nodeNotes: { note: 'b.n.s2.note' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["compare", "note"], activeConnectors: ["compare-note"], nodeNotes: { note: 'b.n.s3.note' } },
  ],
};
