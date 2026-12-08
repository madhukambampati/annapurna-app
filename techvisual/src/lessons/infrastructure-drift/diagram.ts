import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'code', kind: 'file', x: 100, y: 190, labelKey: 'node.code', noteKey: 'note.code' },
      { id: 'state', kind: 'file', x: 400, y: 70, labelKey: 'node.state', noteKey: 'note.state' },
      { id: 'human', kind: 'client', x: 400, y: 310, labelKey: 'node.human', noteKey: 'note.human' },
      { id: 'cloud', kind: 'cluster', x: 700, y: 190, labelKey: 'node.cloud', noteKey: 'note.cloud' },
    ],
    connectors: [
      { id: 'code-state', from: 'code', to: 'state' },
      { id: 'code-human', from: 'code', to: 'human' },
      { id: 'state-cloud', from: 'state', to: 'cloud' },
      { id: 'human-cloud', from: 'human', to: 'cloud' },
    ],
    compact: { width: 360, height: 540, positions: { code: { x: 180, y: 60 }, state: { x: 90, y: 260 }, human: { x: 270, y: 260 }, cloud: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'match', descriptionKey: 'step.match', whyKey: 'why.match', activeNodes: ["code", "state"], activeConnectors: ["code-state"], nodeNotes: { state: 'n.match.state' } },
    { id: 'click', descriptionKey: 'step.click', whyKey: 'why.click', activeNodes: ["human", "cloud"], activeConnectors: ["human-cloud"], nodeNotes: { cloud: 'n.click.cloud' }, packets: [pk('click0', 'human-cloud', 'p.click.0', 'error', 'forward')] },
    { id: 'detect', descriptionKey: 'step.detect', whyKey: 'why.detect', activeNodes: ["state", "cloud"], activeConnectors: ["state-cloud"], nodeNotes: { state: 'n.detect.state' }, packets: [pk('detect0', 'state-cloud', 'p.detect.0', 'response', 'reverse')] },
    { id: 'fix', descriptionKey: 'step.fix', whyKey: 'why.fix', activeNodes: ["code", "state", "cloud"], activeConnectors: ["code-state", "state-cloud"], nodeNotes: { cloud: 'n.fix.cloud' } },
  ],
};
