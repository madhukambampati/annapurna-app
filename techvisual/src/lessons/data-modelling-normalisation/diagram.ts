import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'cust', kind: 'database', x: 100, y: 190, labelKey: 'node.cust', noteKey: 'note.cust' },
      { id: 'orders', kind: 'database', x: 400, y: 70, labelKey: 'node.orders', noteKey: 'note.orders' },
      { id: 'dim', kind: 'database', x: 400, y: 310, labelKey: 'node.dim', noteKey: 'note.dim' },
      { id: 'fact', kind: 'database', x: 700, y: 190, labelKey: 'node.fact', noteKey: 'note.fact' },
    ],
    connectors: [
      { id: 'cust-orders', from: 'cust', to: 'orders' },
      { id: 'cust-dim', from: 'cust', to: 'dim' },
      { id: 'orders-fact', from: 'orders', to: 'fact' },
      { id: 'dim-fact', from: 'dim', to: 'fact' },
    ],
    compact: { width: 360, height: 540, positions: { cust: { x: 180, y: 60 }, orders: { x: 90, y: 260 }, dim: { x: 270, y: 260 }, fact: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'entity', descriptionKey: 'step.entity', whyKey: 'why.entity', activeNodes: ["cust", "orders"], activeConnectors: ["cust-orders"], nodeNotes: { orders: 'n.entity.orders' }, packets: [pk('entity0', 'cust-orders', 'p.entity.0', 'request', 'forward')] },
    { id: 'normal', descriptionKey: 'step.normal', whyKey: 'why.normal', activeNodes: ["cust", "dim"], activeConnectors: ["cust-dim"], nodeNotes: { cust: 'n.normal.cust' }, packets: [pk('normal0', 'cust-dim', 'p.normal.0', 'request', 'forward')] },
    { id: 'star', descriptionKey: 'step.star', whyKey: 'why.star', activeNodes: ["orders", "fact"], activeConnectors: ["orders-fact"], nodeNotes: { fact: 'n.star.fact' }, packets: [pk('star0', 'orders-fact', 'p.star.0', 'request', 'forward')] },
    { id: 'query', descriptionKey: 'step.query', whyKey: 'why.query', activeNodes: ["dim", "fact"], activeConnectors: ["dim-fact"], nodeNotes: { fact: 'n.query.fact' }, packets: [pk('query0', 'dim-fact', 'p.query.0', 'response', 'reverse')] },
  ],
};
