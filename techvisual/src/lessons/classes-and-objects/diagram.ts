import type { DiagramConfig } from '../../engine';

const obj = { healthy: 'state.object' };
const cls = { healthy: 'state.class' };

export const diagram: DiagramConfig = {
  scene: {
    width: 720,
    height: 330,
    tallNodes: true,
    nodes: [
      { id: 'account', kind: 'class', x: 190, y: 70, labelKey: 'node.account', noteKey: 'note.accountMembers', stateLabelKeys: cls },
      { id: 'savings', kind: 'class', x: 560, y: 70, labelKey: 'node.savings', noteKey: 'note.savingsMembers', stateLabelKeys: cls, hidden: true },
      { id: 'a', kind: 'object', x: 90, y: 260, labelKey: 'node.a', noteKey: 'note.balance0', stateLabelKeys: obj, hidden: true },
      { id: 'b', kind: 'object', x: 300, y: 260, labelKey: 'node.b', noteKey: 'note.balance0', stateLabelKeys: obj, hidden: true },
      { id: 's', kind: 'object', x: 560, y: 260, labelKey: 'node.s', noteKey: 'note.balance1000', stateLabelKeys: obj, hidden: true },
    ],
    connectors: [
      { id: 'account-a', from: 'account', to: 'a', directed: true },
      { id: 'account-b', from: 'account', to: 'b', directed: true },
      { id: 'savings-account', from: 'savings', to: 'account', directed: true, labelKey: 'conn.extends' },
      { id: 'savings-s', from: 'savings', to: 's', directed: true },
    ],
    compact: {
      width: 360,
      height: 500,
      positions: { account: { x: 90, y: 70 }, a: { x: 90, y: 250 }, b: { x: 270, y: 70 }, savings: { x: 270, y: 250 }, s: { x: 90, y: 430 } },
    },
  },
  steps: [
    { id: 'class', descriptionKey: 'step.class', whyKey: 'why.class', activeNodes: ['account'] },
    {
      id: 'newA',
      descriptionKey: 'step.newA', whyKey: 'why.newA',
      nodeVisibility: { a: true },
      activeNodes: ['a'],
      packets: [{ id: 'n1', connectorId: 'account-a', direction: 'forward', labelKey: 'packet.new' }],
    },
    {
      id: 'newB',
      descriptionKey: 'step.newB', whyKey: 'why.newB',
      nodeVisibility: { b: true },
      activeNodes: ['b'],
      packets: [{ id: 'n2', connectorId: 'account-b', direction: 'forward', labelKey: 'packet.new' }],
    },
    { id: 'deposit', descriptionKey: 'step.deposit', whyKey: 'why.deposit', activeNodes: ['a'], nodeNotes: { a: 'note.balance500' } },
    { id: 'encapsulation', descriptionKey: 'step.encapsulation', whyKey: 'why.encapsulation', activeNodes: ['account'], nodeNotes: { account: 'note.private' } },
    {
      id: 'inherit',
      descriptionKey: 'step.inherit', whyKey: 'why.inherit',
      nodeVisibility: { savings: true },
      activeNodes: ['savings'],
      activeConnectors: ['savings-account'],
    },
    {
      id: 'newS',
      descriptionKey: 'step.newS', whyKey: 'why.newS',
      nodeVisibility: { s: true },
      activeNodes: ['s'],
      packets: [{ id: 'n3', connectorId: 'savings-s', direction: 'forward', labelKey: 'packet.new' }],
    },
    {
      id: 'polymorphism',
      descriptionKey: 'step.polymorphism', whyKey: 'why.polymorphism',
      activeNodes: ['a', 'b', 's'],
      nodeNotes: { s: 'note.balance1010' },
    },
  ],
};
