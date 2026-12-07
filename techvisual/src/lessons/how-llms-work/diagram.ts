import type { DiagramConfig } from '../../engine';

/**
 * One trip round the generation loop: text becomes tokens, the model scores
 * every possible next token, the sampler picks one, it is appended and the
 * whole sequence goes round again until an end token.
 */
export const diagram: DiagramConfig = {
  scene: {
    width: 720,
    height: 420,
    tallNodes: true,
    nodes: [
      { id: 'prompt', kind: 'file', x: 100, y: 90, labelKey: 'node.prompt', noteKey: 'note.promptText', stateLabelKeys: { healthy: 'state.text' } },
      { id: 'tokenizer', kind: 'function', x: 360, y: 90, labelKey: 'node.tokenizer', noteKey: 'note.waiting', stateLabelKeys: { healthy: 'state.step' } },
      { id: 'model', kind: 'model', x: 620, y: 90, labelKey: 'node.model', noteKey: 'note.waiting', stateLabelKeys: { healthy: 'state.step', degraded: 'state.done' } },
      { id: 'probs', kind: 'slot', x: 620, y: 330, labelKey: 'node.probs', noteKey: 'note.waiting', stateLabelKeys: { healthy: 'state.scores' } },
      { id: 'sampler', kind: 'function', x: 360, y: 330, labelKey: 'node.sampler', noteKey: 'note.temp', stateLabelKeys: { healthy: 'state.step' } },
      { id: 'output', kind: 'file', x: 100, y: 330, labelKey: 'node.output', noteKey: 'note.promptText', stateLabelKeys: { healthy: 'state.text' } },
    ],
    connectors: [
      { id: 'prompt-tokenizer', from: 'prompt', to: 'tokenizer', directed: true },
      { id: 'tokenizer-model', from: 'tokenizer', to: 'model', directed: true },
      { id: 'model-probs', from: 'model', to: 'probs', directed: true },
      { id: 'probs-sampler', from: 'probs', to: 'sampler', directed: true },
      { id: 'sampler-output', from: 'sampler', to: 'output', directed: true },
      { id: 'output-tokenizer', from: 'output', to: 'tokenizer', directed: true, labelKey: 'conn.loop' },
    ],
    compact: {
      width: 360,
      height: 600,
      positions: {
        prompt: { x: 90, y: 70 },
        tokenizer: { x: 270, y: 70 },
        model: { x: 270, y: 300 },
        probs: { x: 270, y: 530 },
        sampler: { x: 90, y: 530 },
        output: { x: 90, y: 300 },
      },
    },
  },
  steps: [
    { id: 'prompt', descriptionKey: 'step.prompt', whyKey: 'why.prompt', activeNodes: ['prompt'] },
    {
      id: 'tokenize',
      descriptionKey: 'step.tokenize', whyKey: 'why.tokenize',
      activeNodes: ['tokenizer'],
      nodeNotes: { tokenizer: 'note.tokens3' },
      packets: [{ id: 'p1', connectorId: 'prompt-tokenizer', direction: 'forward', labelKey: 'packet.text' }],
    },
    {
      id: 'model',
      descriptionKey: 'step.model', whyKey: 'why.model',
      activeNodes: ['model'],
      nodeNotes: { tokenizer: 'note.tokens3', model: 'note.reads' },
      packets: [{ id: 'p2', connectorId: 'tokenizer-model', direction: 'forward', labelKey: 'packet.ids' }],
    },
    {
      id: 'scores',
      descriptionKey: 'step.scores', whyKey: 'why.scores',
      activeNodes: ['probs'],
      nodeNotes: { model: 'note.reads', probs: 'note.odds' },
      packets: [{ id: 'p3', connectorId: 'model-probs', direction: 'forward', labelKey: 'packet.scores' }],
    },
    {
      id: 'sample',
      descriptionKey: 'step.sample', whyKey: 'why.sample',
      activeNodes: ['sampler'],
      nodeNotes: { probs: 'note.odds', sampler: 'note.picked' },
      packets: [{ id: 'p4', connectorId: 'probs-sampler', direction: 'forward', labelKey: 'packet.odds' }],
    },
    {
      id: 'append',
      descriptionKey: 'step.append', whyKey: 'why.append',
      activeNodes: ['output'],
      nodeNotes: { sampler: 'note.picked', output: 'note.blue' },
      packets: [{ id: 'p5', connectorId: 'sampler-output', direction: 'forward', labelKey: 'packet.blue' }],
    },
    {
      id: 'loop',
      descriptionKey: 'step.loop', whyKey: 'why.loop',
      activeNodes: ['tokenizer', 'model'],
      nodeNotes: { output: 'note.blue', tokenizer: 'note.tokens4', model: 'note.again' },
      packets: [{ id: 'p6', connectorId: 'output-tokenizer', direction: 'forward', labelKey: 'packet.text' }],
    },
    {
      id: 'stop',
      descriptionKey: 'step.stop', whyKey: 'why.stop',
      activeNodes: ['output'],
      nodeStates: { model: 'degraded' },
      nodeNotes: { output: 'note.final', model: 'note.end', probs: 'note.endOdds' },
    },
  ],
};
