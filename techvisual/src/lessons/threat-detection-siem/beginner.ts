import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'cams', kind: 'image', x: 100, y: 190, labelKey: 'b.node.cams', noteKey: 'b.note.cams', quiet: true },
      { id: 'room', kind: 'box', x: 400, y: 70, labelKey: 'b.node.room', noteKey: 'b.note.room', quiet: true },
      { id: 'rules', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.rules', noteKey: 'b.note.rules', quiet: true },
      { id: 'guard', kind: 'person', x: 700, y: 190, labelKey: 'b.node.guard', noteKey: 'b.note.guard', quiet: true },
    ],
    connectors: [
      { id: 'cams-room', from: 'cams', to: 'room' },
      { id: 'cams-rules', from: 'cams', to: 'rules' },
      { id: 'room-guard', from: 'room', to: 'guard' },
      { id: 'rules-guard', from: 'rules', to: 'guard' },
    ],
    compact: { width: 360, height: 540, positions: { cams: { x: 180, y: 60 }, room: { x: 90, y: 260 }, rules: { x: 270, y: 260 }, guard: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["cams", "room"], activeConnectors: ["cams-room"], nodeNotes: { room: 'b.n.s0.room' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["cams", "rules"], activeConnectors: ["cams-rules"], nodeNotes: { rules: 'b.n.s1.rules' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["room", "guard"], activeConnectors: ["room-guard"], nodeNotes: { guard: 'b.n.s2.guard' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["rules", "guard"], activeConnectors: ["rules-guard"], nodeNotes: { guard: 'b.n.s3.guard' } },
  ],
};
