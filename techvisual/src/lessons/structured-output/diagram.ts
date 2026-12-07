import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'doc', kind: 'file', x: 80, y: 90, labelKey: 'node.doc' },
      { id: 'app', kind: 'api', x: 80, y: 260, labelKey: 'node.app' },
      { id: 'prompt', kind: 'file', x: 290, y: 170, labelKey: 'node.prompt' },
      { id: 'llm', kind: 'model', x: 480, y: 90, labelKey: 'node.llm' },
      { id: 'validator', kind: 'test', x: 680, y: 170, labelKey: 'node.validator' },
      { id: 'db', kind: 'database', x: 680, y: 270, labelKey: 'node.db' },
    ],
    connectors: [
      { id: 'doc-app', from: 'doc', to: 'app' },
      { id: 'app-prompt', from: 'app', to: 'prompt' },
      { id: 'prompt-llm', from: 'prompt', to: 'llm' },
      { id: 'llm-val', from: 'llm', to: 'validator' },
      { id: 'val-db', from: 'validator', to: 'db' },
      { id: 'val-app', from: 'validator', to: 'app' },
    ],
    compact: {
      width: 360,
      height: 580,
      positions: { doc: { x: 90, y: 60 }, app: { x: 270, y: 220 }, prompt: { x: 90, y: 220 }, llm: { x: 270, y: 380 }, validator: { x: 90, y: 380 }, db: { x: 180, y: 520 } },
    },
  },
  steps: [
    { id: 'upload', descriptionKey: 'step.upload', whyKey: 'why.upload', activeNodes: ['doc', 'app'], activeConnectors: ['doc-app'], packets: [pk('u', 'doc-app', 'packet.invoice')] },
    { id: 'system', descriptionKey: 'step.system', whyKey: 'why.system', activeNodes: ['app', 'prompt'], activeConnectors: ['app-prompt'], packets: [pk('s', 'app-prompt', 'packet.rules')], nodeNotes: { prompt: 'note.rules' } },
    { id: 'examples', descriptionKey: 'step.examples', whyKey: 'why.examples', activeNodes: ['prompt'], nodeNotes: { prompt: 'note.examples' } },
    { id: 'data', descriptionKey: 'step.data', whyKey: 'why.data', activeNodes: ['prompt'], nodeNotes: { prompt: 'note.delimited' } },
    { id: 'generate', descriptionKey: 'step.generate', whyKey: 'why.generate', activeNodes: ['prompt', 'llm'], activeConnectors: ['prompt-llm'], packets: [pk('g', 'prompt-llm', 'packet.prompt')], nodeNotes: { llm: 'note.schema' } },
    { id: 'output', descriptionKey: 'step.output', whyKey: 'why.output', activeNodes: ['llm', 'validator'], activeConnectors: ['llm-val'], packets: [pk('o', 'llm-val', 'packet.json', 'response')] },
    { id: 'invalid', descriptionKey: 'step.invalid', whyKey: 'why.invalid', activeNodes: ['validator', 'app'], activeConnectors: ['val-app'], packets: [pk('i', 'val-app', 'packet.mismatch', 'error')], nodeStates: { validator: 'degraded' }, nodeNotes: { validator: 'note.totalMismatch' } },
    { id: 'retry', descriptionKey: 'step.retry', whyKey: 'why.retry', activeNodes: ['app', 'prompt', 'llm'], activeConnectors: ['app-prompt', 'prompt-llm'], packets: [pk('r', 'prompt-llm', 'packet.retry')], nodeNotes: { prompt: 'note.withError' } },
    { id: 'valid', descriptionKey: 'step.valid', whyKey: 'why.valid', activeNodes: ['llm', 'validator'], activeConnectors: ['llm-val'], packets: [pk('v', 'llm-val', 'packet.json', 'response')], nodeStates: { validator: 'healthy' }, nodeNotes: { validator: 'note.valid' } },
    { id: 'save', descriptionKey: 'step.save', whyKey: 'why.save', activeNodes: ['validator', 'db'], activeConnectors: ['val-db'], packets: [pk('db', 'val-db', 'packet.row')], nodeNotes: { db: 'note.saved' } },
  ],
};
