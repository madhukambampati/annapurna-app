import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'gen', kind: 'tool', x: 100, y: 190, labelKey: 'node.gen', noteKey: 'note.gen' },
      { id: 'lb', kind: 'loadBalancer', x: 400, y: 70, labelKey: 'node.lb', noteKey: 'note.lb' },
      { id: 'mon', kind: 'checklist', x: 400, y: 310, labelKey: 'node.mon', noteKey: 'note.mon' },
      { id: 'api', kind: 'server', x: 700, y: 190, labelKey: 'node.api', noteKey: 'note.api' },
    ],
    connectors: [
      { id: 'gen-lb', from: 'gen', to: 'lb' },
      { id: 'gen-mon', from: 'gen', to: 'mon' },
      { id: 'lb-api', from: 'lb', to: 'api' },
      { id: 'mon-api', from: 'mon', to: 'api' },
    ],
    compact: { width: 360, height: 540, positions: { gen: { x: 180, y: 60 }, lb: { x: 90, y: 260 }, mon: { x: 270, y: 260 }, api: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'ramp', descriptionKey: 'step.ramp', whyKey: 'why.ramp', activeNodes: ["gen", "lb"], activeConnectors: ["gen-lb"], nodeNotes: { gen: 'n.ramp.gen' }, packets: [pk('ramp0', 'gen-lb', 'p.ramp.0', 'request', 'forward')] },
    { id: 'measure', descriptionKey: 'step.measure', whyKey: 'why.measure', activeNodes: ["gen", "mon"], activeConnectors: ["gen-mon"], nodeNotes: { mon: 'n.measure.mon' }, packets: [pk('measure0', 'gen-mon', 'p.measure.0', 'request', 'forward')] },
    { id: 'limit', descriptionKey: 'step.limit', whyKey: 'why.limit', activeNodes: ["lb", "api"], activeConnectors: ["lb-api"], nodeNotes: { api: 'n.limit.api' }, packets: [pk('limit0', 'lb-api', 'p.limit.0', 'error', 'forward')] },
    { id: 'report', descriptionKey: 'step.report', whyKey: 'why.report', activeNodes: ["mon", "api"], activeConnectors: ["mon-api"], nodeNotes: { mon: 'n.report.mon' }, packets: [pk('report0', 'mon-api', 'p.report.0', 'response', 'reverse')] },
  ],
};
