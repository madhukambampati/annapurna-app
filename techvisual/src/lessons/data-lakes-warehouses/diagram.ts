import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'sources', kind: 'api', x: 100, y: 190, labelKey: 'node.sources', noteKey: 'note.sources' },
      { id: 'lake', kind: 'file', x: 400, y: 70, labelKey: 'node.lake', noteKey: 'note.lake' },
      { id: 'wh', kind: 'database', x: 400, y: 310, labelKey: 'node.wh', noteKey: 'note.wh' },
      { id: 'bi', kind: 'client', x: 700, y: 190, labelKey: 'node.bi', noteKey: 'note.bi' },
    ],
    connectors: [
      { id: 'sources-lake', from: 'sources', to: 'lake' },
      { id: 'sources-wh', from: 'sources', to: 'wh' },
      { id: 'lake-bi', from: 'lake', to: 'bi' },
      { id: 'wh-bi', from: 'wh', to: 'bi' },
    ],
    compact: { width: 360, height: 540, positions: { sources: { x: 180, y: 60 }, lake: { x: 90, y: 260 }, wh: { x: 270, y: 260 }, bi: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'lake', descriptionKey: 'step.lake', whyKey: 'why.lake', activeNodes: ["sources", "lake"], activeConnectors: ["sources-lake"], nodeNotes: { lake: 'n.lake.lake' }, packets: [pk('lake0', 'sources-lake', 'p.lake.0', 'request', 'forward')] },
    { id: 'wh', descriptionKey: 'step.wh', whyKey: 'why.wh', activeNodes: ["sources", "wh"], activeConnectors: ["sources-wh"], nodeNotes: { wh: 'n.wh.wh' }, packets: [pk('wh0', 'sources-wh', 'p.wh.0', 'request', 'forward')] },
    { id: 'lakehouse', descriptionKey: 'step.lakehouse', whyKey: 'why.lakehouse', activeNodes: ["lake", "bi"], activeConnectors: ["lake-bi"], nodeNotes: { lake: 'n.lakehouse.lake' }, packets: [pk('lakehouse0', 'lake-bi', 'p.lakehouse.0', 'request', 'forward')] },
    { id: 'serve', descriptionKey: 'step.serve', whyKey: 'why.serve', activeNodes: ["wh", "bi"], activeConnectors: ["wh-bi"], nodeNotes: { bi: 'n.serve.bi' }, packets: [pk('serve0', 'wh-bi', 'p.serve.0', 'request', 'forward')] },
  ],
};
