import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'farm', kind: 'box', x: 100, y: 190, labelKey: 'b.node.farm', noteKey: 'b.note.farm', quiet: true },
      { id: 'pantry', kind: 'box', x: 400, y: 70, labelKey: 'b.node.pantry', noteKey: 'b.note.pantry', quiet: true },
      { id: 'prep', kind: 'person', x: 400, y: 310, labelKey: 'b.node.prep', noteKey: 'b.note.prep', quiet: true },
      { id: 'rest', kind: 'person', x: 700, y: 190, labelKey: 'b.node.rest', noteKey: 'b.note.rest', quiet: true },
    ],
    connectors: [
      { id: 'farm-pantry', from: 'farm', to: 'pantry' },
      { id: 'farm-prep', from: 'farm', to: 'prep' },
      { id: 'pantry-rest', from: 'pantry', to: 'rest' },
      { id: 'prep-rest', from: 'prep', to: 'rest' },
    ],
    compact: { width: 360, height: 540, positions: { farm: { x: 180, y: 60 }, pantry: { x: 90, y: 260 }, prep: { x: 270, y: 260 }, rest: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["farm", "prep", "rest"], activeConnectors: ["farm-prep", "prep-rest"], nodeNotes: { prep: 'b.n.s0.prep' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["farm", "pantry"], activeConnectors: ["farm-pantry"], nodeNotes: { pantry: 'b.n.s1.pantry' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["pantry", "rest"], activeConnectors: ["pantry-rest"], nodeNotes: { rest: 'b.n.s2.rest' } },
  ],
};
