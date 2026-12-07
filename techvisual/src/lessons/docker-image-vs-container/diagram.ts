import type { DiagramConfig, Packet } from '../../engine';

const p = (id: string, connectorId: string, labelKey: string, direction: Packet['direction'] = 'forward'): Packet => ({
  id, connectorId, direction, labelKey, tone: 'request',
});

const containerLabels = { healthy: 'state.running', degraded: 'state.notCreated', down: 'state.removed' };

export const diagram: DiagramConfig = {
  scene: {
    width: 720,
    height: 330,
    tallNodes: true,
    nodes: [
      { id: 'dockerfile', kind: 'file', x: 100, y: 70, labelKey: 'node.dockerfile', noteKey: 'note.recipe', stateLabelKeys: { healthy: 'state.textFile' } },
      { id: 'image', kind: 'image', x: 360, y: 70, labelKey: 'node.image', stateLabelKeys: { healthy: 'state.readOnly' } },
      { id: 'registry', kind: 'registry', x: 620, y: 70, labelKey: 'node.registry', stateLabelKeys: { healthy: 'state.storage' } },
      { id: 'c1', kind: 'container', x: 230, y: 260, labelKey: 'node.c1', state: 'degraded', stateLabelKeys: containerLabels },
      { id: 'c2', kind: 'container', x: 490, y: 260, labelKey: 'node.c2', state: 'degraded', stateLabelKeys: containerLabels },
    ],
    connectors: [
      { id: 'df-image', from: 'dockerfile', to: 'image' },
      { id: 'image-registry', from: 'image', to: 'registry' },
      { id: 'image-c1', from: 'image', to: 'c1' },
      { id: 'image-c2', from: 'image', to: 'c2' },
    ],
    compact: {
      width: 360,
      height: 520,
      positions: {
        dockerfile: { x: 82, y: 60 },
        image: { x: 82, y: 250 },
        registry: { x: 278, y: 150 },
        c1: { x: 82, y: 450 },
        c2: { x: 278, y: 400 },
      },
    },
  },
  steps: [
    { id: 'intro', descriptionKey: 'step.intro', whyKey: 'why.intro', activeNodes: ['dockerfile'] },
    {
      id: 'build',
      descriptionKey: 'step.build', whyKey: 'why.build',
      activeConnectors: ['df-image'],
      packets: [p('b', 'df-image', 'packet.build')],
      nodeNotes: { image: 'note.layers' },
    },
    { id: 'readonly', descriptionKey: 'step.readonly', whyKey: 'why.readonly', activeNodes: ['image'] },
    { id: 'push', descriptionKey: 'step.push', whyKey: 'why.push', activeConnectors: ['image-registry'], packets: [p('push', 'image-registry', 'packet.push')], nodeNotes: { registry: 'note.stored' } },
    { id: 'pull', descriptionKey: 'step.pull', whyKey: 'why.pull', activeConnectors: ['image-registry'], packets: [p('pull', 'image-registry', 'packet.pull', 'reverse')] },
    {
      id: 'run1',
      descriptionKey: 'step.run1', whyKey: 'why.run1',
      activeNodes: ['c1'],
      activeConnectors: ['image-c1'],
      packets: [p('r1', 'image-c1', 'packet.run')],
      nodeStates: { c1: 'healthy' },
      nodeNotes: { c1: 'note.writable' },
    },
    {
      id: 'run2',
      descriptionKey: 'step.run2', whyKey: 'why.run2',
      activeNodes: ['c2'],
      activeConnectors: ['image-c2'],
      packets: [p('r2', 'image-c2', 'packet.run')],
      nodeStates: { c2: 'healthy' },
      nodeNotes: { c2: 'note.writable' },
    },
    { id: 'write', descriptionKey: 'step.write', whyKey: 'why.write', activeNodes: ['c1'], nodeNotes: { c1: 'note.oneFile' } },
    { id: 'remove', descriptionKey: 'step.remove', whyKey: 'why.remove', activeNodes: ['c1'], nodeStates: { c1: 'down' }, nodeNotes: { c1: 'note.fileLost' } },
    {
      id: 'fresh',
      descriptionKey: 'step.fresh', whyKey: 'why.fresh',
      activeNodes: ['c1'],
      activeConnectors: ['image-c1'],
      packets: [p('r3', 'image-c1', 'packet.run')],
      nodeStates: { c1: 'healthy' },
      nodeNotes: { c1: 'note.clean' },
    },
  ],
};
