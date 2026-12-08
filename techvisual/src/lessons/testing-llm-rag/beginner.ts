import type { DiagramConfig } from '../../engine';

/** Simple view: marking an open-book exam. Strings under b.* in content/testing-llm-rag/en.json. */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 760,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'paper', kind: 'file', x: 90, y: 200, labelKey: 'b.node.paper', noteKey: 'b.n0', quiet: true },
      { id: 'student', kind: 'person', x: 260, y: 200, labelKey: 'b.node.student', noteKey: 'b.n1', quiet: true },
      { id: 'marker', kind: 'checklist', x: 450, y: 200, labelKey: 'b.node.marker', noteKey: 'b.n2', quiet: true },
      { id: 'second', kind: 'person', x: 660, y: 80, labelKey: 'b.node.second', noteKey: 'b.n3', quiet: true },
      { id: 'report', kind: 'book', x: 660, y: 320, labelKey: 'b.node.report', noteKey: 'b.n4', quiet: true },
    ],
    connectors: [
      { id: 'paper-student', from: 'paper', to: 'student' },
      { id: 'student-marker', from: 'student', to: 'marker' },
      { id: 'marker-second', from: 'marker', to: 'second' },
      { id: 'marker-report', from: 'marker', to: 'report' },
    ],
    compact: { width: 360, height: 540, positions: { paper: { x: 90, y: 60 }, student: { x: 90, y: 220 }, marker: { x: 90, y: 380 }, second: { x: 270, y: 300 }, report: { x: 270, y: 470 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['paper'], nodeNotes: { paper: 'b.n5' } },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['paper', 'student'], activeConnectors: ['paper-student'] },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['student', 'marker'], activeConnectors: ['student-marker'], nodeNotes: { marker: 'b.n6' } },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['marker', 'second'], activeConnectors: ['marker-second'], nodeNotes: { second: 'b.n7' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['marker', 'report'], activeConnectors: ['marker-report'], nodeNotes: { report: 'b.n8' } },
  ],
};
