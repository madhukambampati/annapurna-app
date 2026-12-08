import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'person', x: 100, y: 190, labelKey: 'b.node.you', noteKey: 'b.note.you', quiet: true },
      { id: 'drawer', kind: 'box', x: 400, y: 70, labelKey: 'b.node.drawer', noteKey: 'b.note.drawer', quiet: true },
      { id: 'warehouse', kind: 'box', x: 400, y: 310, labelKey: 'b.node.warehouse', noteKey: 'b.note.warehouse', quiet: true },
      { id: 'cabinet', kind: 'box', x: 700, y: 190, labelKey: 'b.node.cabinet', noteKey: 'b.note.cabinet', quiet: true },
    ],
    connectors: [
      { id: 'you-drawer', from: 'you', to: 'drawer' },
      { id: 'you-warehouse', from: 'you', to: 'warehouse' },
      { id: 'drawer-cabinet', from: 'drawer', to: 'cabinet' },
      { id: 'warehouse-cabinet', from: 'warehouse', to: 'cabinet' },
    ],
    compact: { width: 360, height: 540, positions: { you: { x: 180, y: 60 }, drawer: { x: 90, y: 260 }, warehouse: { x: 270, y: 260 }, cabinet: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["you", "drawer"], activeConnectors: ["you-drawer"], nodeNotes: { drawer: 'b.n.s0.drawer' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["you", "warehouse"], activeConnectors: ["you-warehouse"], nodeNotes: { warehouse: 'b.n.s1.warehouse' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["drawer", "cabinet"], activeConnectors: ["drawer-cabinet"], nodeNotes: { cabinet: 'b.n.s2.cabinet' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["warehouse", "cabinet"], activeConnectors: ["warehouse-cabinet"], nodeNotes: { warehouse: 'b.n.s3.warehouse' } },
  ],
};
