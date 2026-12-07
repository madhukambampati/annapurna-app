import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a library desk with short, standard replies.
 * Generated layout; strings live in content/http-methods-status-codes/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'reader', kind: 'person', x: 120, y: 200, labelKey: 'b.node.reader', quiet: true },
      { id: 'lib', kind: 'person', x: 360, y: 200, labelKey: 'b.node.lib', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'shelf', kind: 'book', x: 600, y: 200, labelKey: 'b.node.shelf', noteKey: 'b.n1', quiet: true },
    ],
    connectors: [
      { id: 'reader-lib', from: 'reader', to: 'lib', directed: true },
      { id: 'lib-shelf', from: 'lib', to: 'shelf', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { reader: { x: 90, y: 70 }, lib: { x: 270, y: 70 }, shelf: { x: 270, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['reader', 'lib'], activeConnectors: ['reader-lib'], packets: [{ id: 'p0_0', connectorId: 'reader-lib', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['lib', 'shelf'], activeConnectors: ['reader-lib'], packets: [{ id: 'p1_0', connectorId: 'reader-lib', direction: 'reverse', tone: 'response', labelKey: 'b.p2' }], nodeNotes: { lib: 'b.n2' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['reader', 'lib'], activeConnectors: ['reader-lib'], packets: [{ id: 'p2_0', connectorId: 'reader-lib', direction: 'reverse', tone: 'error', labelKey: 'b.p3' }], nodeNotes: { lib: 'b.n3' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['reader', 'lib'], activeConnectors: ['reader-lib'], packets: [{ id: 'p3_0', connectorId: 'reader-lib', direction: 'forward', tone: 'request', labelKey: 'b.p4' }], nodeNotes: { lib: 'b.n4' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['lib', 'shelf'], activeConnectors: ['lib-shelf'], packets: [{ id: 'p4_0', connectorId: 'lib-shelf', direction: 'forward', tone: 'request', labelKey: 'b.p5' }], nodeNotes: { lib: 'b.n5', shelf: 'b.n6' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['lib'], nodeStates: { lib: 'degraded' }, nodeNotes: { lib: 'b.n7' } },
  ],
};
