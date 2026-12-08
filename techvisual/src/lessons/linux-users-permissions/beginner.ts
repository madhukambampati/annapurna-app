import type { DiagramConfig } from '../../engine';

/**
 * Simple view: an office cabinet with a sign on it, a guard who reads the sign, and people with badges.
 * Strings live in content/linux-users-permissions/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 240,
    tallNodes: true,
    nodes: [
      { id: 'person', kind: 'person', x: 110, y: 120, labelKey: 'b.node.person', noteKey: 'b.n1', quiet: true },
      { id: 'guard', kind: 'checklist', x: 360, y: 120, labelKey: 'b.node.guard', noteKey: 'b.n2', quiet: true },
      { id: 'cabinet', kind: 'box', x: 610, y: 120, labelKey: 'b.node.cabinet', noteKey: 'b.n3', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
    ],
    connectors: [
      { id: 'person-guard', from: 'person', to: 'guard', directed: true },
      { id: 'guard-cabinet', from: 'guard', to: 'cabinet', directed: true },
    ],
    compact: { width: 360, height: 420, positions: { person: { x: 180, y: 70 }, guard: { x: 180, y: 210 }, cabinet: { x: 180, y: 350 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['cabinet'], nodeNotes: { cabinet: 'b.n3' } },
    {
      id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['person', 'guard', 'cabinet'], activeConnectors: ['person-guard', 'guard-cabinet'],
      nodeNotes: { person: 'b.n4', guard: 'b.n5' },
      packets: [{ id: 'p1', connectorId: 'person-guard', direction: 'forward', tone: 'request', labelKey: 'b.p1' }, { id: 'p2', connectorId: 'guard-cabinet', direction: 'forward', tone: 'response', labelKey: 'b.p2' }],
    },
    {
      id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['person', 'guard'], activeConnectors: ['person-guard'],
      nodeNotes: { person: 'b.n6', guard: 'b.n7' },
      packets: [{ id: 'p3', connectorId: 'person-guard', direction: 'forward', tone: 'request', labelKey: 'b.p3' }, { id: 'p4', connectorId: 'person-guard', direction: 'reverse', tone: 'error', labelKey: 'b.p4' }],
    },
    {
      id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['person', 'guard'], activeConnectors: ['person-guard'],
      nodeNotes: { person: 'b.n8', guard: 'b.n9' },
      packets: [{ id: 'p5', connectorId: 'person-guard', direction: 'reverse', tone: 'error', labelKey: 'b.p4' }],
    },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['cabinet'], nodeStates: { cabinet: 'degraded' }, nodeNotes: { cabinet: 'b.n10' } },
  ],
};
