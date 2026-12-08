import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'dev', kind: 'client', x: 100, y: 190, labelKey: 'node.dev', noteKey: 'note.dev' },
      { id: 'git', kind: 'file', x: 400, y: 70, labelKey: 'node.git', noteKey: 'note.git' },
      { id: 'k8s', kind: 'cluster', x: 400, y: 310, labelKey: 'node.k8s', noteKey: 'note.k8s' },
      { id: 'argo', kind: 'tool', x: 700, y: 190, labelKey: 'node.argo', noteKey: 'note.argo' },
    ],
    connectors: [
      { id: 'dev-git', from: 'dev', to: 'git' },
      { id: 'dev-k8s', from: 'dev', to: 'k8s' },
      { id: 'git-argo', from: 'git', to: 'argo' },
      { id: 'k8s-argo', from: 'k8s', to: 'argo' },
    ],
    compact: { width: 360, height: 540, positions: { dev: { x: 180, y: 60 }, git: { x: 90, y: 260 }, k8s: { x: 270, y: 260 }, argo: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'pr', descriptionKey: 'step.pr', whyKey: 'why.pr', activeNodes: ["dev", "git"], activeConnectors: ["dev-git"], nodeNotes: { git: 'n.pr.git' }, packets: [pk('pr0', 'dev-git', 'p.pr.0', 'request', 'forward')] },
    { id: 'pull', descriptionKey: 'step.pull', whyKey: 'why.pull', activeNodes: ["git", "argo"], activeConnectors: ["git-argo"], nodeNotes: { argo: 'n.pull.argo' }, packets: [pk('pull0', 'git-argo', 'p.pull.0', 'request', 'reverse')] },
    { id: 'sync', descriptionKey: 'step.sync', whyKey: 'why.sync', activeNodes: ["argo", "k8s"], activeConnectors: ["k8s-argo"], nodeNotes: { k8s: 'n.sync.k8s' }, packets: [pk('sync0', 'k8s-argo', 'p.sync.0', 'request', 'reverse')] },
    { id: 'heal', descriptionKey: 'step.heal', whyKey: 'why.heal', activeNodes: ["argo", "k8s"], activeConnectors: ["k8s-argo"], nodeNotes: { k8s: 'n.heal.k8s' }, packets: [pk('heal0', 'k8s-argo', 'p.heal.0', 'error', 'reverse')] },
    { id: 'rollback', descriptionKey: 'step.rollback', whyKey: 'why.rollback', activeNodes: ["dev", "git", "argo"], activeConnectors: ["dev-git", "git-argo"], nodeNotes: { git: 'n.rollback.git' } },
  ],
};
