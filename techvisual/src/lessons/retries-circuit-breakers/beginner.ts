import type { DiagramConfig } from '../../engine';

/**
 * Simple view: phoning in an order with an order number, and knowing when to stop calling.
 * Generated layout; strings live in content/retries-circuit-breakers/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'person', x: 120, y: 200, labelKey: 'b.node.you', quiet: true },
      { id: 'shop', kind: 'box', x: 360, y: 200, labelKey: 'b.node.shop', stateLabelKeys: { healthy: 'b.s1', down: 'b.s2' }, quiet: true },
      { id: 'book', kind: 'checklist', x: 600, y: 200, labelKey: 'b.node.book', noteKey: 'b.n1', quiet: true },
    ],
    connectors: [
      { id: 'you-shop', from: 'you', to: 'shop', directed: true },
      { id: 'shop-book', from: 'shop', to: 'book', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { you: { x: 90, y: 70 }, shop: { x: 270, y: 70 }, book: { x: 270, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['you', 'shop', 'book'], activeConnectors: ['you-shop', 'shop-book'], packets: [{ id: 'p0_0', connectorId: 'you-shop', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p0_1', connectorId: 'shop-book', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { book: 'b.n2' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['you'], nodeNotes: { you: 'b.n3' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['you', 'shop'], activeConnectors: ['you-shop'], packets: [{ id: 'p2_0', connectorId: 'you-shop', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['shop', 'book', 'you'], activeConnectors: ['you-shop'], packets: [{ id: 'p3_0', connectorId: 'you-shop', direction: 'reverse', tone: 'response', labelKey: 'b.p3' }], nodeNotes: { you: 'b.n4' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['shop', 'you'], nodeStates: { shop: 'down' }, nodeNotes: { you: 'b.n5' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['you', 'shop'], activeConnectors: ['you-shop'], packets: [{ id: 'p5_0', connectorId: 'you-shop', direction: 'forward', tone: 'request', labelKey: 'b.p4' }], nodeStates: { shop: 'healthy' }, nodeNotes: { you: 'b.n6' } },
  ],
};
