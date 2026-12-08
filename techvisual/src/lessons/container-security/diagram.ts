import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'attacker', kind: 'client', x: 100, y: 190, labelKey: 'node.attacker', noteKey: 'note.attacker' },
      { id: 'app', kind: 'container', x: 400, y: 70, labelKey: 'node.app', noteKey: 'note.app' },
      { id: 'scan', kind: 'test', x: 400, y: 310, labelKey: 'node.scan', noteKey: 'note.scan' },
      { id: 'host', kind: 'server', x: 700, y: 190, labelKey: 'node.host', noteKey: 'note.host' },
    ],
    connectors: [
      { id: 'attacker-app', from: 'attacker', to: 'app' },
      { id: 'attacker-scan', from: 'attacker', to: 'scan' },
      { id: 'app-host', from: 'app', to: 'host' },
      { id: 'scan-host', from: 'scan', to: 'host' },
    ],
    compact: { width: 360, height: 540, positions: { attacker: { x: 180, y: 60 }, app: { x: 90, y: 260 }, scan: { x: 270, y: 260 }, host: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'exploit', descriptionKey: 'step.exploit', whyKey: 'why.exploit', activeNodes: ["attacker", "app"], activeConnectors: ["attacker-app"], nodeNotes: { app: 'n.exploit.app' }, packets: [pk('exploit0', 'attacker-app', 'p.exploit.0', 'error', 'forward')] },
    { id: 'limits', descriptionKey: 'step.limits', whyKey: 'why.limits', activeNodes: ["app"], activeConnectors: [], nodeNotes: { app: 'n.limits.app' } },
    { id: 'escape', descriptionKey: 'step.escape', whyKey: 'why.escape', activeNodes: ["app", "host"], activeConnectors: ["app-host"], nodeNotes: { host: 'n.escape.host' }, packets: [pk('escape0', 'app-host', 'p.escape.0', 'error', 'forward')] },
    { id: 'scan', descriptionKey: 'step.scan', whyKey: 'why.scan', activeNodes: ["scan", "host"], activeConnectors: ["scan-host"], nodeNotes: { scan: 'n.scan.scan' }, packets: [pk('scan0', 'scan-host', 'p.scan.0', 'request', 'forward')] },
  ],
};
