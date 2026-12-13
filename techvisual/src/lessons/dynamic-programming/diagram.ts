import type { DiagramConfig } from '../../engine';

export const diagram: DiagramConfig = {
  introKey: 'tech.intro',
  scene: {
    width: 720, height: 425, tallNodes: true,
    nodes: [
      { id: 'T', kind: 'slot', x: 159, y: 66, quiet: true, labelKey: 'tech.node.T', noteKey: 'tech.start.T' },
      { id: 'M', kind: 'slot', x: 159, y: 212, quiet: true, labelKey: 'tech.node.M', noteKey: 'tech.start.M' },
      { id: 'H', kind: 'slot', x: 159, y: 358, quiet: true, labelKey: 'tech.node.H', noteKey: 'tech.start.H' },
      { id: 'F', kind: 'cache', x: 570, y: 212, quiet: true, labelKey: 'tech.node.F', noteKey: 'tech.start.F', stateLabelKeys: { degraded: 'tech.warning.F' } },
    ],
    connectors: [
      { id: 'TF', from: 'T', to: 'F', directed: true },
      { id: 'MF', from: 'M', to: 'F', directed: true },
      { id: 'HF', from: 'H', to: 'F', directed: true },
    ],
    compact: {
      width: 360, height: 430,
      positions: {
        T: { x: 86, y: 62 },
        M: { x: 86, y: 215 },
        H: { x: 86, y: 368 },
        F: { x: 274, y: 215 },
      },
    },
  },
  steps: [
    {
      id: 'base',
      descriptionKey: 'tech.step.base',
      whyKey: 'tech.why.base',
      activeNodes: ['T'],
      nodeNotes: { T: 'tech.note.baseT' },
    },
    {
      id: 'three',
      descriptionKey: 'tech.step.three',
      whyKey: 'tech.why.three',
      activeNodes: ['M'],
      nodeNotes: { M: 'tech.note.threeM' },
    },
    {
      id: 'five',
      descriptionKey: 'tech.step.five',
      whyKey: 'tech.why.five',
      activeNodes: ['H'],
      nodeNotes: { H: 'tech.note.fiveH' },
    },
    {
      id: 'largest',
      descriptionKey: 'tech.step.largest',
      whyKey: 'tech.why.largest',
      activeNodes: ['T', 'F'],
      activeConnectors: ['TF'],
      packets: [{ id: 'largest0', connectorId: 'TF', direction: 'forward', tone: 'request', labelKey: 'tech.move.largest0' }],
      nodeNotes: { F: 'tech.note.largestF' },
      nodeStates: { F: 'degraded' },
    },
    {
      id: 'middle',
      descriptionKey: 'tech.step.middle',
      whyKey: 'tech.why.middle',
      activeNodes: ['M', 'F'],
      activeConnectors: ['MF'],
      packets: [{ id: 'middle0', connectorId: 'MF', direction: 'forward', tone: 'request', labelKey: 'tech.move.middle0' }],
      nodeNotes: { F: 'tech.note.middleF' },
    },
    {
      id: 'smallest',
      descriptionKey: 'tech.step.smallest',
      whyKey: 'tech.why.smallest',
      activeNodes: ['H', 'F'],
      activeConnectors: ['HF'],
      packets: [{ id: 'smallest0', connectorId: 'HF', direction: 'forward', tone: 'request', labelKey: 'tech.move.smallest0' }],
      nodeNotes: { F: 'tech.note.smallestF' },
      nodeStates: { F: 'healthy' },
    },
    {
      id: 'restore',
      descriptionKey: 'tech.step.restore',
      whyKey: 'tech.why.restore',
      activeNodes: ['F', 'M'],
      activeConnectors: ['MF'],
      packets: [{ id: 'restore0', connectorId: 'MF', direction: 'reverse', tone: 'response', labelKey: 'tech.move.restore0' }],
      nodeNotes: { F: 'tech.note.restoreF' },
    },
  ],
};
