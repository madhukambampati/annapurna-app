import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a shift manager who keeps the number of waiters on the floor
 * equal to the staffing sheet. Strings live in content/pods-deployments/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'sheet', kind: 'checklist', x: 120, y: 120, labelKey: 'b.node.sheet', noteKey: 'b.n1', quiet: true },
      { id: 'mgr', kind: 'person', x: 360, y: 120, labelKey: 'b.node.mgr', noteKey: 'b.n6', quiet: true },
      { id: 'floor', kind: 'box', x: 600, y: 120, labelKey: 'b.node.floor', noteKey: 'b.n0', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
    ],
    connectors: [
      { id: 'sheet-mgr', from: 'sheet', to: 'mgr', directed: true },
      { id: 'mgr-floor', from: 'mgr', to: 'floor', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { sheet: { x: 90, y: 70 }, mgr: { x: 270, y: 70 }, floor: { x: 270, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['sheet', 'mgr'], activeConnectors: ['sheet-mgr'], packets: [{ id: 'p0', connectorId: 'sheet-mgr', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['mgr', 'floor'], activeConnectors: ['mgr-floor'], packets: [{ id: 'p1', connectorId: 'mgr-floor', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { floor: 'b.n2' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['floor'], nodeStates: { floor: 'degraded' }, nodeNotes: { floor: 'b.n3' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['sheet', 'mgr', 'floor'], nodeNotes: { mgr: 'b.n4' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['mgr', 'floor'], activeConnectors: ['mgr-floor'], packets: [{ id: 'p4', connectorId: 'mgr-floor', direction: 'forward', tone: 'request', labelKey: 'b.p3' }], nodeStates: { floor: 'healthy' }, nodeNotes: { floor: 'b.n2' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['sheet', 'mgr'], activeConnectors: ['sheet-mgr'], packets: [{ id: 'p5', connectorId: 'sheet-mgr', direction: 'forward', tone: 'request', labelKey: 'b.p4' }], nodeNotes: { sheet: 'b.n5' } },
  ],
};
