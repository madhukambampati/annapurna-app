import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 320,
    tallNodes: true,
    nodes: [
      { id: 'shop', kind: 'api', x: 90, y: 160, labelKey: 'node.shop' },
      { id: 'breaker', kind: 'tool', x: 300, y: 160, labelKey: 'node.breaker', noteKey: 'note.closed' },
      { id: 'pay', kind: 'api', x: 520, y: 160, labelKey: 'node.pay' },
      { id: 'ledger', kind: 'database', x: 690, y: 160, labelKey: 'node.ledger' },
    ],
    connectors: [
      { id: 's-b', from: 'shop', to: 'breaker' },
      { id: 'b-p', from: 'breaker', to: 'pay' },
      { id: 'p-l', from: 'pay', to: 'ledger' },
    ],
    compact: {
      width: 360,
      height: 540,
      positions: { shop: { x: 180, y: 60 }, breaker: { x: 180, y: 190 }, pay: { x: 180, y: 330 }, ledger: { x: 180, y: 470 } },
    },
  },
  steps: [
    { id: 'call', descriptionKey: 'step.call', whyKey: 'why.call', activeNodes: ['shop', 'breaker', 'pay', 'ledger'], activeConnectors: ['s-b', 'b-p', 'p-l'], packets: [pk('a', 's-b', 'packet.charge'), pk('b', 'b-p', 'packet.key'), pk('c', 'p-l', 'packet.write')], nodeNotes: { ledger: 'note.charged' } },
    { id: 'lost', descriptionKey: 'step.lost', whyKey: 'why.lost', activeNodes: ['pay', 'shop'], activeConnectors: ['b-p'], packets: [pk('d', 'b-p', 'packet.timeout', 'error', 'reverse')], nodeNotes: { shop: 'note.unknown' } },
    { id: 'retry', descriptionKey: 'step.retry', whyKey: 'why.retry', activeNodes: ['shop', 'pay'], activeConnectors: ['s-b', 'b-p'], packets: [pk('e', 'b-p', 'packet.key')], nodeNotes: { shop: 'note.backoff' } },
    { id: 'dedupe', descriptionKey: 'step.dedupe', whyKey: 'why.dedupe', activeNodes: ['pay', 'ledger', 'shop'], activeConnectors: ['p-l', 'b-p'], packets: [pk('f', 'p-l', 'packet.lookup'), pk('g', 'b-p', 'packet.same', 'response', 'reverse')], nodeNotes: { shop: 'note.once', ledger: 'note.charged' } },
    { id: 'slow', descriptionKey: 'step.slow', whyKey: 'why.slow', activeNodes: ['pay'], nodeStates: { pay: 'degraded' }, nodeNotes: { pay: 'note.slow' } },
    { id: 'failures', descriptionKey: 'step.failures', whyKey: 'why.failures', activeNodes: ['breaker', 'pay'], activeConnectors: ['b-p'], packets: [pk('h', 'b-p', 'packet.timeout', 'error', 'reverse')], nodeNotes: { breaker: 'note.failing' } },
    { id: 'open', descriptionKey: 'step.open', whyKey: 'why.open', activeNodes: ['breaker', 'shop'], activeConnectors: ['s-b'], packets: [pk('i', 's-b', 'packet.fast', 'error', 'reverse')], nodeStates: { breaker: 'down' }, nodeNotes: { breaker: 'note.open', shop: 'note.fallback' }, connectorVisibility: { 'b-p': false } },
    { id: 'half', descriptionKey: 'step.half', whyKey: 'why.half', activeNodes: ['breaker', 'pay'], activeConnectors: ['b-p'], packets: [pk('j', 'b-p', 'packet.trial')], nodeStates: { breaker: 'degraded', pay: 'healthy' }, nodeNotes: { breaker: 'note.half', pay: null }, connectorVisibility: { 'b-p': true } },
    { id: 'closed', descriptionKey: 'step.closed', whyKey: 'why.closed', activeNodes: ['shop', 'breaker', 'pay'], activeConnectors: ['s-b', 'b-p'], packets: [pk('k', 's-b', 'packet.charge'), pk('l', 'b-p', 'packet.key')], nodeStates: { breaker: 'healthy' }, nodeNotes: { breaker: 'note.closed', shop: null } },
  ],
};
