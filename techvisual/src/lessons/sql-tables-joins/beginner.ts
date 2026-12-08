import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a class register, a pile of homework sheets marked with roll
 * numbers, and a marks list made by matching them.
 * Strings live in content/sql-tables-joins/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 260,
    tallNodes: true,
    nodes: [
      { id: 'register', kind: 'book', x: 110, y: 60, labelKey: 'b.node.register', noteKey: 'b.n1', quiet: true },
      { id: 'sheets', kind: 'letter', x: 110, y: 195, labelKey: 'b.node.sheets', noteKey: 'b.n2', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'you', kind: 'person', x: 360, y: 128, labelKey: 'b.node.you', noteKey: 'b.n3', quiet: true },
      { id: 'list', kind: 'checklist', x: 610, y: 128, labelKey: 'b.node.list', noteKey: 'b.n4', hidden: true, quiet: true },
    ],
    connectors: [
      { id: 'register-you', from: 'register', to: 'you', directed: true },
      { id: 'sheets-you', from: 'sheets', to: 'you', directed: true },
      { id: 'you-list', from: 'you', to: 'list', directed: true },
    ],
    compact: { width: 360, height: 450, positions: { register: { x: 90, y: 70 }, sheets: { x: 270, y: 70 }, you: { x: 180, y: 220 }, list: { x: 180, y: 380 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['register'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['sheets', 'register'] },
    {
      id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['register', 'sheets', 'you', 'list'], activeConnectors: ['register-you', 'sheets-you', 'you-list'],
      nodeVisibility: { list: true },
      packets: [
        { id: 'p1', connectorId: 'register-you', direction: 'forward', tone: 'request', labelKey: 'b.p1' },
        { id: 'p2', connectorId: 'sheets-you', direction: 'forward', tone: 'request', labelKey: 'b.p2' },
        { id: 'p3', connectorId: 'you-list', direction: 'forward', tone: 'response', labelKey: 'b.p3' },
      ],
    },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['list'], nodeNotes: { list: 'b.n5' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['sheets', 'register'], nodeStates: { sheets: 'degraded' }, nodeNotes: { sheets: 'b.n6' } },
  ],
};
