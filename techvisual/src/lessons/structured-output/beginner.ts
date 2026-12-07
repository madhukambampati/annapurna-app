import type { DiagramConfig } from '../../engine';

/**
 * Simple view: an assistant filling in a form with an example and clear rules.
 * Generated layout; strings live in content/structured-output/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'invoice', kind: 'file', x: 120, y: 70, labelKey: 'b.node.invoice', quiet: true },
      { id: 'asst', kind: 'person', x: 360, y: 70, labelKey: 'b.node.asst', noteKey: 'b.n1', quiet: true },
      { id: 'form', kind: 'checklist', x: 360, y: 320, labelKey: 'b.node.form', quiet: true },
      { id: 'checker', kind: 'person', x: 600, y: 70, labelKey: 'b.node.checker', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'sheet', kind: 'file', x: 600, y: 320, labelKey: 'b.node.sheet', noteKey: 'b.n2', quiet: true },
    ],
    connectors: [
      { id: 'invoice-asst', from: 'invoice', to: 'asst', directed: true },
      { id: 'form-asst', from: 'form', to: 'asst', directed: true },
      { id: 'asst-checker', from: 'asst', to: 'checker', directed: true },
      { id: 'checker-sheet', from: 'checker', to: 'sheet', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { invoice: { x: 90, y: 70 }, asst: { x: 270, y: 70 }, form: { x: 90, y: 240 }, checker: { x: 270, y: 240 }, sheet: { x: 270, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['asst'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['form', 'asst'], activeConnectors: ['form-asst'], packets: [{ id: 'p1_0', connectorId: 'form-asst', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { asst: 'b.n3' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['invoice', 'asst'], activeConnectors: ['invoice-asst'], packets: [{ id: 'p2_0', connectorId: 'invoice-asst', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { asst: 'b.n4' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['asst', 'checker'], activeConnectors: ['asst-checker'], packets: [{ id: 'p3_0', connectorId: 'asst-checker', direction: 'forward', tone: 'request', labelKey: 'b.p3' }], nodeStates: { checker: 'degraded' }, nodeNotes: { checker: 'b.n5' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['checker', 'asst'], activeConnectors: ['asst-checker'], packets: [{ id: 'p4_0', connectorId: 'asst-checker', direction: 'reverse', tone: 'error', labelKey: 'b.p4' }], nodeStates: { checker: 'healthy' }, nodeNotes: { checker: 'b.n6' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['checker', 'sheet'], activeConnectors: ['checker-sheet'], packets: [{ id: 'p5_0', connectorId: 'checker-sheet', direction: 'forward', tone: 'request', labelKey: 'b.p5' }], nodeNotes: { sheet: 'b.n7' } },
  ],
};
