import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'user', kind: 'client', x: 100, y: 190, labelKey: 'node.user', noteKey: 'note.user' },
      { id: 'idp', kind: 'server', x: 400, y: 70, labelKey: 'node.idp', noteKey: 'note.idp' },
      { id: 'api', kind: 'api', x: 400, y: 310, labelKey: 'node.api', noteKey: 'note.api' },
      { id: 'policy', kind: 'server', x: 700, y: 190, labelKey: 'node.policy', noteKey: 'note.policy' },
    ],
    connectors: [
      { id: 'user-idp', from: 'user', to: 'idp' },
      { id: 'user-api', from: 'user', to: 'api' },
      { id: 'idp-policy', from: 'idp', to: 'policy' },
      { id: 'api-policy', from: 'api', to: 'policy' },
    ],
    compact: { width: 360, height: 540, positions: { user: { x: 180, y: 60 }, idp: { x: 90, y: 260 }, api: { x: 270, y: 260 }, policy: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'authn', descriptionKey: 'step.authn', whyKey: 'why.authn', activeNodes: ["user", "idp"], activeConnectors: ["user-idp"], nodeNotes: { idp: 'n.authn.idp' }, packets: [pk('authn0', 'user-idp', 'p.authn.0', 'request', 'forward'), pk('authn1', 'user-idp', 'p.authn.1', 'response', 'reverse')] },
    { id: 'request', descriptionKey: 'step.request', whyKey: 'why.request', activeNodes: ["user", "api"], activeConnectors: ["user-api"], nodeNotes: { api: 'n.request.api' }, packets: [pk('request0', 'user-api', 'p.request.0', 'request', 'forward')] },
    { id: 'authz', descriptionKey: 'step.authz', whyKey: 'why.authz', activeNodes: ["api", "policy"], activeConnectors: ["api-policy"], nodeNotes: { policy: 'n.authz.policy' }, packets: [pk('authz0', 'api-policy', 'p.authz.0', 'request', 'forward'), pk('authz1', 'api-policy', 'p.authz.1', 'response', 'reverse')] },
    { id: 'deny', descriptionKey: 'step.deny', whyKey: 'why.deny', activeNodes: ["idp", "policy"], activeConnectors: ["idp-policy"], nodeNotes: { policy: 'n.deny.policy' }, packets: [pk('deny0', 'idp-policy', 'p.deny.0', 'request', 'forward')] },
  ],
};
