import type { DiagramConfig } from '../../engine/types';

// Show separate contributions side by side. Arrows describe the computation.
export const diagram: DiagramConfig = {
  introKey: 'tech.intro',
  scene: {
    width: 620, height: 350, tallNodes: true,
    nodes: [
      { id: 'n0', kind: 'model', x: 96, y: 175, quiet: true, labelKey: 'tech.node0' },
      { id: 'n1', kind: 'test', x: 310, y: 100, quiet: true, labelKey: 'tech.node1' },
      { id: 'n2', kind: 'test', x: 310, y: 250, quiet: true, labelKey: 'tech.node2' },
      { id: 'n3', kind: 'registry', x: 524, y: 175, quiet: true, labelKey: 'tech.node3' },
    ],
    connectors: [
      { id: 'in0', from: 'n0', to: 'n1', directed: true },
      { id: 'out0', from: 'n1', to: 'n3', directed: true },
      { id: 'in1', from: 'n0', to: 'n2', directed: true },
      { id: 'out1', from: 'n2', to: 'n3', directed: true },
    ],
    compact: {
      width: 360, height: 450,
      positions: {
        n0: { x: 180, y: 65 }, n1: { x: 89, y: 225 },
        n2: { x: 271, y: 225 }, n3: { x: 180, y: 385 },
      },
    },
  },
  steps: [
    {
      id: 'prepare', descriptionKey: 'tech.step0', whyKey: 'tech.why0', activeNodes: ['n0'],
      nodeNotes: { n0: 'tech.note0' },
    },
    {
      id: 'split', descriptionKey: 'tech.step1', whyKey: 'tech.why1',
      activeNodes: ['n1', 'n2'],
      nodeNotes: { n1: 'tech.note1', n2: 'tech.note2' },
      activeConnectors: ['in0', 'in1'],
      packets: [
        { id: 'p0', connectorId: 'in0', direction: 'forward', tone: 'request' },
        { id: 'p1', connectorId: 'in1', direction: 'forward', tone: 'request' },
      ],
    },
    {
      id: 'compare', descriptionKey: 'tech.step2', whyKey: 'tech.why2', activeNodes: ['n3'],
      nodeNotes: { n3: 'tech.note3' },
      activeConnectors: ['out0', 'out1'],
      packets: [
        { id: 's0', connectorId: 'out0', direction: 'forward', tone: 'response' },
        { id: 's1', connectorId: 'out1', direction: 'forward', tone: 'response' },
      ],
    },
  ],
};
