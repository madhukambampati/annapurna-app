import type { DiagramConfig } from '../../engine';

/** Simple view: checking a shop's ID card, then agreeing a secret code. Strings under b.* in content/tls-https/en.json. */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 780,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'person', x: 110, y: 200, labelKey: 'b.node.you', noteKey: 'b.n0', quiet: true },
      { id: 'shop', kind: 'box', x: 670, y: 200, labelKey: 'b.node.shop', noteKey: 'b.n1', quiet: true },
      { id: 'office', kind: 'book', x: 390, y: 60, labelKey: 'b.node.office', noteKey: 'b.n2', quiet: true },
      { id: 'snoop', kind: 'person', x: 390, y: 340, labelKey: 'b.node.snoop', noteKey: 'b.n3', hidden: true, stateLabelKeys: { down: 'b.s1' }, quiet: true },
    ],
    connectors: [
      { id: 'you-shop', from: 'you', to: 'shop' },
      { id: 'you-office', from: 'you', to: 'office' },
      { id: 'you-snoop', from: 'you', to: 'snoop' },
    ],
    compact: { width: 360, height: 380, positions: { you: { x: 90, y: 70 }, shop: { x: 270, y: 70 }, office: { x: 90, y: 290 }, snoop: { x: 270, y: 290 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['you', 'shop'], activeConnectors: ['you-shop'], nodeNotes: { shop: 'b.n4' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['you', 'office'], activeConnectors: ['you-office'], nodeNotes: { office: 'b.n5' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['you', 'shop'], activeConnectors: ['you-shop'], nodeNotes: { you: 'b.n6', shop: 'b.n6' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['you', 'snoop'], activeConnectors: ['you-snoop'], nodeVisibility: { snoop: true }, nodeStates: { snoop: 'down' }, nodeNotes: { snoop: 'b.n7' } },
  ],
};
