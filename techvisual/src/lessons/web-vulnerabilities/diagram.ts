import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'attacker', kind: 'client', x: 100, y: 190, labelKey: 'node.attacker', noteKey: 'note.attacker' },
      { id: 'app', kind: 'server', x: 400, y: 70, labelKey: 'node.app', noteKey: 'note.app' },
      { id: 'victim', kind: 'client', x: 400, y: 310, labelKey: 'node.victim', noteKey: 'note.victim' },
      { id: 'db', kind: 'database', x: 700, y: 190, labelKey: 'node.db', noteKey: 'note.db' },
    ],
    connectors: [
      { id: 'attacker-app', from: 'attacker', to: 'app' },
      { id: 'attacker-victim', from: 'attacker', to: 'victim' },
      { id: 'app-db', from: 'app', to: 'db' },
      { id: 'victim-db', from: 'victim', to: 'db' },
    ],
    compact: { width: 360, height: 540, positions: { attacker: { x: 180, y: 60 }, app: { x: 90, y: 260 }, victim: { x: 270, y: 260 }, db: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'sqli', descriptionKey: 'step.sqli', whyKey: 'why.sqli', activeNodes: ["attacker", "app", "db"], activeConnectors: ["attacker-app", "app-db"], nodeNotes: { db: 'n.sqli.db' }, packets: [pk('sqli0', 'attacker-app', 'p.sqli.0', 'request', 'forward'), pk('sqli1', 'app-db', 'p.sqli.1', 'error', 'forward')] },
    { id: 'param', descriptionKey: 'step.param', whyKey: 'why.param', activeNodes: ["app", "db"], activeConnectors: ["app-db"], nodeNotes: { db: 'n.param.db' }, packets: [pk('param0', 'app-db', 'p.param.0', 'request', 'forward')] },
    { id: 'xss', descriptionKey: 'step.xss', whyKey: 'why.xss', activeNodes: ["attacker", "victim"], activeConnectors: ["attacker-victim"], nodeNotes: { victim: 'n.xss.victim' }, packets: [pk('xss0', 'attacker-victim', 'p.xss.0', 'error', 'forward')] },
    { id: 'csrf', descriptionKey: 'step.csrf', whyKey: 'why.csrf', activeNodes: ["victim", "db"], activeConnectors: ["victim-db"], nodeNotes: { victim: 'n.csrf.victim' }, packets: [pk('csrf0', 'victim-db', 'p.csrf.0', 'error', 'forward')] },
  ],
};
