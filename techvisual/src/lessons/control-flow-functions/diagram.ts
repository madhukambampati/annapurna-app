import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 300,
    tallNodes: true,
    nodes: [
      { id: 'main', kind: 'function', x: 100, y: 200, labelKey: 'node.main', noteKey: 'note.main' },
      { id: 'total', kind: 'function', x: 370, y: 200, labelKey: 'node.total', noteKey: 'note.total' },
      { id: 'loop', kind: 'generic', x: 370, y: 60, labelKey: 'node.loop', noteKey: 'note.loop' },
      { id: 'discount', kind: 'function', x: 640, y: 200, labelKey: 'node.discount', noteKey: 'note.discount' },
    ],
    connectors: [
      { id: 'main-total', from: 'main', to: 'total' },
      { id: 'total-loop', from: 'total', to: 'loop' },
      { id: 'total-discount', from: 'total', to: 'discount' },
    ],
    compact: { width: 360, height: 480, positions: { main: { x: 180, y: 60 }, total: { x: 180, y: 230 }, loop: { x: 90, y: 410 }, discount: { x: 270, y: 410 } } },
  },
  steps: [
    { id: 'call', descriptionKey: 'step.call', whyKey: 'why.call', activeNodes: ['main', 'total'], activeConnectors: ['main-total'], packets: [pk('c', 'main-total', 'packet.cart')] },
    { id: 'loop', descriptionKey: 'step.loop', whyKey: 'why.loop', activeNodes: ['total', 'loop'], activeConnectors: ['total-loop'], nodeNotes: { loop: 'note.item1', total: 'note.sum12' }, packets: [pk('i', 'total-loop', 'packet.item')] },
    { id: 'branch', descriptionKey: 'step.branch', whyKey: 'why.branch', activeNodes: ['loop'], nodeNotes: { loop: 'note.skip', total: 'note.sum12' } },
    { id: 'done', descriptionKey: 'step.done', whyKey: 'why.done', activeNodes: ['loop', 'total'], activeConnectors: ['total-loop'], nodeNotes: { loop: 'note.finished', total: 'note.sum120' }, packets: [pk('s', 'total-loop', 'packet.sum', 'response', 'reverse')] },
    { id: 'discount', descriptionKey: 'step.discount', whyKey: 'why.discount', activeNodes: ['total', 'discount'], activeConnectors: ['total-discount'], nodeNotes: { total: 'note.sum120', discount: 'note.over100' }, packets: [pk('d', 'total-discount', 'packet.total'), pk('r', 'total-discount', 'packet.108', 'response', 'reverse')] },
    { id: 'return', descriptionKey: 'step.return', whyKey: 'why.return', activeNodes: ['main', 'total'], activeConnectors: ['main-total'], nodeNotes: { main: 'note.got108' }, packets: [pk('ret', 'main-total', 'packet.108', 'response', 'reverse')] },
  ],
};
