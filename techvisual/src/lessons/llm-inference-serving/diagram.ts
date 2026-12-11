import type { DiagramConfig } from '../../engine';

export const diagram: DiagramConfig = {
  scene: {
    width: 800, height: 380, tallNodes: true,
    nodes: [
      { id: 'client', kind: 'client', x: 105, y: 190, labelKey: 'node.client', noteKey: 'note.client' },
      { id: 'queue', kind: 'server', x: 400, y: 65, labelKey: 'node.queue', noteKey: 'note.queue' },
      { id: 'prefill', kind: 'model', x: 695, y: 190, labelKey: 'node.prefill', noteKey: 'note.prefill' },
      { id: 'decode', kind: 'model', x: 400, y: 315, labelKey: 'node.decode', noteKey: 'note.decode' },
    ],
    connectors: [
      { id: 'submit', from: 'client', to: 'queue' },
      { id: 'admit', from: 'queue', to: 'prefill' },
      { id: 'prepare', from: 'prefill', to: 'decode' },
      { id: 'stream', from: 'decode', to: 'client' },
    ],
    compact: { width: 360, height: 540, positions: { client: { x: 180, y: 60 }, queue: { x: 90, y: 260 }, prefill: { x: 180, y: 460 }, decode: { x: 270, y: 260 } } },
  },
  steps: [
    {
      id: 'submit', descriptionKey: 'step.submit', whyKey: 'why.submit',
      activeNodes: ['client', 'queue'], activeConnectors: ['submit'],
      packets: [{ id: 'request', connectorId: 'submit', labelKey: 'packet.submit', tone: 'request', direction: 'forward' }],
    },
    {
      id: 'admit', descriptionKey: 'step.admit', whyKey: 'why.admit',
      activeNodes: ['queue', 'prefill'], activeConnectors: ['admit'],
      packets: [{ id: 'budget', connectorId: 'admit', labelKey: 'packet.admit', tone: 'request', direction: 'forward' }],
    },
    {
      id: 'prefill', descriptionKey: 'step.prefill', whyKey: 'why.prefill',
      activeNodes: ['prefill', 'decode'], activeConnectors: ['prepare'],
      packets: [{ id: 'state', connectorId: 'prepare', labelKey: 'packet.prefill', tone: 'request', direction: 'forward' }],
    },
    {
      id: 'stream', descriptionKey: 'step.stream', whyKey: 'why.stream',
      activeNodes: ['decode', 'client', 'queue'], activeConnectors: ['stream'],
      packets: [{ id: 'token', connectorId: 'stream', labelKey: 'packet.stream', tone: 'response', direction: 'forward' }],
    },
  ],
};
