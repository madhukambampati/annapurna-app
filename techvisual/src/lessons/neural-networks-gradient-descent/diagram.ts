import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'x', kind: 'object', x: 100, y: 190, labelKey: 'node.x', noteKey: 'note.x' },
      { id: 'hidden', kind: 'model', x: 400, y: 70, labelKey: 'node.hidden', noteKey: 'note.hidden' },
      { id: 'loss', kind: 'checklist', x: 400, y: 310, labelKey: 'node.loss', noteKey: 'note.loss' },
      { id: 'out', kind: 'function', x: 700, y: 190, labelKey: 'node.out', noteKey: 'note.out' },
    ],
    connectors: [
      { id: 'x-hidden', from: 'x', to: 'hidden' },
      { id: 'x-loss', from: 'x', to: 'loss' },
      { id: 'hidden-out', from: 'hidden', to: 'out' },
      { id: 'loss-out', from: 'loss', to: 'out' },
    ],
    compact: { width: 360, height: 540, positions: { x: { x: 180, y: 60 }, hidden: { x: 90, y: 260 }, loss: { x: 270, y: 260 }, out: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'forward', descriptionKey: 'step.forward', whyKey: 'why.forward', activeNodes: ["x", "hidden"], activeConnectors: ["x-hidden"], nodeNotes: { hidden: 'n.forward.hidden' }, packets: [pk('forward0', 'x-hidden', 'p.forward.0', 'request', 'forward')] },
    { id: 'predict', descriptionKey: 'step.predict', whyKey: 'why.predict', activeNodes: ["hidden", "out"], activeConnectors: ["hidden-out"], nodeNotes: { out: 'n.predict.out' }, packets: [pk('predict0', 'hidden-out', 'p.predict.0', 'request', 'forward')] },
    { id: 'loss', descriptionKey: 'step.loss', whyKey: 'why.loss', activeNodes: ["x", "loss"], activeConnectors: ["x-loss"], nodeNotes: { loss: 'n.loss.loss' }, packets: [pk('loss0', 'x-loss', 'p.loss.0', 'request', 'forward')] },
    { id: 'backprop', descriptionKey: 'step.backprop', whyKey: 'why.backprop', activeNodes: ["loss", "out"], activeConnectors: ["loss-out"], nodeNotes: { loss: 'n.backprop.loss' }, packets: [pk('backprop0', 'loss-out', 'p.backprop.0', 'response', 'reverse')] },
  ],
};
