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
      { id: 'card', kind: 'box', x: 400, y: 310, labelKey: 'b.node.card', noteKey: 'b.note.card', quiet: true },
      { id: 'door', kind: 'box', x: 700, y: 190, labelKey: 'b.node.door', noteKey: 'b.note.door', quiet: true },
    ],
    connectors: [
      { id: 'guest-desk', from: 'guest', to: 'desk' },
      { id: 'guest-card', from: 'guest', to: 'card' },
      { id: 'desk-door', from: 'desk', to: 'door' },
      { id: 'card-door', from: 'card', to: 'door' },
    ],
    compact: { width: 360, height: 540, positions: { guest: { x: 180, y: 60 }, desk: { x: 90, y: 260 }, card: { x: 270, y: 260 }, door: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["guest", "desk"], activeConnectors: ["guest-desk"], nodeNotes: { desk: 'b.n.s0.desk' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["guest", "card"], activeConnectors: ["guest-card"], nodeNotes: { card: 'b.n.s1.card' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["card", "door"], activeConnectors: ["card-door"], nodeNotes: { door: 'b.n.s2.door' } },
  ],
};
