import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'farm', kind: 'box', x: 100, y: 190, labelKey: 'b.node.farm', noteKey: 'b.note.farm', quiet: true },
      { id: 'store', kind: 'box', x: 400, y: 70, labelKey: 'b.node.store', noteKey: 'b.note.store', quiet: true },
      { id: 'lab', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.lab', noteKey: 'b.note.lab', quiet: true },
      { id: 'shop', kind: 'person', x: 700, y: 190, labelKey: 'b.node.shop', noteKey: 'b.note.shop', quiet: true },
    ],
    connectors: [
      { id: 'farm-store', from: 'farm', to: 'store' },
      { id: 'farm-lab', from: 'farm', to: 'lab' },
      { id: 'store-shop', from: 'store', to: 'shop' },
      { id: 'lab-shop', from: 'lab', to: 'shop' },
    ],
    compact: { width: 360, height: 540, positions: { farm: { x: 180, y: 60 }, store: { x: 90, y: 260 }, lab: { x: 270, y: 260 }, shop: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["farm", "store"], activeConnectors: ["farm-store"], nodeNotes: { store: 'b.n.s0.store' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["farm", "lab"], activeConnectors: ["farm-lab"], nodeNotes: { lab: 'b.n.s1.lab' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["lab", "shop"], activeConnectors: ["lab-shop"], nodeNotes: { shop: 'b.n.s2.shop' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["store", "shop"], activeConnectors: ["store-shop"], nodeNotes: { store: 'b.n.s3.store' } },
  ],
};
