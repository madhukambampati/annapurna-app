import type { DiagramConfig } from '../../engine';

/** Simple view: finding out why a visit failed, one checkpoint at a time. Strings under b.* in content/network-troubleshooting/en.json. */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 760,
    height: 300,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'person', x: 100, y: 210, labelKey: 'b.node.you', noteKey: 'b.n0', quiet: true },
      { id: 'book', kind: 'book', x: 100, y: 60, labelKey: 'b.node.book', noteKey: 'b.n1', quiet: true },
      { id: 'gate', kind: 'box', x: 380, y: 210, labelKey: 'b.node.gate', noteKey: 'b.n2', quiet: true },
      { id: 'house', kind: 'box', x: 660, y: 210, labelKey: 'b.node.house', noteKey: 'b.n3', stateLabelKeys: { down: 'b.s1' }, quiet: true },
    ],
    connectors: [
      { id: 'you-book', from: 'you', to: 'book' },
      { id: 'you-gate', from: 'you', to: 'gate' },
      { id: 'gate-house', from: 'gate', to: 'house' },
    ],
    compact: { width: 360, height: 360, positions: { you: { x: 90, y: 70 }, book: { x: 270, y: 70 }, gate: { x: 90, y: 280 }, house: { x: 270, y: 280 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['you', 'book'], activeConnectors: ['you-book'], nodeStates: { house: 'down' }, nodeNotes: { book: 'b.n4' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['you', 'gate'], activeConnectors: ['you-gate'], nodeStates: { house: 'down' }, nodeNotes: { gate: 'b.n5' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['gate', 'house'], activeConnectors: ['gate-house'], nodeStates: { house: 'down' }, nodeNotes: { house: 'b.n6' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['you', 'gate', 'house'], activeConnectors: ['you-gate', 'gate-house'], nodeNotes: { house: 'b.n7' } },
  ],
};
