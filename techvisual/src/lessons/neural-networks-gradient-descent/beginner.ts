import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'start', kind: 'person', x: 100, y: 190, labelKey: 'b.node.start', noteKey: 'b.note.start', quiet: true },
      { id: 'slope', kind: 'checklist', x: 400, y: 70, labelKey: 'b.node.slope', noteKey: 'b.note.slope', quiet: true },
      { id: 'step', kind: 'box', x: 400, y: 310, labelKey: 'b.node.step', noteKey: 'b.note.step', quiet: true },
      { id: 'valley', kind: 'box', x: 700, y: 190, labelKey: 'b.node.valley', noteKey: 'b.note.valley', quiet: true },
    ],
    connectors: [
      { id: 'start-slope', from: 'start', to: 'slope' },
      { id: 'start-step', from: 'start', to: 'step' },
      { id: 'slope-valley', from: 'slope', to: 'valley' },
      { id: 'step-valley', from: 'step', to: 'valley' },
    ],
    compact: { width: 360, height: 540, positions: { start: { x: 180, y: 60 }, slope: { x: 90, y: 260 }, step: { x: 270, y: 260 }, valley: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["start", "slope"], activeConnectors: ["start-slope"], nodeNotes: { slope: 'b.n.s0.slope' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["start", "step"], activeConnectors: ["start-step"], nodeNotes: { step: 'b.n.s1.step' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["slope", "valley"], activeConnectors: ["slope-valley"], nodeNotes: { valley: 'b.n.s2.valley' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["step", "valley"], activeConnectors: ["step-valley"], nodeNotes: { valley: 'b.n.s3.valley' } },
  ],
};
