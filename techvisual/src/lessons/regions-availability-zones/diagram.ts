import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request'): Packet => ({ id, connectorId, direction: 'forward', tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 360,
    tallNodes: true,
    nodes: [
      { id: 'users', kind: 'client', x: 80, y: 180, labelKey: 'node.users' },
      { id: 'lb', kind: 'loadBalancer', x: 250, y: 180, labelKey: 'node.lb' },
      { id: 'azA', kind: 'server', x: 450, y: 70, labelKey: 'node.azA', noteKey: 'note.two' },
      { id: 'azB', kind: 'server', x: 450, y: 180, labelKey: 'node.azB', noteKey: 'note.two' },
      { id: 'azC', kind: 'server', x: 450, y: 290, labelKey: 'node.azC', noteKey: 'note.two' },
      { id: 'dbA', kind: 'database', x: 670, y: 110, labelKey: 'node.dbA', noteKey: 'note.primary' },
      { id: 'dbB', kind: 'database', x: 670, y: 260, labelKey: 'node.dbB', noteKey: 'note.standby' },
    ],
    connectors: [
      { id: 'u-lb', from: 'users', to: 'lb' },
      { id: 'lb-a', from: 'lb', to: 'azA' },
      { id: 'lb-b', from: 'lb', to: 'azB' },
      { id: 'lb-c', from: 'lb', to: 'azC' },
      { id: 'a-db', from: 'azA', to: 'dbA' },
      { id: 'b-db', from: 'azB', to: 'dbA' },
      { id: 'c-db', from: 'azC', to: 'dbA' },
      { id: 'rep', from: 'dbA', to: 'dbB' },
      { id: 'b-dbB', from: 'azB', to: 'dbB', hidden: true },
      { id: 'c-dbB', from: 'azC', to: 'dbB', hidden: true },
    ],
    compact: {
      width: 360,
      height: 600,
      positions: { users: { x: 180, y: 50 }, lb: { x: 180, y: 170 }, azA: { x: 90, y: 290 }, azB: { x: 180, y: 530 }, azC: { x: 270, y: 290 }, dbA: { x: 90, y: 410 }, dbB: { x: 270, y: 410 } },
    },
  },
  steps: [
    { id: 'spread', descriptionKey: 'step.spread', whyKey: 'why.spread', activeNodes: ['users', 'lb', 'azA', 'azB', 'azC'], activeConnectors: ['u-lb', 'lb-a', 'lb-b', 'lb-c'], packets: [pk('u', 'u-lb', 'packet.req'), pk('a', 'lb-a', 'packet.req'), pk('b', 'lb-b', 'packet.req'), pk('c', 'lb-c', 'packet.req')] },
    { id: 'db', descriptionKey: 'step.db', whyKey: 'why.db', activeNodes: ['azA', 'azB', 'azC', 'dbA'], activeConnectors: ['a-db', 'b-db', 'c-db'], packets: [pk('d1', 'a-db', 'packet.query'), pk('d2', 'b-db', 'packet.query')] },
    { id: 'replicate', descriptionKey: 'step.replicate', whyKey: 'why.replicate', activeNodes: ['dbA', 'dbB'], activeConnectors: ['rep'], packets: [pk('r', 'rep', 'packet.sync')] },
    { id: 'fail', descriptionKey: 'step.fail', whyKey: 'why.fail', activeNodes: ['azA', 'dbA'], nodeStates: { azA: 'down', dbA: 'down' }, nodeNotes: { azA: 'note.zoneDown', dbA: 'note.zoneDown' } },
    { id: 'health', descriptionKey: 'step.health', whyKey: 'why.health', activeNodes: ['lb', 'azB', 'azC'], activeConnectors: ['lb-b', 'lb-c'], packets: [pk('h1', 'lb-b', 'packet.req'), pk('h2', 'lb-c', 'packet.req')], connectorVisibility: { 'lb-a': false } },
    { id: 'failover', descriptionKey: 'step.failover', whyKey: 'why.failover', activeNodes: ['dbB'], nodeNotes: { dbB: 'note.promoted' }, connectorVisibility: { 'b-db': false, 'c-db': false, 'a-db': false, 'b-dbB': true, 'c-dbB': true }, activeConnectors: ['b-dbB', 'c-dbB'], packets: [pk('f1', 'b-dbB', 'packet.query'), pk('f2', 'c-dbB', 'packet.query')] },
    { id: 'reduced', descriptionKey: 'step.reduced', whyKey: 'why.reduced', activeNodes: ['azB', 'azC'], nodeNotes: { azB: 'note.busy', azC: 'note.busy' }, nodeStates: { azB: 'degraded', azC: 'degraded' } },
    { id: 'scale', descriptionKey: 'step.scale', whyKey: 'why.scale', activeNodes: ['azB', 'azC'], nodeNotes: { azB: 'note.three', azC: 'note.three' }, nodeStates: { azB: 'healthy', azC: 'healthy' } },
  ],
};
