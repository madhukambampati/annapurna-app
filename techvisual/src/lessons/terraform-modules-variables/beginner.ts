import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'cook', kind: 'person', x: 100, y: 190, labelKey: 'b.node.cook', noteKey: 'b.note.cook', quiet: true },
      { id: 'card', kind: 'book', x: 400, y: 70, labelKey: 'b.node.card', noteKey: 'b.note.card', quiet: true },
      { id: 'amounts', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.amounts', noteKey: 'b.note.amounts', quiet: true },
      { id: 'dish', kind: 'box', x: 700, y: 190, labelKey: 'b.node.dish', noteKey: 'b.note.dish', quiet: true },
    ],
    connectors: [
      { id: 'cook-card', from: 'cook', to: 'card' },
      { id: 'cook-amounts', from: 'cook', to: 'amounts' },
      { id: 'card-dish', from: 'card', to: 'dish' },
      { id: 'amounts-dish', from: 'amounts', to: 'dish' },
    ],
    compact: { width: 360, height: 540, positions: { cook: { x: 180, y: 60 }, card: { x: 90, y: 260 }, amounts: { x: 270, y: 260 }, dish: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["cook", "card"], activeConnectors: ["cook-card"], nodeNotes: { card: 'b.n.s0.card' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["cook", "amounts"], activeConnectors: ["cook-amounts"], nodeNotes: { amounts: 'b.n.s1.amounts' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["card", "dish"], activeConnectors: ["card-dish"], nodeNotes: { dish: 'b.n.s2.dish' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["amounts", "dish"], activeConnectors: ["amounts-dish"], nodeNotes: { dish: 'b.n.s3.dish' } },
  ],
};
