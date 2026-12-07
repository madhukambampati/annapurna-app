import type { DiagramConfig } from '../../engine';

/**
 * Simple view: an obliging bank clerk with limited authority.
 * Generated layout; strings live in content/ai-guardrails/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'cust', kind: 'person', x: 120, y: 70, labelKey: 'b.node.cust', quiet: true },
      { id: 'check', kind: 'checklist', x: 360, y: 70, labelKey: 'b.node.check', quiet: true },
      { id: 'clerk', kind: 'person', x: 600, y: 70, labelKey: 'b.node.clerk', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'boss', kind: 'person', x: 600, y: 320, labelKey: 'b.node.boss', quiet: true },
      { id: 'papers', kind: 'letter', x: 360, y: 320, labelKey: 'b.node.papers', noteKey: 'b.n1', stateLabelKeys: { degraded: 'b.s2' }, quiet: true },
    ],
    connectors: [
      { id: 'cust-check', from: 'cust', to: 'check', directed: true },
      { id: 'check-clerk', from: 'check', to: 'clerk', directed: true },
      { id: 'clerk-boss', from: 'clerk', to: 'boss', directed: true },
      { id: 'papers-clerk', from: 'papers', to: 'clerk', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { cust: { x: 90, y: 70 }, check: { x: 270, y: 70 }, clerk: { x: 270, y: 240 }, boss: { x: 90, y: 240 }, papers: { x: 90, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['cust', 'check'], activeConnectors: ['cust-check'], packets: [{ id: 'p0_0', connectorId: 'cust-check', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['check', 'clerk'], activeConnectors: ['check-clerk'], packets: [{ id: 'p1_0', connectorId: 'check-clerk', direction: 'forward', tone: 'request', labelKey: 'b.p1' }], nodeNotes: { check: 'b.n2' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['papers', 'clerk'], activeConnectors: ['papers-clerk'], packets: [{ id: 'p2_0', connectorId: 'papers-clerk', direction: 'forward', tone: 'error', labelKey: 'b.p2' }], nodeStates: { papers: 'degraded' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['clerk'], nodeStates: { clerk: 'degraded' }, nodeNotes: { clerk: 'b.n3' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['clerk', 'boss'], activeConnectors: ['clerk-boss'], packets: [{ id: 'p4_0', connectorId: 'clerk-boss', direction: 'forward', tone: 'request', labelKey: 'b.p3' }], nodeNotes: { boss: 'b.n4' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['clerk', 'cust'], nodeStates: { clerk: 'healthy' }, nodeNotes: { clerk: 'b.n5' } },
  ],
};
