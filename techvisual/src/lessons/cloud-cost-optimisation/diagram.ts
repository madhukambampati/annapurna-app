import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'bill', kind: 'file', x: 100, y: 190, labelKey: 'node.bill', noteKey: 'note.bill' },
      { id: 'compute', kind: 'server', x: 400, y: 70, labelKey: 'node.compute', noteKey: 'note.compute' },
      { id: 'storage', kind: 'database', x: 400, y: 310, labelKey: 'node.storage', noteKey: 'note.storage' },
      { id: 'transfer', kind: 'generic', x: 700, y: 190, labelKey: 'node.transfer', noteKey: 'note.transfer' },
    ],
    connectors: [
      { id: 'bill-compute', from: 'bill', to: 'compute' },
      { id: 'bill-storage', from: 'bill', to: 'storage' },
      { id: 'compute-transfer', from: 'compute', to: 'transfer' },
      { id: 'storage-transfer', from: 'storage', to: 'transfer' },
    ],
    compact: { width: 360, height: 540, positions: { bill: { x: 180, y: 60 }, compute: { x: 90, y: 260 }, storage: { x: 270, y: 260 }, transfer: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'visibility', descriptionKey: 'step.visibility', whyKey: 'why.visibility', activeNodes: ["bill", "compute"], activeConnectors: ["bill-compute", "bill-storage"], nodeNotes: { bill: 'n.visibility.bill' } },
    { id: 'rightsize', descriptionKey: 'step.rightsize', whyKey: 'why.rightsize', activeNodes: ["bill", "compute"], activeConnectors: ["bill-compute"], nodeNotes: { compute: 'n.rightsize.compute' } },
    { id: 'commit', descriptionKey: 'step.commit', whyKey: 'why.commit', activeNodes: ["compute"], activeConnectors: [], nodeNotes: { compute: 'n.commit.compute' } },
    { id: 'storage', descriptionKey: 'step.storage', whyKey: 'why.storage', activeNodes: ["bill", "storage"], activeConnectors: ["bill-storage"], nodeNotes: { storage: 'n.storage.storage' } },
    { id: 'transfer', descriptionKey: 'step.transfer', whyKey: 'why.transfer', activeNodes: ["compute", "transfer"], activeConnectors: ["compute-transfer"], nodeNotes: { transfer: 'n.transfer.transfer' }, packets: [pk('transfer0', 'compute-transfer', 'p.transfer.0', 'error', 'forward')] },
  ],
};
