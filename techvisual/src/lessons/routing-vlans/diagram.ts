import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'pc', kind: 'client', x: 100, y: 190, labelKey: 'node.pc', noteKey: 'note.pc' },
      { id: 'sw', kind: 'cluster', x: 400, y: 70, labelKey: 'node.sw', noteKey: 'note.sw' },
      { id: 'rt', kind: 'loadBalancer', x: 400, y: 310, labelKey: 'node.rt', noteKey: 'note.rt' },
      { id: 'srv', kind: 'server', x: 700, y: 190, labelKey: 'node.srv', noteKey: 'note.srv' },
    ],
    connectors: [
      { id: 'pc-sw', from: 'pc', to: 'sw' },
      { id: 'pc-rt', from: 'pc', to: 'rt' },
      { id: 'sw-srv', from: 'sw', to: 'srv' },
      { id: 'rt-srv', from: 'rt', to: 'srv' },
    ],
    compact: { width: 360, height: 540, positions: { pc: { x: 180, y: 60 }, sw: { x: 90, y: 260 }, rt: { x: 270, y: 260 }, srv: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'frame', descriptionKey: 'step.frame', whyKey: 'why.frame', activeNodes: ["pc", "sw"], activeConnectors: ["pc-sw"], nodeNotes: { sw: 'n.frame.sw' }, packets: [pk('frame0', 'pc-sw', 'p.frame.0', 'request', 'forward')] },
    { id: 'switch', descriptionKey: 'step.switch', whyKey: 'why.switch', activeNodes: ["pc", "rt"], activeConnectors: ["pc-rt"], nodeNotes: { rt: 'n.switch.rt' }, packets: [pk('switch0', 'pc-rt', 'p.switch.0', 'request', 'forward')] },
    { id: 'route', descriptionKey: 'step.route', whyKey: 'why.route', activeNodes: ["sw", "srv"], activeConnectors: ["sw-srv"], nodeNotes: { srv: 'n.route.srv' }, packets: [pk('route0', 'sw-srv', 'p.route.0', 'request', 'forward')] },
    { id: 'deliver', descriptionKey: 'step.deliver', whyKey: 'why.deliver', activeNodes: ["rt", "srv"], activeConnectors: ["rt-srv"], nodeNotes: { srv: 'n.deliver.srv' }, packets: [pk('deliver0', 'rt-srv', 'p.deliver.0', 'response', 'reverse')] },
  ],
};
