import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'crowd', kind: 'person', x: 100, y: 190, labelKey: 'b.node.crowd', noteKey: 'b.note.crowd', quiet: true },
      { id: 'machine', kind: 'box', x: 400, y: 70, labelKey: 'b.node.machine', noteKey: 'b.note.machine', quiet: true },
      { id: 'queue', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.queue', noteKey: 'b.note.queue', quiet: true },
      { id: 'hall', kind: 'box', x: 700, y: 190, labelKey: 'b.node.hall', noteKey: 'b.note.hall', quiet: true },
    ],
    connectors: [
      { id: 'crowd-machine', from: 'crowd', to: 'machine' },
      { id: 'crowd-queue', from: 'crowd', to: 'queue' },
      { id: 'machine-hall', from: 'machine', to: 'hall' },
      { id: 'queue-hall', from: 'queue', to: 'hall' },
    ],
    compact: { width: 360, height: 540, positions: { crowd: { x: 180, y: 60 }, machine: { x: 90, y: 260 }, queue: { x: 270, y: 260 }, hall: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["crowd", "machine"], activeConnectors: ["crowd-machine"], nodeNotes: { machine: 'b.n.s0.machine' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["machine", "queue"], activeConnectors: ["crowd-queue"], nodeNotes: { queue: 'b.n.s1.queue' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["machine", "hall"], activeConnectors: ["machine-hall"], nodeNotes: { hall: 'b.n.s2.hall' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["crowd", "queue"], activeConnectors: ["crowd-queue"], nodeNotes: { crowd: 'b.n.s3.crowd' } },
  ],
};
