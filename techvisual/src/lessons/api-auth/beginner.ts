import type { DiagramConfig } from '../../engine';

/** Simple view: a hotel key card. Strings under b.* in content/api-auth/en.json. */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 760,
    height: 300,
    tallNodes: true,
    nodes: [
      { id: 'guest', kind: 'person', x: 100, y: 210, labelKey: 'b.node.guest', noteKey: 'b.n0', quiet: true },
      { id: 'reception', kind: 'person', x: 380, y: 60, labelKey: 'b.node.reception', noteKey: 'b.n1', quiet: true },
      { id: 'door', kind: 'box', x: 660, y: 210, labelKey: 'b.node.door', noteKey: 'b.n2', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
    ],
    connectors: [
      { id: 'guest-reception', from: 'guest', to: 'reception' },
      { id: 'guest-door', from: 'guest', to: 'door' },
    ],
    compact: { width: 360, height: 460, positions: { guest: { x: 90, y: 70 }, reception: { x: 270, y: 200 }, door: { x: 90, y: 390 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['guest', 'reception'], activeConnectors: ['guest-reception'], nodeNotes: { reception: 'b.n3' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['guest', 'reception'], activeConnectors: ['guest-reception'], nodeNotes: { guest: 'b.n4' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['guest', 'door'], activeConnectors: ['guest-door'], nodeNotes: { door: 'b.n5', guest: 'b.n4' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['guest', 'door'], activeConnectors: ['guest-door'], nodeStates: { door: 'degraded' }, nodeNotes: { guest: 'b.n6' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['guest', 'reception'], activeConnectors: ['guest-reception'], nodeNotes: { guest: 'b.n7' } },
  ],
};
