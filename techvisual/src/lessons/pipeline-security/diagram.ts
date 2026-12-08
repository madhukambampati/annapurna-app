import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'pr', kind: 'client', x: 100, y: 190, labelKey: 'node.pr', noteKey: 'note.pr' },
      { id: 'ci', kind: 'test', x: 400, y: 70, labelKey: 'node.ci', noteKey: 'note.ci' },
      { id: 'idp', kind: 'tool', x: 400, y: 310, labelKey: 'node.idp', noteKey: 'note.idp' },
      { id: 'cloud', kind: 'cluster', x: 700, y: 190, labelKey: 'node.cloud', noteKey: 'note.cloud' },
    ],
    connectors: [
      { id: 'pr-ci', from: 'pr', to: 'ci' },
      { id: 'pr-idp', from: 'pr', to: 'idp' },
      { id: 'ci-cloud', from: 'ci', to: 'cloud' },
      { id: 'idp-cloud', from: 'idp', to: 'cloud' },
    ],
    compact: { width: 360, height: 540, positions: { pr: { x: 180, y: 60 }, ci: { x: 90, y: 260 }, idp: { x: 270, y: 260 }, cloud: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'untrusted', descriptionKey: 'step.untrusted', whyKey: 'why.untrusted', activeNodes: ["pr", "ci"], activeConnectors: ["pr-ci"], nodeNotes: { ci: 'n.untrusted.ci' }, packets: [pk('untrusted0', 'pr-ci', 'p.untrusted.0', 'request', 'forward')] },
    { id: 'gates', descriptionKey: 'step.gates', whyKey: 'why.gates', activeNodes: ["ci"], activeConnectors: [], nodeNotes: { ci: 'n.gates.ci' } },
    { id: 'oidc', descriptionKey: 'step.oidc', whyKey: 'why.oidc', activeNodes: ["pr", "idp"], activeConnectors: ["pr-idp"], nodeNotes: { idp: 'n.oidc.idp' }, packets: [pk('oidc0', 'pr-idp', 'p.oidc.0', 'request', 'forward')] },
    { id: 'deploy', descriptionKey: 'step.deploy', whyKey: 'why.deploy', activeNodes: ["idp", "cloud"], activeConnectors: ["idp-cloud"], nodeNotes: { cloud: 'n.deploy.cloud' }, packets: [pk('deploy0', 'idp-cloud', 'p.deploy.0', 'request', 'forward')] },
  ],
};
