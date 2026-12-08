import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'guest', kind: 'person', x: 100, y: 190, labelKey: 'b.node.guest', noteKey: 'b.note.guest', quiet: true },
      { id: 'room', kind: 'box', x: 400, y: 70, labelKey: 'b.node.room', noteKey: 'b.note.room', quiet: true },
      { id: 'phone', kind: 'letter', x: 400, y: 310, labelKey: 'b.node.phone', noteKey: 'b.note.phone', quiet: true },
      { id: 'locker', kind: 'box', x: 700, y: 190, labelKey: 'b.node.locker', noteKey: 'b.note.locker', quiet: true },
    ],
    connectors: [
      { id: 'guest-room', from: 'guest', to: 'room' },
      { id: 'guest-phone', from: 'guest', to: 'phone' },
      { id: 'room-locker', from: 'room', to: 'locker' },
      { id: 'phone-locker', from: 'phone', to: 'locker' },
    ],
    compact: { width: 360, height: 540, positions: { guest: { x: 180, y: 60 }, room: { x: 90, y: 260 }, phone: { x: 270, y: 260 }, locker: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["guest", "room"], activeConnectors: ["guest-room"], nodeNotes: { room: 'b.n.s0.room' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["room"], activeConnectors: [], nodeNotes: { room: 'b.n.s1.room' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["room", "locker"], activeConnectors: ["room-locker"], nodeNotes: { locker: 'b.n.s2.locker' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["guest", "phone"], activeConnectors: ["guest-phone"], nodeNotes: { phone: 'b.n.s3.phone' } },
  ],
};
