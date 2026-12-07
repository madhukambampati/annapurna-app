import type { DiagramConfig } from '../../engine';

/**
 * Simple view: an open-book exam. Tabbing the textbook before the exam is
 * indexing; flipping to the tabbed pages is retrieval; writing the answer
 * with a page number is a grounded, cited answer.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'book', kind: 'book', x: 120, y: 70, labelKey: 'b.node.book', noteKey: 'b.note.edition1', quiet: true, stateLabelKeys: { degraded: 'b.state.oldEdition' } },
      { id: 'tabs', kind: 'checklist', x: 360, y: 70, labelKey: 'b.node.tabs', noteKey: 'b.note.noTabs', quiet: true },
      { id: 'q', kind: 'letter', x: 600, y: 70, labelKey: 'b.node.question', noteKey: 'b.note.leave', quiet: true },
      { id: 'student', kind: 'person', x: 360, y: 320, labelKey: 'b.node.student', noteKey: 'b.note.waiting', quiet: true, stateLabelKeys: { degraded: 'b.state.guessing' } },
      { id: 'answer', kind: 'letter', x: 600, y: 320, labelKey: 'b.node.answer', noteKey: 'b.note.blank', quiet: true, stateLabelKeys: { degraded: 'b.state.made', down: 'b.state.outdated' } },
    ],
    connectors: [
      { id: 'book-tabs', from: 'book', to: 'tabs', labelKey: 'b.conn.before', directed: true },
      { id: 'tabs-student', from: 'tabs', to: 'student', directed: true },
      { id: 'book-student', from: 'book', to: 'student', directed: true },
      { id: 'q-student', from: 'q', to: 'student', directed: true },
      { id: 'student-answer', from: 'student', to: 'answer', directed: true },
    ],
    compact: {
      width: 360,
      height: 520,
      positions: {
        book: { x: 90, y: 70 }, tabs: { x: 270, y: 70 },
        q: { x: 90, y: 260 }, student: { x: 270, y: 260 },
        answer: { x: 270, y: 450 },
      },
    },
  },
  steps: [
    {
      id: 'tab',
      descriptionKey: 'b.step.tab',
      whyKey: 'b.why.tab',
      activeNodes: ['book', 'tabs'],
      activeConnectors: ['book-tabs'],
      packets: [{ id: 't1', connectorId: 'book-tabs', direction: 'forward', labelKey: 'b.packet.topics' }],
      nodeNotes: { tabs: 'b.note.tabbed' },
    },
    {
      id: 'question',
      descriptionKey: 'b.step.question',
      whyKey: 'b.why.question',
      activeNodes: ['q', 'student'],
      activeConnectors: ['q-student'],
      packets: [{ id: 't2', connectorId: 'q-student', direction: 'forward', labelKey: 'b.packet.question' }],
      nodeNotes: { student: 'b.note.thinking' },
    },
    {
      id: 'look',
      descriptionKey: 'b.step.look',
      whyKey: 'b.why.look',
      activeNodes: ['tabs', 'book', 'student'],
      activeConnectors: ['tabs-student', 'book-student'],
      packets: [{ id: 't3', connectorId: 'book-student', direction: 'forward', labelKey: 'b.packet.pages' }],
      nodeNotes: { student: 'b.note.reading' },
    },
    {
      id: 'write',
      descriptionKey: 'b.step.write',
      whyKey: 'b.why.write',
      activeNodes: ['student', 'answer'],
      activeConnectors: ['student-answer'],
      packets: [{ id: 't4', connectorId: 'student-answer', direction: 'forward', tone: 'response', labelKey: 'b.packet.answer' }],
      nodeNotes: { answer: 'b.note.cited' },
    },
    {
      id: 'closed',
      descriptionKey: 'b.step.closed',
      whyKey: 'b.why.closed',
      activeNodes: ['student', 'answer'],
      nodeStates: { student: 'degraded', answer: 'degraded' },
      nodeNotes: { student: 'b.note.noBook', answer: 'b.note.guess' },
      packets: [{ id: 't5', connectorId: 'student-answer', direction: 'forward', tone: 'error', labelKey: 'b.packet.guess' }],
    },
    {
      id: 'old',
      descriptionKey: 'b.step.old',
      whyKey: 'b.why.old',
      activeNodes: ['book', 'answer'],
      nodeStates: { student: 'healthy', book: 'degraded', answer: 'down' },
      nodeNotes: { book: 'b.note.edition0', student: 'b.note.reading', answer: 'b.note.oldNumber' },
    },
  ],
};
