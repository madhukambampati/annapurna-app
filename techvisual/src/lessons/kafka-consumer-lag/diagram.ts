import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'prod', kind: 'api', x: 100, y: 190, labelKey: 'node.prod', noteKey: 'note.prod' },
      { id: 'part', kind: 'slot', x: 400, y: 70, labelKey: 'node.part', noteKey: 'note.part' },
      { id: 'mon', kind: 'tool', x: 400, y: 310, labelKey: 'node.mon', noteKey: 'note.mon' },
      { id: 'cons', kind: 'server', x: 700, y: 190, labelKey: 'node.cons', noteKey: 'note.cons' },
    ],
    connectors: [
      { id: 'prod-part', from: 'prod', to: 'part' },
      { id: 'prod-mon', from: 'prod', to: 'mon' },
      { id: 'part-cons', from: 'part', to: 'cons' },
      { id: 'mon-cons', from: 'mon', to: 'cons' },
    ],
    compact: { width: 360, height: 540, positions: { prod: { x: 180, y: 60 }, part: { x: 90, y: 260 }, mon: { x: 270, y: 260 }, cons: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'ends', descriptionKey: 'step.ends', whyKey: 'why.ends', activeNodes: ["prod", "part"], activeConnectors: ["prod-part"], nodeNotes: { part: 'n.ends.part' }, packets: [pk('ends0', 'prod-part', 'p.ends.0', 'request', 'forward')] },
    { id: 'committed', descriptionKey: 'step.committed', whyKey: 'why.committed', activeNodes: ["part", "cons"], activeConnectors: ["part-cons"], nodeNotes: { cons: 'n.committed.cons' }, packets: [pk('committed0', 'part-cons', 'p.committed.0', 'request', 'forward')] },
    { id: 'lag', descriptionKey: 'step.lag', whyKey: 'why.lag', activeNodes: ["mon", "cons"], activeConnectors: ["mon-cons"], nodeNotes: { mon: 'n.lag.mon' } },
    { id: 'alert', descriptionKey: 'step.alert', whyKey: 'why.alert', activeNodes: ["prod", "mon"], activeConnectors: ["prod-mon"], nodeNotes: { mon: 'n.alert.mon' }, packets: [pk('alert0', 'prod-mon', 'p.alert.0', 'error', 'forward')] },
  ],
};
