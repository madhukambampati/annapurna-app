import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 320,
    tallNodes: true,
    nodes: [
      { id: 'text', kind: 'file', x: 70, y: 160, labelKey: 'node.text', noteKey: 'note.sentence' },
      { id: 'tokenizer', kind: 'tool', x: 240, y: 160, labelKey: 'node.tokenizer' },
      { id: 'ids', kind: 'slot', x: 410, y: 160, labelKey: 'node.ids' },
      { id: 'model', kind: 'model', x: 580, y: 160, labelKey: 'node.model' },
      { id: 'vector', kind: 'database', x: 720, y: 160, labelKey: 'node.vector' },
    ],
    connectors: [
      { id: 't-k', from: 'text', to: 'tokenizer' },
      { id: 'k-i', from: 'tokenizer', to: 'ids' },
      { id: 'i-m', from: 'ids', to: 'model' },
      { id: 'm-v', from: 'model', to: 'vector' },
    ],
    compact: {
      width: 360,
      height: 560,
      positions: { text: { x: 90, y: 70 }, tokenizer: { x: 270, y: 70 }, ids: { x: 180, y: 230 }, model: { x: 90, y: 400 }, vector: { x: 280, y: 400 } },
    },
  },
  steps: [
    { id: 'input', descriptionKey: 'step.input', activeNodes: ['text', 'tokenizer'], activeConnectors: ['t-k'], packets: [pk('a', 't-k', 'packet.text')] },
    { id: 'split', descriptionKey: 'step.split', activeNodes: ['tokenizer'], nodeNotes: { tokenizer: 'note.pieces' } },
    { id: 'ids', descriptionKey: 'step.ids', activeNodes: ['tokenizer', 'ids'], activeConnectors: ['k-i'], packets: [pk('b', 'k-i', 'packet.ids')], nodeNotes: { ids: 'note.idList' } },
    { id: 'count', descriptionKey: 'step.count', activeNodes: ['ids'], nodeNotes: { ids: 'note.cost' } },
    { id: 'embed', descriptionKey: 'step.embed', activeNodes: ['ids', 'model'], activeConnectors: ['i-m'], packets: [pk('c', 'i-m', 'packet.ids')] },
    { id: 'vector', descriptionKey: 'step.vector', activeNodes: ['model', 'vector'], activeConnectors: ['m-v'], packets: [pk('d', 'm-v', 'packet.vector', 'response')], nodeNotes: { vector: 'note.dims' } },
    { id: 'compare', descriptionKey: 'step.compare', activeNodes: ['vector'], nodeNotes: { vector: 'note.similar' } },
  ],
};
