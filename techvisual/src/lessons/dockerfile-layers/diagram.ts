import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 320,
    tallNodes: true,
    nodes: [
      { id: 'dockerfile', kind: 'file', x: 80, y: 160, labelKey: 'node.dockerfile', noteKey: 'note.sixLines' },
      { id: 'builder', kind: 'tool', x: 290, y: 160, labelKey: 'node.builder' },
      { id: 'cache', kind: 'cache', x: 290, y: 280, labelKey: 'node.cache' },
      { id: 'image', kind: 'image', x: 500, y: 160, labelKey: 'node.image' },
      { id: 'registry', kind: 'registry', x: 690, y: 160, labelKey: 'node.registry' },
    ],
    connectors: [
      { id: 'd-b', from: 'dockerfile', to: 'builder' },
      { id: 'b-c', from: 'builder', to: 'cache' },
      { id: 'b-i', from: 'builder', to: 'image' },
      { id: 'i-r', from: 'image', to: 'registry' },
    ],
    compact: {
      width: 360,
      height: 540,
      positions: { dockerfile: { x: 90, y: 70 }, builder: { x: 180, y: 220 }, cache: { x: 290, y: 70 }, image: { x: 90, y: 400 }, registry: { x: 280, y: 400 } },
    },
  },
  steps: [
    { id: 'read', descriptionKey: 'step.read', whyKey: 'why.read', activeNodes: ['dockerfile', 'builder'], activeConnectors: ['d-b'], packets: [pk('a', 'd-b', 'packet.instructions')] },
    { id: 'base', descriptionKey: 'step.base', whyKey: 'why.base', activeNodes: ['builder', 'image'], nodeNotes: { image: 'note.layer1' } },
    { id: 'deps', descriptionKey: 'step.deps', whyKey: 'why.deps', activeNodes: ['builder', 'image'], activeConnectors: ['b-i'], packets: [pk('b', 'b-i', 'packet.layer')], nodeNotes: { builder: 'note.npmCi', image: 'note.layers4' } },
    { id: 'source', descriptionKey: 'step.source', whyKey: 'why.source', activeNodes: ['builder', 'image'], activeConnectors: ['b-i'], packets: [pk('c', 'b-i', 'packet.layer')], nodeNotes: { image: 'note.layers6' } },
    { id: 'push', descriptionKey: 'step.push', whyKey: 'why.push', activeNodes: ['image', 'registry'], activeConnectors: ['i-r'], packets: [pk('d', 'i-r', 'packet.push')], nodeNotes: { registry: 'note.tagged' } },
    { id: 'edit', descriptionKey: 'step.edit', whyKey: 'why.edit', activeNodes: ['dockerfile'], nodeNotes: { dockerfile: 'note.srcChanged' } },
    { id: 'rebuild', descriptionKey: 'step.rebuild', whyKey: 'why.rebuild', activeNodes: ['builder', 'cache'], activeConnectors: ['b-c'], packets: [pk('e', 'b-c', 'packet.lookup'), pk('f', 'b-c', 'packet.hit', 'response', 'reverse')], nodeNotes: { cache: 'note.hit4' } },
    { id: 'fast', descriptionKey: 'step.fast', whyKey: 'why.fast', activeNodes: ['builder', 'image', 'registry'], activeConnectors: ['b-i', 'i-r'], packets: [pk('g', 'b-i', 'packet.layer'), pk('h', 'i-r', 'packet.pushTwo')], nodeNotes: { builder: 'note.seconds', registry: 'note.onlyNew' } },
  ],
};
