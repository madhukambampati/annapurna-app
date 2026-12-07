import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a recipe card, a sealed meal kit and the plates cooked from it.
 * Generated layout; strings live in content/docker-image-vs-container/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'card', kind: 'file', x: 120, y: 200, labelKey: 'b.node.card', noteKey: 'b.n1', quiet: true },
      { id: 'kit', kind: 'box', x: 360, y: 200, labelKey: 'b.node.kit', noteKey: 'b.n2', quiet: true },
      { id: 'p1', kind: 'box', x: 600, y: 70, labelKey: 'b.node.p1', noteKey: 'b.n3', stateLabelKeys: { down: 'b.s1' }, hidden: true, quiet: true },
      { id: 'p2', kind: 'box', x: 600, y: 330, labelKey: 'b.node.p2', noteKey: 'b.n3', hidden: true, quiet: true },
      { id: 'book', kind: 'book', x: 360, y: 340, labelKey: 'b.node.book', noteKey: 'b.n4', quiet: true },
    ],
    connectors: [
      { id: 'card-kit', from: 'card', to: 'kit', labelKey: 'b.c1', directed: true },
      { id: 'kit-p1', from: 'kit', to: 'p1', labelKey: 'b.c2', directed: true },
      { id: 'kit-p2', from: 'kit', to: 'p2', directed: true },
      { id: 'p2-book', from: 'p2', to: 'book', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { card: { x: 90, y: 70 }, kit: { x: 270, y: 70 }, p1: { x: 270, y: 240 }, p2: { x: 90, y: 240 }, book: { x: 90, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['card'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['card', 'kit'], activeConnectors: ['card-kit'], packets: [{ id: 'p1_0', connectorId: 'card-kit', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { kit: 'b.n5' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['kit', 'p1'], activeConnectors: ['kit-p1'], packets: [{ id: 'p2_0', connectorId: 'kit-p1', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeVisibility: { p1: true } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['kit', 'p2'], activeConnectors: ['kit-p2'], packets: [{ id: 'p3_0', connectorId: 'kit-p2', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeVisibility: { p2: true } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['p1'], nodeNotes: { p1: 'b.n6' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['p1'], nodeStates: { p1: 'down' } },
    { id: 's6', descriptionKey: 'b.step.6', whyKey: 'b.why.6', activeNodes: ['p2', 'book'], activeConnectors: ['p2-book'], packets: [{ id: 'p6_0', connectorId: 'p2-book', direction: 'forward', tone: 'request', labelKey: 'b.p3' }], nodeNotes: { book: 'b.n7' } },
  ],
};
