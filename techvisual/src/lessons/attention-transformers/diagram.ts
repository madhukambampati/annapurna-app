import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'tokens', kind: 'file', x: 100, y: 190, labelKey: 'node.tokens', noteKey: 'note.tokens' },
      { id: 'qkv', kind: 'function', x: 400, y: 70, labelKey: 'node.qkv', noteKey: 'note.qkv' },
      { id: 'scores', kind: 'function', x: 400, y: 310, labelKey: 'node.scores', noteKey: 'note.scores' },
      { id: 'out', kind: 'model', x: 700, y: 190, labelKey: 'node.out', noteKey: 'note.out' },
    ],
    connectors: [
      { id: 'tokens-qkv', from: 'tokens', to: 'qkv' },
      { id: 'tokens-scores', from: 'tokens', to: 'scores' },
      { id: 'qkv-out', from: 'qkv', to: 'out' },
      { id: 'scores-out', from: 'scores', to: 'out' },
    ],
    compact: { width: 360, height: 540, positions: { tokens: { x: 180, y: 60 }, qkv: { x: 90, y: 260 }, scores: { x: 270, y: 260 }, out: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'embed', descriptionKey: 'step.embed', whyKey: 'why.embed', activeNodes: ["tokens"], activeConnectors: [], nodeNotes: { tokens: 'n.embed.tokens' } },
    { id: 'project', descriptionKey: 'step.project', whyKey: 'why.project', activeNodes: ["tokens", "qkv"], activeConnectors: ["tokens-qkv"], nodeNotes: { qkv: 'n.project.qkv' }, packets: [pk('project0', 'tokens-qkv', 'p.project.0', 'request', 'forward')] },
    { id: 'score', descriptionKey: 'step.score', whyKey: 'why.score', activeNodes: ["tokens", "scores"], activeConnectors: ["tokens-scores"], nodeNotes: { scores: 'n.score.scores' }, packets: [pk('score0', 'tokens-scores', 'p.score.0', 'request', 'forward')] },
    { id: 'mix', descriptionKey: 'step.mix', whyKey: 'why.mix', activeNodes: ["qkv", "out"], activeConnectors: ["qkv-out"], nodeNotes: { out: 'n.mix.out' }, packets: [pk('mix0', 'qkv-out', 'p.mix.0', 'request', 'forward')] },
    { id: 'cache', descriptionKey: 'step.cache', whyKey: 'why.cache', activeNodes: ["scores", "out"], activeConnectors: ["scores-out"], nodeNotes: { out: 'n.cache.out' }, packets: [pk('cache0', 'scores-out', 'p.cache.0', 'request', 'forward')] },
  ],
};
