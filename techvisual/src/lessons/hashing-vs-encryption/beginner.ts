import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'thing', kind: 'box', x: 100, y: 190, labelKey: 'b.node.thing', noteKey: 'b.note.thing', quiet: true },
      { id: 'print', kind: 'checklist', x: 400, y: 70, labelKey: 'b.node.print', noteKey: 'b.note.print', quiet: true },
      { id: 'box', kind: 'box', x: 400, y: 310, labelKey: 'b.node.box', noteKey: 'b.note.box', quiet: true },
      { id: 'keeper', kind: 'person', x: 700, y: 190, labelKey: 'b.node.keeper', noteKey: 'b.note.keeper', quiet: true },
    ],
    connectors: [
      { id: 'thing-print', from: 'thing', to: 'print' },
      { id: 'thing-box', from: 'thing', to: 'box' },
      { id: 'print-keeper', from: 'print', to: 'keeper' },
      { id: 'box-keeper', from: 'box', to: 'keeper' },
    ],
    compact: { width: 360, height: 540, positions: { thing: { x: 180, y: 60 }, print: { x: 90, y: 260 }, box: { x: 270, y: 260 }, keeper: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["thing", "print"], activeConnectors: ["thing-print"], nodeNotes: { print: 'b.n.s0.print' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["thing", "box"], activeConnectors: ["thing-box"], nodeNotes: { box: 'b.n.s1.box' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["box", "keeper"], activeConnectors: ["box-keeper"], nodeNotes: { keeper: 'b.n.s2.keeper' } },
  ],
};
