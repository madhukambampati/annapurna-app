import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'app', kind: 'server', x: 80, y: 170, labelKey: 'node.app', noteKey: 'note.role' },
      { id: 'sts', kind: 'tool', x: 270, y: 70, labelKey: 'node.sts' },
      { id: 'iam', kind: 'tool', x: 470, y: 170, labelKey: 'node.iam' },
      { id: 'policies', kind: 'file', x: 470, y: 300, labelKey: 'node.policies' },
      { id: 's3', kind: 'database', x: 680, y: 170, labelKey: 'node.s3' },
    ],
    connectors: [
      { id: 'a-sts', from: 'app', to: 'sts' },
      { id: 'a-iam', from: 'app', to: 'iam' },
      { id: 'iam-p', from: 'iam', to: 'policies' },
      { id: 'iam-s3', from: 'iam', to: 's3' },
    ],
    compact: {
      width: 360,
      height: 540,
      positions: { app: { x: 90, y: 70 }, sts: { x: 270, y: 70 }, iam: { x: 180, y: 240 }, policies: { x: 80, y: 400 }, s3: { x: 280, y: 400 } },
    },
  },
  steps: [
    { id: 'assume', descriptionKey: 'step.assume', whyKey: 'why.assume', activeNodes: ['app', 'sts'], activeConnectors: ['a-sts'], packets: [pk('a', 'a-sts', 'packet.assume'), pk('b', 'a-sts', 'packet.creds', 'response', 'reverse')], nodeNotes: { app: 'note.creds1h' } },
    { id: 'request', descriptionKey: 'step.request', whyKey: 'why.request', activeNodes: ['app', 'iam'], activeConnectors: ['a-iam'], packets: [pk('c', 'a-iam', 'packet.getObject')] },
    { id: 'authn', descriptionKey: 'step.authn', whyKey: 'why.authn', activeNodes: ['iam'], nodeNotes: { iam: 'note.signature' } },
    { id: 'collect', descriptionKey: 'step.collect', whyKey: 'why.collect', activeNodes: ['iam', 'policies'], activeConnectors: ['iam-p'], packets: [pk('d', 'iam-p', 'packet.lookup')], nodeNotes: { policies: 'note.three' } },
    { id: 'deny', descriptionKey: 'step.deny', whyKey: 'why.deny', activeNodes: ['policies'], nodeNotes: { policies: 'note.noDeny' } },
    { id: 'allow', descriptionKey: 'step.allow', whyKey: 'why.allow', activeNodes: ['policies', 'iam'], nodeNotes: { policies: 'note.allowMatch', iam: 'note.allowed' } },
    { id: 'access', descriptionKey: 'step.access', whyKey: 'why.access', activeNodes: ['iam', 's3', 'app'], activeConnectors: ['iam-s3', 'a-iam'], packets: [pk('e', 'iam-s3', 'packet.getObject'), pk('f', 'a-iam', 'packet.object', 'response', 'reverse')] },
    { id: 'delete', descriptionKey: 'step.delete', whyKey: 'why.delete', activeNodes: ['app', 'iam', 'policies'], activeConnectors: ['a-iam', 'iam-p'], packets: [pk('g', 'a-iam', 'packet.delete'), pk('h', 'a-iam', 'packet.denied', 'error', 'reverse')], nodeNotes: { iam: 'note.implicitDeny', policies: 'note.noAllow' } },
  ],
};
