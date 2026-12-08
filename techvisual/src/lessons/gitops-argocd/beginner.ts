import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'designer', kind: 'person', x: 100, y: 190, labelKey: 'b.node.designer', noteKey: 'b.note.designer', quiet: true },
      { id: 'photo', kind: 'book', x: 400, y: 70, labelKey: 'b.node.photo', noteKey: 'b.note.photo', quiet: true },
      { id: 'window', kind: 'box', x: 400, y: 310, labelKey: 'b.node.window', noteKey: 'b.note.window', quiet: true },
      { id: 'manager', kind: 'person', x: 700, y: 190, labelKey: 'b.node.manager', noteKey: 'b.note.manager', quiet: true },
    ],
    connectors: [
      { id: 'designer-photo', from: 'designer', to: 'photo' },
      { id: 'designer-window', from: 'designer', to: 'window' },
      { id: 'photo-manager', from: 'photo', to: 'manager' },
      { id: 'window-manager', from: 'window', to: 'manager' },
    ],
    compact: { width: 360, height: 540, positions: { designer: { x: 180, y: 60 }, photo: { x: 90, y: 260 }, window: { x: 270, y: 260 }, manager: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["designer", "photo"], activeConnectors: ["designer-photo"], nodeNotes: { photo: 'b.n.s0.photo' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["photo", "manager"], activeConnectors: ["photo-manager"], nodeNotes: { manager: 'b.n.s1.manager' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["manager", "window"], activeConnectors: ["window-manager"], nodeNotes: { window: 'b.n.s2.window' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["designer", "photo", "window"], activeConnectors: ["designer-photo"], nodeNotes: { photo: 'b.n.s3.photo' } },
  ],
};
