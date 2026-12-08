import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'user', kind: 'person', x: 100, y: 190, labelKey: 'node.user', noteKey: 'note.user' },
      { id: 'html', kind: 'file', x: 400, y: 70, labelKey: 'node.html', noteKey: 'note.html' },
      { id: 'tree', kind: 'object', x: 400, y: 310, labelKey: 'node.tree', noteKey: 'note.tree' },
      { id: 'sr', kind: 'tool', x: 700, y: 190, labelKey: 'node.sr', noteKey: 'note.sr' },
    ],
    connectors: [
      { id: 'user-html', from: 'user', to: 'html' },
      { id: 'user-tree', from: 'user', to: 'tree' },
      { id: 'html-sr', from: 'html', to: 'sr' },
      { id: 'tree-sr', from: 'tree', to: 'sr' },
    ],
    compact: { width: 360, height: 540, positions: { user: { x: 180, y: 60 }, html: { x: 90, y: 260 }, tree: { x: 270, y: 260 }, sr: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'html', descriptionKey: 'step.html', whyKey: 'why.html', activeNodes: ["user", "html"], activeConnectors: ["user-html"], nodeNotes: { html: 'n.html.html' }, packets: [pk('html0', 'user-html', 'p.html.0', 'request', 'forward')] },
    { id: 'tree', descriptionKey: 'step.tree', whyKey: 'why.tree', activeNodes: ["user", "tree"], activeConnectors: ["user-tree"], nodeNotes: { tree: 'n.tree.tree' }, packets: [pk('tree0', 'user-tree', 'p.tree.0', 'request', 'forward')] },
    { id: 'speak', descriptionKey: 'step.speak', whyKey: 'why.speak', activeNodes: ["html", "sr"], activeConnectors: ["html-sr"], nodeNotes: { sr: 'n.speak.sr' }, packets: [pk('speak0', 'html-sr', 'p.speak.0', 'response', 'forward')] },
    { id: 'test', descriptionKey: 'step.test', whyKey: 'why.test', activeNodes: ["tree", "sr"], activeConnectors: ["tree-sr"], nodeNotes: { sr: 'n.test.sr' }, packets: [pk('test0', 'tree-sr', 'p.test.0', 'request', 'forward')] },
  ],
};
