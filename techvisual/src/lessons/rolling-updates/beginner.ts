import type { DiagramConfig } from '../../engine';

/**
 * Simple view: changing the tyres on a bus fleet without stopping the service.
 * Generated layout; strings live in content/rolling-updates/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'old', kind: 'box', x: 120, y: 70, labelKey: 'b.node.old', noteKey: 'b.n1', quiet: true },
      { id: 'pass', kind: 'person', x: 600, y: 200, labelKey: 'b.node.pass', noteKey: 'b.n2', quiet: true },
      { id: 'new', kind: 'box', x: 120, y: 330, labelKey: 'b.node.new', noteKey: 'b.n3', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
    ],
    connectors: [
      { id: 'old-pass', from: 'old', to: 'pass', directed: true },
      { id: 'new-pass', from: 'new', to: 'pass', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { old: { x: 90, y: 70 }, pass: { x: 270, y: 240 }, new: { x: 90, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['old', 'pass'], activeConnectors: ['old-pass'], packets: [{ id: 'p0_0', connectorId: 'old-pass', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['new'], activeConnectors: ['new-pass'], packets: [{ id: 'p1_0', connectorId: 'new-pass', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { new: 'b.n4' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['old'], nodeNotes: { old: 'b.n5' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['old', 'new'], nodeNotes: { old: 'b.n6', new: 'b.n1' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['new'], nodeStates: { new: 'degraded' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['old', 'new', 'pass'], activeConnectors: ['old-pass'], packets: [{ id: 'p5_0', connectorId: 'old-pass', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { old: 'b.n1', new: 'b.n3' } },
  ],
};
