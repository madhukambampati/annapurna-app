import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a treasure hunt where each clue points to the next.
 * Generated layout; strings live in content/linked-list/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'start', kind: 'letter', x: 120, y: 70, labelKey: 'b.node.start', noteKey: 'b.n1', quiet: true },
      { id: 'c1', kind: 'letter', x: 360, y: 70, labelKey: 'b.node.c1', quiet: true },
      { id: 'c2', kind: 'letter', x: 600, y: 70, labelKey: 'b.node.c2', quiet: true },
      { id: 'c3', kind: 'letter', x: 600, y: 320, labelKey: 'b.node.c3', noteKey: 'b.n2', quiet: true },
      { id: 'cn', kind: 'letter', x: 360, y: 320, labelKey: 'b.node.cn', noteKey: 'b.n3', hidden: true, quiet: true },
    ],
    connectors: [
      { id: 'start-c1', from: 'start', to: 'c1', directed: true },
      { id: 'c1-c2', from: 'c1', to: 'c2', directed: true },
      { id: 'c2-c3', from: 'c2', to: 'c3', directed: true },
      { id: 'c1-cn', from: 'c1', to: 'cn', directed: true, hidden: true },
      { id: 'cn-c2', from: 'cn', to: 'c2', directed: true, hidden: true },
    ],
    compact: { width: 360, height: 650, positions: { start: { x: 90, y: 70 }, c1: { x: 90, y: 240 }, c2: { x: 90, y: 410 }, c3: { x: 270, y: 580 }, cn: { x: 270, y: 325 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['start'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['c1', 'c2', 'c3'], activeConnectors: ['start-c1', 'c1-c2', 'c2-c3'], packets: [{ id: 'p1_0', connectorId: 'start-c1', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p1_1', connectorId: 'c1-c2', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p1_2', connectorId: 'c2-c3', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['cn'], nodeVisibility: { cn: true } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['cn', 'c2'], activeConnectors: ['cn-c2'], packets: [{ id: 'p3_0', connectorId: 'cn-c2', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], connectorVisibility: { 'cn-c2': true } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['c1', 'cn'], activeConnectors: ['c1-cn'], packets: [{ id: 'p4_0', connectorId: 'c1-cn', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], connectorVisibility: { 'c1-c2': false, 'c1-cn': true } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['start', 'c1', 'cn', 'c2', 'c3'] },
  ],
};
