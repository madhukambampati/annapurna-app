import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'words', kind: 'book', x: 100, y: 190, labelKey: 'b.node.words', noteKey: 'b.note.words', quiet: true },
      { id: 'ask', kind: 'person', x: 400, y: 70, labelKey: 'b.node.ask', noteKey: 'b.note.ask', quiet: true },
      { id: 'look', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.look', noteKey: 'b.note.look', quiet: true },
      { id: 'mean', kind: 'letter', x: 700, y: 190, labelKey: 'b.node.mean', noteKey: 'b.note.mean', quiet: true },
    ],
    connectors: [
      { id: 'words-ask', from: 'words', to: 'ask' },
      { id: 'words-look', from: 'words', to: 'look' },
      { id: 'ask-mean', from: 'ask', to: 'mean' },
      { id: 'look-mean', from: 'look', to: 'mean' },
    ],
    compact: { width: 360, height: 540, positions: { words: { x: 180, y: 60 }, ask: { x: 90, y: 260 }, look: { x: 270, y: 260 }, mean: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["words", "ask"], activeConnectors: ["words-ask"], nodeNotes: { ask: 'b.n.s0.ask' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["words", "look"], activeConnectors: ["words-look"], nodeNotes: { look: 'b.n.s1.look' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["ask", "mean"], activeConnectors: ["ask-mean"], nodeNotes: { mean: 'b.n.s2.mean' } },
  ],
};
