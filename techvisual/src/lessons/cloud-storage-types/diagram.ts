import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'vm', kind: 'server', x: 100, y: 190, labelKey: 'node.vm', noteKey: 'note.vm' },
      { id: 'block', kind: 'file', x: 400, y: 70, labelKey: 'node.block', noteKey: 'note.block' },
      { id: 'obj', kind: 'file', x: 400, y: 310, labelKey: 'node.obj', noteKey: 'note.obj' },
      { id: 'fs', kind: 'file', x: 700, y: 190, labelKey: 'node.fs', noteKey: 'note.fs' },
    ],
    connectors: [
      { id: 'vm-block', from: 'vm', to: 'block' },
      { id: 'vm-obj', from: 'vm', to: 'obj' },
      { id: 'block-fs', from: 'block', to: 'fs' },
      { id: 'obj-fs', from: 'obj', to: 'fs' },
    ],
    compact: { width: 360, height: 540, positions: { vm: { x: 180, y: 60 }, block: { x: 90, y: 260 }, obj: { x: 270, y: 260 }, fs: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'block', descriptionKey: 'step.block', whyKey: 'why.block', activeNodes: ["vm", "block"], activeConnectors: ["vm-block"], nodeNotes: { block: 'n.block.block' }, packets: [pk('block0', 'vm-block', 'p.block.0', 'request', 'forward')] },
    { id: 'object', descriptionKey: 'step.object', whyKey: 'why.object', activeNodes: ["vm", "obj"], activeConnectors: ["vm-obj"], nodeNotes: { obj: 'n.object.obj' }, packets: [pk('object0', 'vm-obj', 'p.object.0', 'request', 'forward')] },
    { id: 'file', descriptionKey: 'step.file', whyKey: 'why.file', activeNodes: ["block", "fs"], activeConnectors: ["block-fs"], nodeNotes: { fs: 'n.file.fs' } },
    { id: 'lifecycle', descriptionKey: 'step.lifecycle', whyKey: 'why.lifecycle', activeNodes: ["obj", "fs"], activeConnectors: ["obj-fs"], nodeNotes: { obj: 'n.lifecycle.obj' } },
  ],
};
