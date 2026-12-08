import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'root', kind: 'file', x: 100, y: 190, labelKey: 'node.root', noteKey: 'note.root' },
      { id: 'tfvars', kind: 'file', x: 400, y: 70, labelKey: 'node.tfvars', noteKey: 'note.tfvars' },
      { id: 'mod', kind: 'function', x: 400, y: 310, labelKey: 'node.mod', noteKey: 'note.mod' },
      { id: 'cloud', kind: 'cluster', x: 700, y: 190, labelKey: 'node.cloud', noteKey: 'note.cloud' },
    ],
    connectors: [
      { id: 'root-tfvars', from: 'root', to: 'tfvars' },
      { id: 'root-mod', from: 'root', to: 'mod' },
      { id: 'tfvars-cloud', from: 'tfvars', to: 'cloud' },
      { id: 'mod-cloud', from: 'mod', to: 'cloud' },
    ],
    compact: { width: 360, height: 540, positions: { root: { x: 180, y: 60 }, tfvars: { x: 90, y: 260 }, mod: { x: 270, y: 260 }, cloud: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'inputs', descriptionKey: 'step.inputs', whyKey: 'why.inputs', activeNodes: ["root", "tfvars"], activeConnectors: ["root-tfvars"], nodeNotes: { tfvars: 'n.inputs.tfvars' }, packets: [pk('inputs0', 'root-tfvars', 'p.inputs.0', 'request', 'reverse')] },
    { id: 'call', descriptionKey: 'step.call', whyKey: 'why.call', activeNodes: ["root", "mod"], activeConnectors: ["root-mod"], nodeNotes: { mod: 'n.call.mod' }, packets: [pk('call0', 'root-mod', 'p.call.0', 'request', 'forward')] },
    { id: 'create', descriptionKey: 'step.create', whyKey: 'why.create', activeNodes: ["mod", "cloud"], activeConnectors: ["mod-cloud"], nodeNotes: { cloud: 'n.create.cloud' }, packets: [pk('create0', 'mod-cloud', 'p.create.0', 'request', 'forward')] },
    { id: 'outputs', descriptionKey: 'step.outputs', whyKey: 'why.outputs', activeNodes: ["root", "mod"], activeConnectors: ["root-mod"], nodeNotes: { root: 'n.outputs.root' }, packets: [pk('outputs0', 'root-mod', 'p.outputs.0', 'response', 'reverse')] },
  ],
};
