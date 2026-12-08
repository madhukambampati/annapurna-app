import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'student', kind: 'person', x: 100, y: 190, labelKey: 'b.node.student', noteKey: 'b.note.student', quiet: true },
      { id: 'exam', kind: 'letter', x: 400, y: 70, labelKey: 'b.node.exam', noteKey: 'b.note.exam', quiet: true },
      { id: 'summary', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.summary', noteKey: 'b.note.summary', quiet: true },
      { id: 'head', kind: 'person', x: 700, y: 190, labelKey: 'b.node.head', noteKey: 'b.note.head', quiet: true },
    ],
    connectors: [
      { id: 'student-exam', from: 'student', to: 'exam' },
      { id: 'student-summary', from: 'student', to: 'summary' },
      { id: 'exam-head', from: 'exam', to: 'head' },
      { id: 'summary-head', from: 'summary', to: 'head' },
    ],
    compact: { width: 360, height: 540, positions: { student: { x: 180, y: 60 }, exam: { x: 90, y: 260 }, summary: { x: 270, y: 260 }, head: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["student", "exam"], activeConnectors: ["student-exam"], nodeNotes: { exam: 'b.n.s0.exam' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["student", "summary"], activeConnectors: ["student-summary"], nodeNotes: { student: 'b.n.s1.student' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["exam", "head"], activeConnectors: ["exam-head"], nodeNotes: { head: 'b.n.s2.head' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["summary", "head"], activeConnectors: ["summary-head"], nodeNotes: { summary: 'b.n.s3.summary' } },
  ],
};
