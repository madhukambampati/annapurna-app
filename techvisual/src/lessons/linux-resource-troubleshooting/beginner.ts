import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a slow kitchen. Is the cook overwhelmed, the counter full, or the pantry stuffed?
 * Strings live in content/linux-resource-troubleshooting/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'cook', kind: 'person', x: 110, y: 120, labelKey: 'b.node.cook', noteKey: 'b.n1', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'counter', kind: 'box', x: 360, y: 120, labelKey: 'b.node.counter', noteKey: 'b.n2', stateLabelKeys: { degraded: 'b.s2' }, quiet: true },
      { id: 'pantry', kind: 'box', x: 610, y: 120, labelKey: 'b.node.pantry', noteKey: 'b.n3', stateLabelKeys: { degraded: 'b.s3' }, quiet: true },
    ],
    connectors: [
      { id: 'cook-counter', from: 'cook', to: 'counter' },
      { id: 'counter-pantry', from: 'counter', to: 'pantry' },
    ],
    compact: { width: 360, height: 420, positions: { cook: { x: 180, y: 70 }, counter: { x: 180, y: 210 }, pantry: { x: 180, y: 350 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['cook', 'counter', 'pantry'], activeConnectors: ['cook-counter', 'counter-pantry'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['cook'], nodeStates: { cook: 'degraded' }, nodeNotes: { cook: 'b.n4' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['counter'], nodeNotes: { counter: 'b.n5' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['pantry'], nodeStates: { pantry: 'degraded' }, nodeNotes: { pantry: 'b.n6' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['pantry'], nodeNotes: { pantry: 'b.n7' } },
  ],
};
