import type { DiagramConfig, Packet } from '../../engine';

const req = (id: string, connectorId: string, labelKey = 'packet.request'): Packet => ({
  id, connectorId, direction: 'forward', tone: 'request', labelKey,
});
const res = (id: string, connectorId: string): Packet => ({
  id, connectorId, direction: 'reverse', tone: 'response', labelKey: 'packet.response',
});
const check = (id: string, connectorId: string): Packet => req(id, connectorId, 'packet.healthCheck');

export const diagram: DiagramConfig = {
  scene: {
    width: 720,
    height: 320,
    nodes: [
      { id: 'users', kind: 'client', x: 90, y: 160, labelKey: 'node.users' },
      { id: 'lb', kind: 'loadBalancer', x: 340, y: 160, labelKey: 'node.lb' },
      { id: 's1', kind: 'server', x: 620, y: 55, labelKey: 'node.s1' },
      { id: 's2', kind: 'server', x: 620, y: 160, labelKey: 'node.s2' },
      { id: 's3', kind: 'server', x: 620, y: 265, labelKey: 'node.s3' },
    ],
    connectors: [
      { id: 'users-lb', from: 'users', to: 'lb' },
      { id: 'lb-s1', from: 'lb', to: 's1' },
      { id: 'lb-s2', from: 'lb', to: 's2' },
      { id: 'lb-s3', from: 'lb', to: 's3' },
    ],
    compact: {
      width: 360,
      height: 420,
      positions: {
        users: { x: 82, y: 60 },
        lb: { x: 82, y: 250 },
        s1: { x: 278, y: 120 },
        s2: { x: 278, y: 250 },
        s3: { x: 278, y: 380 },
      },
    },
  },
  steps: [
    { id: 'intro', descriptionKey: 'step.intro', whyKey: 'why.intro', activeNodes: ['lb'] },
    { id: 'arrive', descriptionKey: 'step.arrive', whyKey: 'why.arrive', activeConnectors: ['users-lb'], packets: [req('r1', 'users-lb')] },
    { id: 'to-s1', descriptionKey: 'step.toS1', whyKey: 'why.to-s1', activeNodes: ['lb', 's1'], activeConnectors: ['lb-s1'], packets: [req('r1b', 'lb-s1')] },
    { id: 'reply', descriptionKey: 'step.reply', whyKey: 'why.reply', activeConnectors: ['lb-s1', 'users-lb'], packets: [res('a1', 'lb-s1'), res('a1b', 'users-lb')] },
    { id: 'to-s2', descriptionKey: 'step.toS2', whyKey: 'why.to-s2', activeNodes: ['s2'], activeConnectors: ['lb-s2'], packets: [req('r2', 'lb-s2')] },
    { id: 'to-s3', descriptionKey: 'step.toS3', whyKey: 'why.to-s3', activeNodes: ['s3'], activeConnectors: ['lb-s3'], packets: [req('r3', 'lb-s3')] },
    {
      id: 'checks',
      descriptionKey: 'step.checks', whyKey: 'why.checks',
      activeNodes: ['lb'],
      packets: [check('h1', 'lb-s1'), check('h2', 'lb-s2'), check('h3', 'lb-s3')],
    },
    { id: 'crash', descriptionKey: 'step.crash', whyKey: 'why.crash', activeNodes: ['s2'], nodeStates: { s2: 'down' } },
    {
      id: 'detect',
      descriptionKey: 'step.detect', whyKey: 'why.detect',
      activeNodes: ['lb', 's2'],
      activeConnectors: ['lb-s2'],
      packets: [{ id: 'hf', connectorId: 'lb-s2', direction: 'forward', tone: 'error', labelKey: 'packet.noReply' }],
    },
    {
      id: 'reroute',
      descriptionKey: 'step.reroute', whyKey: 'why.reroute',
      activeConnectors: ['lb-s1', 'lb-s3'],
      packets: [req('r4', 'lb-s1'), req('r5', 'lb-s3')],
    },
    {
      id: 'recover',
      descriptionKey: 'step.recover', whyKey: 'why.recover',
      activeNodes: ['s2'],
      activeConnectors: ['lb-s2'],
      nodeStates: { s2: 'healthy' },
      packets: [check('h4', 'lb-s2')],
    },
    {
      id: 'balanced',
      descriptionKey: 'step.balanced', whyKey: 'why.balanced',
      activeConnectors: ['lb-s1', 'lb-s2', 'lb-s3'],
      packets: [req('r6', 'lb-s1'), req('r7', 'lb-s2'), req('r8', 'lb-s3')],
    },
  ],
};
