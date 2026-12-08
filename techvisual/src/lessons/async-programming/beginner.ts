import type { DiagramConfig } from '../../engine';

/** Simple view: one cook keeps busy while the pasta boils. Strings under b.* in content/async-programming/en.json. */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 780,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'pot', kind: 'box', x: 100, y: 80, labelKey: 'b.node.pot', noteKey: 'b.n0', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'salad', kind: 'box', x: 100, y: 300, labelKey: 'b.node.salad', noteKey: 'b.n0', quiet: true },
      { id: 'cook', kind: 'person', x: 380, y: 190, labelKey: 'b.node.cook', noteKey: 'b.n1', stateLabelKeys: { down: 'b.s2' }, quiet: true },
      { id: 'timer', kind: 'box', x: 660, y: 190, labelKey: 'b.node.timer', noteKey: 'b.n2', quiet: true },
    ],
    connectors: [
      { id: 'pot-cook', from: 'pot', to: 'cook' },
      { id: 'salad-cook', from: 'salad', to: 'cook' },
      { id: 'cook-timer', from: 'cook', to: 'timer' },
    ],
    compact: { width: 360, height: 520, positions: { pot: { x: 90, y: 60 }, salad: { x: 270, y: 60 }, cook: { x: 180, y: 250 }, timer: { x: 180, y: 440 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['cook', 'pot', 'timer'], activeConnectors: ['pot-cook', 'cook-timer'], nodeStates: { pot: 'degraded' }, nodeNotes: { timer: 'b.n3' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['cook', 'salad'], activeConnectors: ['salad-cook'], nodeStates: { pot: 'degraded' }, nodeNotes: { salad: 'b.n4' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['timer', 'cook', 'pot'], activeConnectors: ['cook-timer', 'pot-cook'], nodeNotes: { timer: 'b.n5', pot: 'b.n6', salad: 'b.n4' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['cook', 'pot'], activeConnectors: ['pot-cook'], nodeStates: { cook: 'down' }, nodeNotes: { cook: 'b.n7' } },
  ],
};
