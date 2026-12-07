import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a pile of canteen plates and a line at a ticket counter.
 * Generated layout; strings live in content/stack-and-queue/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'wash', kind: 'person', x: 120, y: 70, labelKey: 'b.node.wash', quiet: true },
      { id: 'pile', kind: 'box', x: 360, y: 70, labelKey: 'b.node.pile', noteKey: 'b.n1', quiet: true },
      { id: 'diner', kind: 'person', x: 600, y: 70, labelKey: 'b.node.diner', quiet: true },
      { id: 'arr', kind: 'person', x: 120, y: 320, labelKey: 'b.node.arr', noteKey: 'b.n2', quiet: true },
      { id: 'line', kind: 'box', x: 360, y: 320, labelKey: 'b.node.line', noteKey: 'b.n3', quiet: true },
      { id: 'desk', kind: 'person', x: 600, y: 320, labelKey: 'b.node.desk', quiet: true },
    ],
    connectors: [
      { id: 'wash-pile', from: 'wash', to: 'pile', directed: true },
      { id: 'pile-diner', from: 'pile', to: 'diner', directed: true },
      { id: 'arr-line', from: 'arr', to: 'line', directed: true },
      { id: 'line-desk', from: 'line', to: 'desk', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { wash: { x: 90, y: 70 }, pile: { x: 270, y: 70 }, diner: { x: 270, y: 240 }, arr: { x: 90, y: 240 }, line: { x: 90, y: 410 }, desk: { x: 270, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['wash', 'pile'], activeConnectors: ['wash-pile'], packets: [{ id: 'p0_0', connectorId: 'wash-pile', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { pile: 'b.n4' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['pile', 'diner'], activeConnectors: ['pile-diner'], packets: [{ id: 'p1_0', connectorId: 'pile-diner', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { pile: 'b.n1' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['arr', 'line'], activeConnectors: ['arr-line'], packets: [{ id: 'p2_0', connectorId: 'arr-line', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { line: 'b.n5' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['line', 'desk'], activeConnectors: ['line-desk'], packets: [{ id: 'p3_0', connectorId: 'line-desk', direction: 'forward', tone: 'request', labelKey: 'b.p3' }], nodeNotes: { line: 'b.n6' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['pile', 'line'] },
  ],
};
