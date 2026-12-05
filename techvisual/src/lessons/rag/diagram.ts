import type { DiagramConfig } from '../../engine';

/**
 * Retrieval-augmented generation: documents are chunked and embedded ahead
 * of time; at question time the closest chunks are found and pasted into the
 * prompt, so the model answers from them and can cite them.
 */
export const diagram: DiagramConfig = {
  scene: {
    width: 720,
    height: 420,
    tallNodes: true,
    nodes: [
      { id: 'user', kind: 'client', x: 100, y: 90, labelKey: 'node.user', noteKey: 'note.idle', stateLabelKeys: { healthy: 'state.ready' } },
      { id: 'embed', kind: 'function', x: 360, y: 90, labelKey: 'node.embed', noteKey: 'note.idle', stateLabelKeys: { healthy: 'state.ready' } },
      { id: 'db', kind: 'database', x: 620, y: 90, labelKey: 'node.db', noteKey: 'note.dbCount', stateLabelKeys: { healthy: 'state.ready' } },
      { id: 'chunks', kind: 'file', x: 620, y: 330, labelKey: 'node.chunks', noteKey: 'note.idle', stateLabelKeys: { healthy: 'state.ready' } },
      { id: 'llm', kind: 'model', x: 360, y: 330, labelKey: 'node.llm', noteKey: 'note.idle', stateLabelKeys: { healthy: 'state.ready', degraded: 'state.guessing' } },
      { id: 'answer', kind: 'file', x: 100, y: 330, labelKey: 'node.answer', noteKey: 'note.idle', stateLabelKeys: { healthy: 'state.grounded', degraded: 'state.madeUp' } },
    ],
    connectors: [
      { id: 'user-embed', from: 'user', to: 'embed', directed: true },
      { id: 'embed-db', from: 'embed', to: 'db', directed: true },
      { id: 'db-chunks', from: 'db', to: 'chunks', directed: true },
      { id: 'chunks-llm', from: 'chunks', to: 'llm', directed: true },
      { id: 'user-llm', from: 'user', to: 'llm', directed: true },
      { id: 'llm-answer', from: 'llm', to: 'answer', directed: true },
    ],
    compact: {
      width: 360,
      height: 600,
      positions: {
        user: { x: 90, y: 70 },
        embed: { x: 270, y: 70 },
        db: { x: 270, y: 300 },
        chunks: { x: 270, y: 530 },
        llm: { x: 90, y: 300 },
        answer: { x: 90, y: 530 },
      },
    },
  },
  steps: [
    { id: 'index', descriptionKey: 'step.index', activeNodes: ['db'], nodeNotes: { db: 'note.dbIndexed' } },
    { id: 'ask', descriptionKey: 'step.ask', activeNodes: ['user'], nodeNotes: { user: 'note.question' } },
    {
      id: 'embed',
      descriptionKey: 'step.embed',
      activeNodes: ['embed'],
      nodeNotes: { user: 'note.question', embed: 'note.vector' },
      packets: [{ id: 'r1', connectorId: 'user-embed', direction: 'forward', labelKey: 'packet.question' }],
    },
    {
      id: 'search',
      descriptionKey: 'step.search',
      activeNodes: ['db'],
      nodeNotes: { embed: 'note.vector', db: 'note.searching' },
      packets: [{ id: 'r2', connectorId: 'embed-db', direction: 'forward', labelKey: 'packet.vector' }],
    },
    {
      id: 'retrieve',
      descriptionKey: 'step.retrieve',
      activeNodes: ['chunks'],
      nodeNotes: { db: 'note.searching', chunks: 'note.top' },
      packets: [{ id: 'r3', connectorId: 'db-chunks', direction: 'forward', labelKey: 'packet.top3' }],
    },
    {
      id: 'augment',
      descriptionKey: 'step.augment',
      activeNodes: ['llm'],
      nodeNotes: { chunks: 'note.top', llm: 'note.prompt' },
      packets: [
        { id: 'r4', connectorId: 'chunks-llm', direction: 'forward', labelKey: 'packet.chunks' },
        { id: 'r5', connectorId: 'user-llm', direction: 'forward', labelKey: 'packet.question' },
      ],
    },
    {
      id: 'answer',
      descriptionKey: 'step.answer',
      activeNodes: ['answer'],
      nodeNotes: { llm: 'note.prompt', answer: 'note.grounded' },
      packets: [{ id: 'r6', connectorId: 'llm-answer', direction: 'forward', tone: 'response', labelKey: 'packet.answer' }],
    },
    {
      id: 'noRag',
      descriptionKey: 'step.noRag',
      activeNodes: ['llm', 'answer'],
      activeConnectors: ['user-llm'],
      nodeStates: { llm: 'degraded', answer: 'degraded' },
      nodeNotes: { llm: 'note.memory', answer: 'note.guess', chunks: 'note.unused', embed: 'note.unused', db: 'note.unused' },
      packets: [{ id: 'r7', connectorId: 'llm-answer', direction: 'forward', tone: 'error', labelKey: 'packet.guess' }],
    },
  ],
};
