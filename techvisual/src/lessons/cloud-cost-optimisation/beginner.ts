import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'family', kind: 'person', x: 100, y: 190, labelKey: 'b.node.family', noteKey: 'b.note.family', quiet: true },
      { id: 'lights', kind: 'box', x: 400, y: 70, labelKey: 'b.node.lights', noteKey: 'b.note.lights', quiet: true },
      { id: 'meter', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.meter', noteKey: 'b.note.meter', quiet: true },
      { id: 'garage', kind: 'box', x: 700, y: 190, labelKey: 'b.node.garage', noteKey: 'b.note.garage', quiet: true },
    ],
    connectors: [
      { id: 'family-lights', from: 'family', to: 'lights' },
      { id: 'family-meter', from: 'family', to: 'meter' },
      { id: 'lights-garage', from: 'lights', to: 'garage' },
      { id: 'meter-garage', from: 'meter', to: 'garage' },
    ],
    compact: { width: 360, height: 540, positions: { family: { x: 180, y: 60 }, lights: { x: 90, y: 260 }, meter: { x: 270, y: 260 }, garage: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["family", "meter"], activeConnectors: ["family-meter"], nodeNotes: { meter: 'b.n.s0.meter' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["family", "lights"], activeConnectors: ["family-lights"], nodeNotes: { lights: 'b.n.s1.lights' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["meter", "garage"], activeConnectors: ["meter-garage"], nodeNotes: { garage: 'b.n.s2.garage' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["lights", "garage"], activeConnectors: ["lights-garage"], nodeNotes: { lights: 'b.n.s3.lights' } },
  ],
};
