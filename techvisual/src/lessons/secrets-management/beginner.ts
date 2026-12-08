import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'guest', kind: 'person', x: 100, y: 190, labelKey: 'b.node.guest', noteKey: 'b.note.guest', quiet: true },
      { id: 'desk', kind: 'person', x: 400, y: 70, labelKey: 'b.node.desk', noteKey: 'b.note.desk', quiet: true },
      { id: 'safe', kind: 'box', x: 400, y: 310, labelKey: 'b.node.safe', noteKey: 'b.note.safe', quiet: true },
      { id: 'room', kind: 'box', x: 700, y: 190, labelKey: 'b.node.room', noteKey: 'b.note.room', quiet: true },
    ],
    connectors: [
      { id: 'guest-desk', from: 'guest', to: 'desk' },
      { id: 'guest-safe', from: 'guest', to: 'safe' },
      { id: 'desk-room', from: 'desk', to: 'room' },
      { id: 'safe-room', from: 'safe', to: 'room' },
    ],
    compact: { width: 360, height: 540, positions: { guest: { x: 180, y: 60 }, desk: { x: 90, y: 260 }, safe: { x: 270, y: 260 }, room: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["guest", "desk"], activeConnectors: ["guest-desk"], nodeNotes: { desk: 'b.n.s0.desk' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["guest", "safe"], activeConnectors: ["guest-safe"], nodeNotes: { safe: 'b.n.s1.safe' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["safe", "room"], activeConnectors: ["safe-room"], nodeNotes: { room: 'b.n.s2.room' } },
  ],
};
