import type { DiagramConfig } from '../../engine';

/**
 * Simple view: marking an exam with a marking scheme and spot checks.
 * Generated layout; strings live in content/llm-evaluation/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'paper', kind: 'file', x: 120, y: 70, labelKey: 'b.node.paper', noteKey: 'b.n1', quiet: true },
      { id: 'student', kind: 'person', x: 360, y: 70, labelKey: 'b.node.student', noteKey: 'b.n2', quiet: true },
      { id: 'ta', kind: 'person', x: 600, y: 70, labelKey: 'b.node.ta', quiet: true },
      { id: 'grade', kind: 'checklist', x: 600, y: 320, labelKey: 'b.node.grade', stateLabelKeys: { degraded: 'b.s1' }, quiet: true },
      { id: 'prof', kind: 'person', x: 360, y: 320, labelKey: 'b.node.prof', quiet: true },
    ],
    connectors: [
      { id: 'paper-student', from: 'paper', to: 'student', directed: true },
      { id: 'student-ta', from: 'student', to: 'ta', directed: true },
      { id: 'ta-grade', from: 'ta', to: 'grade', directed: true },
      { id: 'prof-ta', from: 'prof', to: 'ta', directed: true },
    ],
    compact: { width: 360, height: 480, positions: { paper: { x: 90, y: 70 }, student: { x: 270, y: 70 }, ta: { x: 270, y: 240 }, grade: { x: 90, y: 240 }, prof: { x: 90, y: 410 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['paper'] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['paper', 'student'], activeConnectors: ['paper-student'], packets: [{ id: 'p1_0', connectorId: 'paper-student', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['student', 'ta'], activeConnectors: ['student-ta'], packets: [{ id: 'p2_0', connectorId: 'student-ta', direction: 'forward', tone: 'request', labelKey: 'b.p2' }], nodeNotes: { ta: 'b.n3' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['prof', 'ta'], activeConnectors: ['prof-ta'], packets: [{ id: 'p3_0', connectorId: 'prof-ta', direction: 'forward', tone: 'request', labelKey: 'b.p3' }], nodeNotes: { prof: 'b.n4' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['ta', 'grade'], activeConnectors: ['ta-grade'], packets: [{ id: 'p4_0', connectorId: 'ta-grade', direction: 'forward', tone: 'request', labelKey: 'b.p4' }], nodeStates: { grade: 'degraded' }, nodeNotes: { grade: 'b.n5' } },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['grade'], nodeNotes: { grade: 'b.n6' } },
  ],
};
