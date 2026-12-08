import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'user', kind: 'client', x: 100, y: 190, labelKey: 'node.user', noteKey: 'note.user' },
      { id: 'gw', kind: 'api', x: 400, y: 70, labelKey: 'node.gw', noteKey: 'note.gw' },
      { id: 'obs', kind: 'checklist', x: 400, y: 310, labelKey: 'node.obs', noteKey: 'note.obs' },
      { id: 'models', kind: 'model', x: 700, y: 190, labelKey: 'node.models', noteKey: 'note.models' },
    ],
    connectors: [
      { id: 'user-gw', from: 'user', to: 'gw' },
      { id: 'user-obs', from: 'user', to: 'obs' },
      { id: 'gw-models', from: 'gw', to: 'models' },
      { id: 'obs-models', from: 'obs', to: 'models' },
    ],
    compact: { width: 360, height: 540, positions: { user: { x: 180, y: 60 }, gw: { x: 90, y: 260 }, obs: { x: 270, y: 260 }, models: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'route', descriptionKey: 'step.route', whyKey: 'why.route', activeNodes: ["user", "gw"], activeConnectors: ["user-gw"], nodeNotes: { gw: 'n.route.gw' }, packets: [pk('route0', 'user-gw', 'p.route.0', 'request', 'forward')] },
    { id: 'trace', descriptionKey: 'step.trace', whyKey: 'why.trace', activeNodes: ["user", "obs"], activeConnectors: ["user-obs"], nodeNotes: { obs: 'n.trace.obs' }, packets: [pk('trace0', 'user-obs', 'p.trace.0', 'request', 'forward')] },
    { id: 'call', descriptionKey: 'step.call', whyKey: 'why.call', activeNodes: ["gw", "models"], activeConnectors: ["gw-models"], nodeNotes: { models: 'n.call.models' }, packets: [pk('call0', 'gw-models', 'p.call.0', 'request', 'forward')] },
    { id: 'fallback', descriptionKey: 'step.fallback', whyKey: 'why.fallback', activeNodes: ["obs", "models"], activeConnectors: ["obs-models"], nodeNotes: { models: 'n.fallback.models' }, packets: [pk('fallback0', 'obs-models', 'p.fallback.0', 'response', 'reverse')] },
  ],
};
