import type { DiagramConfig } from '../../engine';

/** Simple view: a food court with separate counters, a waiter who takes your whole order, and the kitchen intercom. Strings under b.* in content/rest-graphql-grpc/en.json. */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'diner', kind: 'person', x: 100, y: 190, labelKey: 'b.node.diner', noteKey: 'b.n0', quiet: true },
      { id: 'counters', kind: 'box', x: 400, y: 70, labelKey: 'b.node.counters', noteKey: 'b.n1', quiet: true },
      { id: 'waiter', kind: 'person', x: 400, y: 310, labelKey: 'b.node.waiter', noteKey: 'b.n2', quiet: true },
      { id: 'kitchen', kind: 'box', x: 700, y: 190, labelKey: 'b.node.kitchen', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'diner-counters', from: 'diner', to: 'counters' },
      { id: 'diner-waiter', from: 'diner', to: 'waiter' },
      { id: 'counters-kitchen', from: 'counters', to: 'kitchen' },
      { id: 'waiter-kitchen', from: 'waiter', to: 'kitchen' },
    ],
    compact: { width: 360, height: 540, positions: { diner: { x: 180, y: 60 }, counters: { x: 90, y: 260 }, waiter: { x: 270, y: 260 }, kitchen: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['diner', 'counters'], activeConnectors: ['diner-counters'], nodeNotes: { diner: 'b.n4' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['diner', 'waiter'], activeConnectors: ['diner-waiter'], nodeNotes: { waiter: 'b.n5' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['waiter', 'kitchen'], activeConnectors: ['waiter-kitchen'], nodeNotes: { kitchen: 'b.n6' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['diner', 'counters', 'waiter'], nodeNotes: { counters: 'b.n7', waiter: 'b.n8' } },
  ],
};
