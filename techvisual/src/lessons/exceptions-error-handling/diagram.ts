import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 700,
    height: 300,
    tallNodes: true,
    nodes: [
      { id: 'client', kind: 'client', x: 90, y: 200, labelKey: 'node.client', noteKey: 'note.client' },
      { id: 'handler', kind: 'function', x: 260, y: 200, labelKey: 'node.handler', noteKey: 'note.handler' },
      { id: 'parse', kind: 'function', x: 430, y: 200, labelKey: 'node.parse', noteKey: 'note.parse', stateLabelKeys: { degraded: 'state.unwinding' } },
      { id: 'toInt', kind: 'function', x: 600, y: 200, labelKey: 'node.toInt', noteKey: 'note.toInt', stateLabelKeys: { down: 'state.raised' } },
      { id: 'log', kind: 'file', x: 260, y: 60, labelKey: 'node.log', noteKey: 'note.log' },
    ],
    connectors: [
      { id: 'client-handler', from: 'client', to: 'handler' },
      { id: 'handler-parse', from: 'handler', to: 'parse' },
      { id: 'parse-toInt', from: 'parse', to: 'toInt' },
      { id: 'handler-log', from: 'handler', to: 'log' },
    ],
    compact: { width: 360, height: 460, positions: { client: { x: 90, y: 60 }, handler: { x: 90, y: 220 }, parse: { x: 90, y: 380 }, toInt: { x: 270, y: 380 }, log: { x: 270, y: 220 } } },
  },
  steps: [
    { id: 'request', descriptionKey: 'step.request', whyKey: 'why.request', activeNodes: ['client', 'handler'], activeConnectors: ['client-handler'], packets: [pk('r', 'client-handler', 'packet.qty')] },
    { id: 'calls', descriptionKey: 'step.calls', whyKey: 'why.calls', activeNodes: ['handler', 'parse', 'toInt'], activeConnectors: ['handler-parse', 'parse-toInt'], packets: [pk('c1', 'handler-parse', 'packet.call'), pk('c2', 'parse-toInt', 'packet.abc')] },
    { id: 'raise', descriptionKey: 'step.raise', whyKey: 'why.raise', activeNodes: ['toInt'], nodeStates: { toInt: 'down' }, nodeNotes: { toInt: 'note.valueError' } },
    { id: 'propagate', descriptionKey: 'step.propagate', whyKey: 'why.propagate', activeNodes: ['toInt', 'parse', 'handler'], activeConnectors: ['parse-toInt', 'handler-parse'], nodeStates: { toInt: 'down', parse: 'degraded' }, nodeNotes: { parse: 'note.noExcept' }, packets: [pk('e1', 'parse-toInt', 'packet.valueError', 'error', 'reverse'), pk('e2', 'handler-parse', 'packet.valueError', 'error', 'reverse')] },
    { id: 'catch', descriptionKey: 'step.catch', whyKey: 'why.catch', activeNodes: ['handler', 'log'], activeConnectors: ['handler-log'], nodeNotes: { handler: 'note.except', log: 'note.warning' }, packets: [pk('l', 'handler-log', 'packet.log')] },
    { id: 'respond', descriptionKey: 'step.respond', whyKey: 'why.respond', activeNodes: ['client', 'handler'], activeConnectors: ['client-handler'], nodeNotes: { handler: 'note.except', client: 'note.fixInput' }, packets: [pk('resp', 'client-handler', 'packet.400', 'error', 'reverse')] },
  ],
};
