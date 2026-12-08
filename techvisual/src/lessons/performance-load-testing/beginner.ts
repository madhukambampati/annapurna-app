import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'crowd', kind: 'person', x: 100, y: 190, labelKey: 'b.node.crowd', noteKey: 'b.note.crowd', quiet: true },
      { id: 'till', kind: 'box', x: 400, y: 70, labelKey: 'b.node.till', noteKey: 'b.note.till', quiet: true },
      { id: 'timer', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.timer', noteKey: 'b.note.timer', quiet: true },
      { id: 'kitchen', kind: 'box', x: 700, y: 190, labelKey: 'b.node.kitchen', noteKey: 'b.note.kitchen', quiet: true },
    ],
    connectors: [
      { id: 'crowd-till', from: 'crowd', to: 'till' },
      { id: 'crowd-timer', from: 'crowd', to: 'timer' },
      { id: 'till-kitchen', from: 'till', to: 'kitchen' },
      { id: 'timer-kitchen', from: 'timer', to: 'kitchen' },
    ],
    compact: { width: 360, height: 540, positions: { crowd: { x: 180, y: 60 }, till: { x: 90, y: 260 }, timer: { x: 270, y: 260 }, kitchen: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["crowd", "till"], activeConnectors: ["crowd-till"], nodeNotes: { crowd: 'b.n.s0.crowd' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["crowd", "timer"], activeConnectors: ["crowd-timer"], nodeNotes: { timer: 'b.n.s1.timer' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["till", "kitchen"], activeConnectors: ["till-kitchen"], nodeNotes: { kitchen: 'b.n.s2.kitchen' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["timer", "kitchen"], activeConnectors: ["timer-kitchen"], nodeNotes: { timer: 'b.n.s3.timer' } },
  ],
};
