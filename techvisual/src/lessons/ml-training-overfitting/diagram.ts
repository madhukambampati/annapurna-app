import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'data', kind: 'database', x: 100, y: 190, labelKey: 'node.data', noteKey: 'note.data' },
      { id: 'train', kind: 'function', x: 400, y: 70, labelKey: 'node.train', noteKey: 'note.train' },
      { id: 'val', kind: 'checklist', x: 400, y: 310, labelKey: 'node.val', noteKey: 'note.val' },
      { id: 'test', kind: 'test', x: 700, y: 190, labelKey: 'node.test', noteKey: 'note.test' },
    ],
    connectors: [
      { id: 'data-train', from: 'data', to: 'train' },
      { id: 'data-val', from: 'data', to: 'val' },
      { id: 'train-test', from: 'train', to: 'test' },
      { id: 'val-test', from: 'val', to: 'test' },
    ],
    compact: { width: 360, height: 540, positions: { data: { x: 180, y: 60 }, train: { x: 90, y: 260 }, val: { x: 270, y: 260 }, test: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'split', descriptionKey: 'step.split', whyKey: 'why.split', activeNodes: ["data", "train"], activeConnectors: ["data-train"], nodeNotes: { train: 'n.split.train' }, packets: [pk('split0', 'data-train', 'p.split.0', 'request', 'forward')] },
    { id: 'learn', descriptionKey: 'step.learn', whyKey: 'why.learn', activeNodes: ["data", "val"], activeConnectors: ["data-val"], nodeNotes: { val: 'n.learn.val' }, packets: [pk('learn0', 'data-val', 'p.learn.0', 'request', 'forward')] },
    { id: 'tune', descriptionKey: 'step.tune', whyKey: 'why.tune', activeNodes: ["train", "test"], activeConnectors: ["train-test"], nodeNotes: { test: 'n.tune.test' }, packets: [pk('tune0', 'train-test', 'p.tune.0', 'request', 'forward')] },
    { id: 'test', descriptionKey: 'step.test', whyKey: 'why.test', activeNodes: ["val", "test"], activeConnectors: ["val-test"], nodeNotes: { test: 'n.test.test' }, packets: [pk('test0', 'val-test', 'p.test.0', 'response', 'reverse')] },
  ],
};
