import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'browser', kind: 'client', x: 110, y: 200, labelKey: 'node.browser', noteKey: 'note.browser' },
      { id: 'server', kind: 'server', x: 670, y: 200, labelKey: 'node.server', noteKey: 'note.server' },
      { id: 'trust', kind: 'checklist', x: 390, y: 60, labelKey: 'node.trust', noteKey: 'note.trust' },
      { id: 'attacker', kind: 'person', x: 390, y: 340, labelKey: 'node.attacker', noteKey: 'note.attacker', hidden: true, stateLabelKeys: { down: 'state.rejected' } },
    ],
    connectors: [
      { id: 'browser-server', from: 'browser', to: 'server' },
      { id: 'browser-trust', from: 'browser', to: 'trust' },
      { id: 'browser-attacker', from: 'browser', to: 'attacker' },
    ],
    compact: { width: 360, height: 380, positions: { browser: { x: 90, y: 70 }, server: { x: 270, y: 70 }, trust: { x: 90, y: 290 }, attacker: { x: 270, y: 290 } } },
  },
  steps: [
    { id: 'hello', descriptionKey: 'step.hello', whyKey: 'why.hello', activeNodes: ['browser', 'server'], activeConnectors: ['browser-server'], packets: [pk('h', 'browser-server', 'packet.hello')] },
    {
      id: 'cert', descriptionKey: 'step.cert', whyKey: 'why.cert', activeNodes: ['server', 'browser'], activeConnectors: ['browser-server'],
      packets: [pk('c', 'browser-server', 'packet.cert', 'response', 'reverse')],
    },
    {
      id: 'verify', descriptionKey: 'step.verify', whyKey: 'why.verify', activeNodes: ['browser', 'trust'], activeConnectors: ['browser-trust'],
      nodeNotes: { browser: 'note.checks', trust: 'note.signed' }, packets: [pk('v', 'browser-trust', 'packet.check')],
    },
    {
      id: 'keys', descriptionKey: 'step.keys', whyKey: 'why.keys', activeNodes: ['browser', 'server'], activeConnectors: ['browser-server'],
      nodeNotes: { browser: 'note.sessionKey', server: 'note.sessionKey' }, packets: [pk('k', 'browser-server', 'packet.finished')],
    },
    {
      id: 'request', descriptionKey: 'step.request', whyKey: 'why.request', activeNodes: ['browser', 'server'], activeConnectors: ['browser-server'],
      nodeNotes: { browser: 'note.sessionKey', server: 'note.sessionKey' }, packets: [pk('g', 'browser-server', 'packet.encrypted'), pk('r', 'browser-server', 'packet.encryptedResp', 'response', 'reverse')],
    },
    {
      id: 'mitm', descriptionKey: 'step.mitm', whyKey: 'why.mitm', activeNodes: ['browser', 'attacker'], activeConnectors: ['browser-attacker'],
      nodeVisibility: { attacker: true }, nodeStates: { attacker: 'down' }, nodeNotes: { browser: 'note.warning', attacker: 'note.fakeCert' },
      packets: [pk('f', 'browser-attacker', 'packet.fakeCert', 'error', 'reverse')],
    },
  ],
};
