import type { DiagramConfig } from '../../engine';

/** Simple view: a restaurant where the problem is passed up to the person who can deal with it. Strings under b.* in content/exceptions-error-handling/en.json. */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 700,
    height: 260,
    tallNodes: true,
    nodes: [
      { id: 'guest', kind: 'person', x: 90, y: 150, labelKey: 'b.node.guest', noteKey: 'b.n0', quiet: true },
      { id: 'waiter', kind: 'person', x: 260, y: 150, labelKey: 'b.node.waiter', noteKey: 'b.n1', quiet: true },
      { id: 'chef', kind: 'person', x: 430, y: 150, labelKey: 'b.node.chef', noteKey: 'b.n2', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'pantry', kind: 'box', x: 600, y: 150, labelKey: 'b.node.pantry', noteKey: 'b.n3', stateLabelKeys: { down: 'b.s2' }, quiet: true },
    ],
    connectors: [
      { id: 'guest-waiter', from: 'guest', to: 'waiter' },
      { id: 'waiter-chef', from: 'waiter', to: 'chef' },
      { id: 'chef-pantry', from: 'chef', to: 'pantry' },
    ],
    compact: { width: 360, height: 460, positions: { guest: { x: 90, y: 60 }, waiter: { x: 90, y: 220 }, chef: { x: 90, y: 380 }, pantry: { x: 270, y: 380 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['guest', 'waiter', 'chef'], activeConnectors: ['guest-waiter', 'waiter-chef'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['chef', 'pantry'], activeConnectors: ['chef-pantry'], nodeStates: { pantry: 'down' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['chef', 'waiter'], activeConnectors: ['waiter-chef'], nodeStates: { pantry: 'down', chef: 'degraded' }, nodeNotes: { chef: 'b.n4' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['waiter', 'guest'], activeConnectors: ['guest-waiter'], nodeStates: { pantry: 'down' }, nodeNotes: { waiter: 'b.n5', guest: 'b.n6' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['waiter', 'chef'], nodeNotes: { waiter: 'b.n7', chef: 'b.n7' } },
  ],
};
