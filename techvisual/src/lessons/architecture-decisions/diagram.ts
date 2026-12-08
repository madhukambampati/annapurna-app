import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'req', kind: 'checklist', x: 100, y: 190, labelKey: 'node.req', noteKey: 'note.req' },
      { id: 'opts', kind: 'object', x: 400, y: 70, labelKey: 'node.opts', noteKey: 'note.opts' },
      { id: 'tradeoff', kind: 'test', x: 400, y: 310, labelKey: 'node.tradeoff', noteKey: 'note.tradeoff' },
      { id: 'adr', kind: 'file', x: 700, y: 190, labelKey: 'node.adr', noteKey: 'note.adr' },
    ],
    connectors: [
      { id: 'req-opts', from: 'req', to: 'opts' },
      { id: 'req-tradeoff', from: 'req', to: 'tradeoff' },
      { id: 'opts-adr', from: 'opts', to: 'adr' },
      { id: 'tradeoff-adr', from: 'tradeoff', to: 'adr' },
    ],
    compact: { width: 360, height: 540, positions: { req: { x: 180, y: 60 }, opts: { x: 90, y: 260 }, tradeoff: { x: 270, y: 260 }, adr: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'drivers', descriptionKey: 'step.drivers', whyKey: 'why.drivers', activeNodes: ["req", "opts"], activeConnectors: ["req-opts"], nodeNotes: { opts: 'n.drivers.opts' }, packets: [pk('drivers0', 'req-opts', 'p.drivers.0', 'request', 'forward')] },
    { id: 'options', descriptionKey: 'step.options', whyKey: 'why.options', activeNodes: ["req", "tradeoff"], activeConnectors: ["req-tradeoff"], nodeNotes: { tradeoff: 'n.options.tradeoff' }, packets: [pk('options0', 'req-tradeoff', 'p.options.0', 'request', 'forward')] },
    { id: 'evaluate', descriptionKey: 'step.evaluate', whyKey: 'why.evaluate', activeNodes: ["opts", "adr"], activeConnectors: ["opts-adr"], nodeNotes: { adr: 'n.evaluate.adr' }, packets: [pk('evaluate0', 'opts-adr', 'p.evaluate.0', 'request', 'forward')] },
    { id: 'record', descriptionKey: 'step.record', whyKey: 'why.record', activeNodes: ["tradeoff", "adr"], activeConnectors: ["tradeoff-adr"], nodeNotes: { adr: 'n.record.adr' }, packets: [pk('record0', 'tradeoff-adr', 'p.record.0', 'response', 'reverse')] },
  ],
};
