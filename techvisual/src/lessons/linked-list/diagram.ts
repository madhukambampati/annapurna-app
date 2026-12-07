import type { DiagramConfig } from '../../engine';

const node = { healthy: 'state.node', down: 'state.removed' };

/** head → 10 → 20 → 30; insert 15 after 10 (in the safe order), then delete 20. */
export const diagram: DiagramConfig = {
  scene: {
    width: 720,
    height: 410,
    tallNodes: true,
    nodes: [
      { id: 'head', kind: 'generic', x: 100, y: 70, labelKey: 'node.head', noteKey: 'note.head', stateLabelKeys: { healthy: 'state.pointer' } },
      { id: 'a', kind: 'slot', x: 100, y: 220, labelKey: 'node.a', noteKey: 'note.aNext20', stateLabelKeys: node },
      { id: 'b', kind: 'slot', x: 360, y: 220, labelKey: 'node.b', noteKey: 'note.bNext30', stateLabelKeys: node },
      { id: 'c', kind: 'slot', x: 620, y: 220, labelKey: 'node.c', noteKey: 'note.cNull', stateLabelKeys: node },
      { id: 'x', kind: 'slot', x: 230, y: 350, labelKey: 'node.x', noteKey: 'note.xNone', stateLabelKeys: node, hidden: true },
    ],
    connectors: [
      { id: 'head-a', from: 'head', to: 'a', directed: true },
      { id: 'a-b', from: 'a', to: 'b', directed: true },
      { id: 'b-c', from: 'b', to: 'c', directed: true },
      { id: 'a-x', from: 'a', to: 'x', directed: true, hidden: true },
      { id: 'x-b', from: 'x', to: 'b', directed: true, hidden: true },
      { id: 'x-c', from: 'x', to: 'c', directed: true, hidden: true },
    ],
    compact: {
      width: 360,
      height: 540,
      positions: {
        head: { x: 90, y: 60 },
        a: { x: 90, y: 190 },
        b: { x: 90, y: 330 },
        c: { x: 90, y: 470 },
        x: { x: 270, y: 260 },
      },
    },
  },
  steps: [
    { id: 'list', descriptionKey: 'step.list', whyKey: 'why.list', activeNodes: ['a', 'b', 'c'] },
    {
      id: 'traverse',
      descriptionKey: 'step.traverse', whyKey: 'why.traverse',
      activeNodes: ['c'],
      packets: [
        { id: 't1', connectorId: 'head-a', direction: 'forward', labelKey: 'packet.visit' },
        { id: 't2', connectorId: 'a-b', direction: 'forward', labelKey: 'packet.visit' },
        { id: 't3', connectorId: 'b-c', direction: 'forward', labelKey: 'packet.visit' },
      ],
    },
    { id: 'newNode', descriptionKey: 'step.newNode', whyKey: 'why.newNode', nodeVisibility: { x: true }, activeNodes: ['x'] },
    {
      id: 'linkNew',
      descriptionKey: 'step.linkNew', whyKey: 'why.linkNew',
      connectorVisibility: { 'x-b': true },
      activeNodes: ['x'],
      activeConnectors: ['x-b'],
      nodeNotes: { x: 'note.xNext20' },
    },
    {
      id: 'relink',
      descriptionKey: 'step.relink', whyKey: 'why.relink',
      connectorVisibility: { 'a-b': false, 'a-x': true },
      activeNodes: ['a'],
      activeConnectors: ['a-x'],
      nodeNotes: { a: 'note.aNext15' },
    },
    {
      id: 'delete',
      descriptionKey: 'step.delete', whyKey: 'why.delete',
      connectorVisibility: { 'x-b': false, 'x-c': true },
      activeNodes: ['x'],
      activeConnectors: ['x-c'],
      nodeStates: { b: 'down' },
      nodeNotes: { x: 'note.xNext30', b: 'note.unreachable' },
    },
    { id: 'gone', descriptionKey: 'step.gone', whyKey: 'why.gone', nodeVisibility: { b: false }, activeNodes: ['a', 'x', 'c'] },
    { id: 'cost', descriptionKey: 'step.cost', whyKey: 'why.cost', activeNodes: ['head'] },
  ],
};
