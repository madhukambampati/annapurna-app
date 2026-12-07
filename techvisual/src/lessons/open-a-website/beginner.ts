import type { DiagramConfig } from '../../engine';

/**
 * Simple view: visiting a friend when you only know their name.
 * Generated layout; strings live in content/open-a-website/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'person', x: 120, y: 200, labelKey: 'b.node.you', noteKey: 'b.n1', quiet: true },
      { id: 'book', kind: 'book', x: 360, y: 70, labelKey: 'b.node.book', quiet: true },
      { id: 'dir', kind: 'dns', x: 360, y: 330, labelKey: 'b.node.dir', quiet: true },
      { id: 'house', kind: 'box', x: 600, y: 200, labelKey: 'b.node.house', quiet: true },
    ],
    connectors: [
      { id: 'you-book', from: 'you', to: 'book', directed: true },
      { id: 'you-dir', from: 'you', to: 'dir', directed: true },
      { id: 'you-house', from: 'you', to: 'house', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { you: { x: 90, y: 70 }, book: { x: 270, y: 70 }, dir: { x: 270, y: 240 }, house: { x: 90, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['you'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['you', 'book'], activeConnectors: ['you-book'], packets: [{ id: 'p1_0', connectorId: 'you-book', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { book: 'b.n2' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['you', 'dir'], activeConnectors: ['you-dir'], packets: [{ id: 'p2_0', connectorId: 'you-dir', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { dir: 'b.n3' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['dir', 'you'], activeConnectors: ['you-dir'], packets: [{ id: 'p3_0', connectorId: 'you-dir', direction: 'reverse', tone: 'response', labelKey: 'b.p2' }], nodeNotes: { you: 'b.n4', dir: null } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['you', 'house'], activeConnectors: ['you-house'], packets: [{ id: 'p4_0', connectorId: 'you-house', direction: 'forward', tone: 'request', labelKey: 'b.p3' }] },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['house', 'you'], nodeNotes: { house: 'b.n5' } },
    { id: 's6', descriptionKey: 'b.step.6', whyKey: 'b.why.6', activeNodes: ['you', 'house'], activeConnectors: ['you-house'], packets: [{ id: 'p6_0', connectorId: 'you-house', direction: 'reverse', tone: 'response', labelKey: 'b.p4' }] },
  ],
};
