import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'user', kind: 'client', x: 100, y: 190, labelKey: 'node.user', noteKey: 'note.user' },
      { id: 'lb', kind: 'loadBalancer', x: 400, y: 70, labelKey: 'node.lb', noteKey: 'note.lb' },
      { id: 'nat', kind: 'generic', x: 400, y: 310, labelKey: 'node.nat', noteKey: 'note.nat' },
      { id: 'app', kind: 'server', x: 700, y: 190, labelKey: 'node.app', noteKey: 'note.app' },
    ],
    connectors: [
      { id: 'user-lb', from: 'user', to: 'lb' },
      { id: 'user-nat', from: 'user', to: 'nat' },
      { id: 'lb-app', from: 'lb', to: 'app' },
      { id: 'nat-app', from: 'nat', to: 'app' },
    ],
    compact: { width: 360, height: 540, positions: { user: { x: 180, y: 60 }, lb: { x: 90, y: 260 }, nat: { x: 270, y: 260 }, app: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'igw', descriptionKey: 'step.igw', whyKey: 'why.igw', activeNodes: ["user", "lb"], activeConnectors: ["user-lb"], nodeNotes: { lb: 'n.igw.lb' }, packets: [pk('igw0', 'user-lb', 'p.igw.0', 'request', 'forward')] },
    { id: 'sg', descriptionKey: 'step.sg', whyKey: 'why.sg', activeNodes: ["lb", "app"], activeConnectors: ["lb-app"], nodeNotes: { app: 'n.sg.app' }, packets: [pk('sg0', 'lb-app', 'p.sg.0', 'request', 'forward')] },
    { id: 'private', descriptionKey: 'step.private', whyKey: 'why.private', activeNodes: ["user", "app"], activeConnectors: [], nodeNotes: { app: 'n.private.app' } },
    { id: 'natOut', descriptionKey: 'step.natOut', whyKey: 'why.natOut', activeNodes: ["nat", "app"], activeConnectors: ["nat-app"], nodeNotes: { nat: 'n.natOut.nat' }, packets: [pk('natOut0', 'nat-app', 'p.natOut.0', 'request', 'reverse')] },
  ],
};
