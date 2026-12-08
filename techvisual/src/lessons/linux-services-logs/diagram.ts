import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'client', x: 110, y: 190, labelKey: 'node.you', noteKey: 'note.you' },
      { id: 'systemd', kind: 'server', x: 390, y: 80, labelKey: 'node.systemd', noteKey: 'note.systemd' },
      { id: 'app', kind: 'function', x: 660, y: 80, labelKey: 'node.app', noteKey: 'note.inactive', stateLabelKeys: { down: 'state.failed', degraded: 'state.restarting' } },
      { id: 'journal', kind: 'database', x: 660, y: 300, labelKey: 'node.journal', noteKey: 'note.journal' },
    ],
    connectors: [
      { id: 'you-systemd', from: 'you', to: 'systemd' },
      { id: 'systemd-app', from: 'systemd', to: 'app' },
      { id: 'app-journal', from: 'app', to: 'journal' },
      { id: 'you-journal', from: 'you', to: 'journal' },
    ],
    compact: { width: 360, height: 520, positions: { you: { x: 90, y: 70 }, systemd: { x: 270, y: 70 }, app: { x: 270, y: 300 }, journal: { x: 90, y: 300 } } },
  },
  steps: [
    {
      id: 'start', descriptionKey: 'step.start', whyKey: 'why.start', activeNodes: ['you', 'systemd', 'app'], activeConnectors: ['you-systemd', 'systemd-app'],
      nodeNotes: { you: 'note.start', app: 'note.active' }, packets: [pk('s1', 'you-systemd', 'packet.start'), pk('s2', 'systemd-app', 'packet.exec')],
    },
    {
      id: 'logs', descriptionKey: 'step.logs', whyKey: 'why.logs', activeNodes: ['app', 'journal'], activeConnectors: ['app-journal'],
      nodeNotes: { app: 'note.active' }, packets: [pk('l', 'app-journal', 'packet.stdout')],
    },
    {
      id: 'crash', descriptionKey: 'step.crash', whyKey: 'why.crash', activeNodes: ['systemd', 'app', 'journal'], activeConnectors: ['systemd-app', 'app-journal'],
      nodeStates: { app: 'down' }, nodeNotes: { app: 'note.exit1', journal: 'note.error' },
      packets: [pk('c1', 'app-journal', 'packet.error', 'error'), pk('c2', 'systemd-app', 'packet.exit', 'error', 'reverse')],
    },
    {
      id: 'restart', descriptionKey: 'step.restart', whyKey: 'why.restart', activeNodes: ['systemd', 'app'], activeConnectors: ['systemd-app'],
      nodeStates: { app: 'degraded' }, nodeNotes: { app: 'note.restarting', systemd: 'note.policy' }, packets: [pk('r', 'systemd-app', 'packet.restart')],
    },
    {
      id: 'limit', descriptionKey: 'step.limit', whyKey: 'why.limit', activeNodes: ['systemd', 'app'], activeConnectors: ['systemd-app'],
      nodeStates: { app: 'down' }, nodeNotes: { app: 'note.failed', systemd: 'note.limit' },
    },
    {
      id: 'journalctl', descriptionKey: 'step.journalctl', whyKey: 'why.journalctl', activeNodes: ['you', 'journal'], activeConnectors: ['you-journal'],
      nodeStates: { app: 'down' }, nodeNotes: { you: 'note.journalctl', journal: 'note.error', app: 'note.failed' },
      packets: [pk('j1', 'you-journal', 'packet.query'), pk('j2', 'you-journal', 'packet.errorLine', 'response', 'reverse')],
    },
    {
      id: 'fix', descriptionKey: 'step.fix', whyKey: 'why.fix', activeNodes: ['you', 'systemd', 'app'], activeConnectors: ['you-systemd', 'systemd-app'],
      nodeNotes: { you: 'note.enable', app: 'note.active', systemd: 'note.enabled' }, packets: [pk('f1', 'you-systemd', 'packet.restartCmd'), pk('f2', 'systemd-app', 'packet.exec')],
    },
  ],
};
