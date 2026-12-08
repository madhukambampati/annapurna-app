import type { DiagramConfig } from '../../engine';


export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'papers', kind: 'book', x: 100, y: 190, labelKey: 'b.node.papers', noteKey: 'b.note.papers', quiet: true },
      { id: 'practice', kind: 'person', x: 400, y: 70, labelKey: 'b.node.practice', noteKey: 'b.note.practice', quiet: true },
      { id: 'mock', kind: 'checklist', x: 400, y: 310, labelKey: 'b.node.mock', noteKey: 'b.note.mock', quiet: true },
      { id: 'exam', kind: 'letter', x: 700, y: 190, labelKey: 'b.node.exam', noteKey: 'b.note.exam', quiet: true },
    ],
    connectors: [
      { id: 'papers-practice', from: 'papers', to: 'practice' },
      { id: 'papers-mock', from: 'papers', to: 'mock' },
      { id: 'practice-exam', from: 'practice', to: 'exam' },
      { id: 'mock-exam', from: 'mock', to: 'exam' },
    ],
    compact: { width: 360, height: 540, positions: { papers: { x: 180, y: 60 }, practice: { x: 90, y: 260 }, mock: { x: 270, y: 260 }, exam: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.s0', whyKey: 'b.why.s0', activeNodes: ["papers", "practice"], activeConnectors: ["papers-practice"], nodeNotes: { practice: 'b.n.s0.practice' } },
    { id: 's1', descriptionKey: 'b.step.s1', whyKey: 'b.why.s1', activeNodes: ["papers", "mock"], activeConnectors: ["papers-mock"], nodeNotes: { mock: 'b.n.s1.mock' } },
    { id: 's2', descriptionKey: 'b.step.s2', whyKey: 'b.why.s2', activeNodes: ["practice", "exam"], activeConnectors: ["practice-exam"], nodeNotes: { exam: 'b.n.s2.exam' } },
    { id: 's3', descriptionKey: 'b.step.s3', whyKey: 'b.why.s3', activeNodes: ["mock", "exam"], activeConnectors: ["mock-exam"], nodeNotes: { exam: 'b.n.s3.exam' } },
  ],
};
