import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a restaurant trying a new recipe on a few tables first.
 * Generated layout; strings live in content/canary-releases/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'diners', kind: 'person', x: 120, y: 200, labelKey: 'b.node.diners', quiet: true },
      { id: 'waiter', kind: 'person', x: 360, y: 200, labelKey: 'b.node.waiter', quiet: true },
      { id: 'old', kind: 'box', x: 600, y: 70, labelKey: 'b.node.old', noteKey: 'b.n1', quiet: true },
      { id: 'new', kind: 'box', x: 600, y: 330, labelKey: 'b.node.new', noteKey: 'b.n2', stateLabelKeys: { degraded: 'b.s1', down: 'b.s2' }, quiet: true },
      { id: 'chef', kind: 'person', x: 360, y: 340, labelKey: 'b.node.chef', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'diners-waiter', from: 'diners', to: 'waiter', directed: true },
      { id: 'waiter-old', from: 'waiter', to: 'old', directed: true },
      { id: 'waiter-new', from: 'waiter', to: 'new', directed: true },
      { id: 'new-chef', from: 'new', to: 'chef', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { diners: { x: 90, y: 70 }, waiter: { x: 90, y: 240 }, old: { x: 270, y: 70 }, new: { x: 270, y: 240 }, chef: { x: 270, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['diners', 'waiter', 'old'], activeConnectors: ['diners-waiter', 'waiter-old'], packets: [{ id: 'p0_0', connectorId: 'diners-waiter', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p0_1', connectorId: 'waiter-old', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['waiter', 'new'], activeConnectors: ['waiter-new'], packets: [{ id: 'p1_0', connectorId: 'waiter-new', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { new: 'b.n4' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['new', 'chef'], activeConnectors: ['new-chef'], packets: [{ id: 'p2_0', connectorId: 'new-chef', direction: 'forward', tone: 'response', labelKey: 'b.p3' }], nodeNotes: { chef: 'b.n5' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['new'], nodeNotes: { new: 'b.n1', old: 'b.n6' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['new', 'chef'], activeConnectors: ['new-chef'], packets: [{ id: 'p4_0', connectorId: 'new-chef', direction: 'forward', tone: 'error', labelKey: 'b.p4' }], nodeStates: { new: 'degraded' }, nodeNotes: { new: 'b.n7', old: 'b.n8', chef: 'b.n9' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['chef', 'waiter', 'old'], activeConnectors: ['waiter-old'], packets: [{ id: 'p5_0', connectorId: 'waiter-old', direction: 'forward', tone: 'request', labelKey: 'b.p5' }], nodeStates: { new: 'down' } },
  ],
};
