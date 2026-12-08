import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 600,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'user', kind: 'person', x: 100, y: 80, labelKey: 'node.user', noteKey: 'note.user' },
      { id: 'auth', kind: 'server', x: 480, y: 80, labelKey: 'node.auth', noteKey: 'note.auth' },
      { id: 'app', kind: 'client', x: 100, y: 300, labelKey: 'node.app', noteKey: 'note.app' },
      { id: 'api', kind: 'api', x: 480, y: 300, labelKey: 'node.api', noteKey: 'note.api', stateLabelKeys: { degraded: 'state.expired' } },
    ],
    connectors: [
      { id: 'user-app', from: 'user', to: 'app' },
      { id: 'user-auth', from: 'user', to: 'auth' },
      { id: 'app-auth', from: 'app', to: 'auth' },
      { id: 'app-api', from: 'app', to: 'api' },
      { id: 'api-auth', from: 'api', to: 'auth' },
    ],
    compact: { width: 360, height: 380, positions: { user: { x: 90, y: 70 }, auth: { x: 270, y: 70 }, app: { x: 90, y: 300 }, api: { x: 270, y: 300 } } },
  },
  steps: [
    {
      id: 'redirect', descriptionKey: 'step.redirect', whyKey: 'why.redirect', activeNodes: ['user', 'app', 'auth'], activeConnectors: ['user-app', 'user-auth'],
      packets: [pk('l', 'user-app', 'packet.login', 'request', 'forward'), pk('r', 'user-auth', 'packet.authorize')],
    },
    {
      id: 'code', descriptionKey: 'step.code', whyKey: 'why.code', activeNodes: ['user', 'auth', 'app'], activeConnectors: ['user-auth', 'user-app'],
      nodeNotes: { user: 'note.consent' }, packets: [pk('c1', 'user-auth', 'packet.code', 'response', 'reverse'), pk('c2', 'user-app', 'packet.code', 'response')],
    },
    {
      id: 'exchange', descriptionKey: 'step.exchange', whyKey: 'why.exchange', activeNodes: ['app', 'auth'], activeConnectors: ['app-auth'],
      nodeNotes: { app: 'note.tokens' }, packets: [pk('e', 'app-auth', 'packet.codeVerifier'), pk('t', 'app-auth', 'packet.tokens', 'response', 'reverse')],
    },
    {
      id: 'call', descriptionKey: 'step.call', whyKey: 'why.call', activeNodes: ['app', 'api'], activeConnectors: ['app-api'],
      nodeNotes: { app: 'note.tokens' }, packets: [pk('b', 'app-api', 'packet.bearer')],
    },
    {
      id: 'verify', descriptionKey: 'step.verify', whyKey: 'why.verify', activeNodes: ['api', 'auth', 'app'], activeConnectors: ['api-auth', 'app-api'],
      nodeNotes: { api: 'note.checks', app: 'note.tokens' }, packets: [pk('k', 'api-auth', 'packet.jwks', 'response', 'reverse'), pk('ok', 'app-api', 'packet.200', 'response', 'reverse')],
    },
    {
      id: 'refresh', descriptionKey: 'step.refresh', whyKey: 'why.refresh', activeNodes: ['app', 'api', 'auth'], activeConnectors: ['app-api', 'app-auth'],
      nodeStates: { api: 'degraded' }, nodeNotes: { app: 'note.refreshing' }, packets: [pk('x', 'app-api', 'packet.401', 'error', 'reverse'), pk('f', 'app-auth', 'packet.refresh')],
    },
  ],
};
