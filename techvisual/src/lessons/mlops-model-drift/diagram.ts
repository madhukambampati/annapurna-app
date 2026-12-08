import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'train', kind: 'function', x: 100, y: 190, labelKey: 'node.train', noteKey: 'note.train' },
      { id: 'reg', kind: 'registry', x: 400, y: 70, labelKey: 'node.reg', noteKey: 'note.reg' },
      { id: 'mon', kind: 'checklist', x: 400, y: 310, labelKey: 'node.mon', noteKey: 'note.mon' },
      { id: 'serve', kind: 'server', x: 700, y: 190, labelKey: 'node.serve', noteKey: 'note.serve' },
    ],
    connectors: [
      { id: 'train-reg', from: 'train', to: 'reg' },
      { id: 'train-mon', from: 'train', to: 'mon' },
      { id: 'reg-serve', from: 'reg', to: 'serve' },
      { id: 'mon-serve', from: 'mon', to: 'serve' },
    ],
    compact: { width: 360, height: 540, positions: { train: { x: 180, y: 60 }, reg: { x: 90, y: 260 }, mon: { x: 270, y: 260 }, serve: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'train', descriptionKey: 'step.train', whyKey: 'why.train', activeNodes: ["train", "reg"], activeConnectors: ["train-reg"], nodeNotes: { reg: 'n.train.reg' }, packets: [pk('train0', 'train-reg', 'p.train.0', 'request', 'forward')] },
    { id: 'deploy', descriptionKey: 'step.deploy', whyKey: 'why.deploy', activeNodes: ["reg", "serve"], activeConnectors: ["reg-serve"], nodeNotes: { serve: 'n.deploy.serve' }, packets: [pk('deploy0', 'reg-serve', 'p.deploy.0', 'request', 'forward')] },
    { id: 'monitor', descriptionKey: 'step.monitor', whyKey: 'why.monitor', activeNodes: ["train", "mon"], activeConnectors: ["train-mon"], nodeNotes: { mon: 'n.monitor.mon' }, packets: [pk('monitor0', 'train-mon', 'p.monitor.0', 'request', 'forward')] },
    { id: 'retrain', descriptionKey: 'step.retrain', whyKey: 'why.retrain', activeNodes: ["mon", "serve"], activeConnectors: ["mon-serve"], nodeNotes: { serve: 'n.retrain.serve' }, packets: [pk('retrain0', 'mon-serve', 'p.retrain.0', 'response', 'reverse')] },
  ],
};
