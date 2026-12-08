import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'suppliers', kind: 'box', x: 100, y: 190, labelKey: 'b.node.suppliers', noteKey: 'b.note.suppliers', quiet: true },
      { id: 'factory', kind: 'person', x: 400, y: 70, labelKey: 'b.node.factory', noteKey: 'b.note.factory', quiet: true },
      { id: 'label', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.label', noteKey: 'b.note.label', quiet: true },
      { id: 'shop', kind: 'person', x: 700, y: 190, labelKey: 'b.node.shop', noteKey: 'b.note.shop', quiet: true },
    ],
    connectors: [
      { id: 'suppliers-factory', from: 'suppliers', to: 'factory' },
      { id: 'suppliers-label', from: 'suppliers', to: 'label' },
      { id: 'factory-shop', from: 'factory', to: 'shop' },
      { id: 'label-shop', from: 'label', to: 'shop' },
    ],
    compact: { width: 360, height: 540, positions: { suppliers: { x: 180, y: 60 }, factory: { x: 90, y: 260 }, label: { x: 270, y: 260 }, shop: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["suppliers", "factory"], activeConnectors: ["suppliers-factory"], nodeNotes: { factory: 'b.n.s0.factory' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["suppliers", "label"], activeConnectors: ["suppliers-label"], nodeNotes: { label: 'b.n.s1.label' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["factory", "shop"], activeConnectors: ["factory-shop"], nodeNotes: { shop: 'b.n.s2.shop' } },
  ],
};
