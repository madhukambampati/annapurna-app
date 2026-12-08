import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'source', kind: 'database', x: 100, y: 190, labelKey: 'node.source', noteKey: 'note.source' },
      { id: 'lake', kind: 'slot', x: 400, y: 70, labelKey: 'node.lake', noteKey: 'note.lake' },
      { id: 'etl', kind: 'server', x: 400, y: 310, labelKey: 'node.etl', noteKey: 'note.etl' },
      { id: 'wh', kind: 'database', x: 700, y: 190, labelKey: 'node.wh', noteKey: 'note.wh' },
    ],
    connectors: [
      { id: 'source-lake', from: 'source', to: 'lake' },
      { id: 'source-etl', from: 'source', to: 'etl' },
      { id: 'lake-wh', from: 'lake', to: 'wh' },
      { id: 'etl-wh', from: 'etl', to: 'wh' },
    ],
    compact: { width: 360, height: 540, positions: { source: { x: 180, y: 60 }, lake: { x: 90, y: 260 }, etl: { x: 270, y: 260 }, wh: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'etl', descriptionKey: 'step.etl', whyKey: 'why.etl', activeNodes: ["source", "etl", "wh"], activeConnectors: ["source-etl", "etl-wh"], nodeNotes: { etl: 'n.etl.etl' }, packets: [pk('etl0', 'source-etl', 'p.etl.0', 'request', 'forward'), pk('etl1', 'etl-wh', 'p.etl.1', 'request', 'forward')] },
    { id: 'elt', descriptionKey: 'step.elt', whyKey: 'why.elt', activeNodes: ["source", "lake"], activeConnectors: ["source-lake"], nodeNotes: { lake: 'n.elt.lake' }, packets: [pk('elt0', 'source-lake', 'p.elt.0', 'request', 'forward')] },
    { id: 'transform', descriptionKey: 'step.transform', whyKey: 'why.transform', activeNodes: ["lake", "wh"], activeConnectors: ["lake-wh"], nodeNotes: { wh: 'n.transform.wh' }, packets: [pk('transform0', 'lake-wh', 'p.transform.0', 'request', 'forward')] },
    { id: 'rerun', descriptionKey: 'step.rerun', whyKey: 'why.rerun', activeNodes: ["wh"], activeConnectors: [], nodeNotes: { wh: 'n.rerun.wh' } },
  ],
};
