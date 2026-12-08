import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'deps', kind: 'registry', x: 100, y: 190, labelKey: 'node.deps', noteKey: 'note.deps' },
      { id: 'build', kind: 'server', x: 400, y: 70, labelKey: 'node.build', noteKey: 'note.build' },
      { id: 'sbom', kind: 'file', x: 400, y: 310, labelKey: 'node.sbom', noteKey: 'note.sbom' },
      { id: 'cluster', kind: 'cluster', x: 700, y: 190, labelKey: 'node.cluster', noteKey: 'note.cluster' },
    ],
    connectors: [
      { id: 'deps-build', from: 'deps', to: 'build' },
      { id: 'deps-sbom', from: 'deps', to: 'sbom' },
      { id: 'build-cluster', from: 'build', to: 'cluster' },
      { id: 'sbom-cluster', from: 'sbom', to: 'cluster' },
    ],
    compact: { width: 360, height: 540, positions: { deps: { x: 180, y: 60 }, build: { x: 90, y: 260 }, sbom: { x: 270, y: 260 }, cluster: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'deps', descriptionKey: 'step.deps', whyKey: 'why.deps', activeNodes: ["deps", "build"], activeConnectors: ["deps-build"], nodeNotes: { build: 'n.deps.build' }, packets: [pk('deps0', 'deps-build', 'p.deps.0', 'request', 'forward')] },
    { id: 'sbom', descriptionKey: 'step.sbom', whyKey: 'why.sbom', activeNodes: ["deps", "sbom"], activeConnectors: ["deps-sbom"], nodeNotes: { sbom: 'n.sbom.sbom' }, packets: [pk('sbom0', 'deps-sbom', 'p.sbom.0', 'request', 'forward')] },
    { id: 'sign', descriptionKey: 'step.sign', whyKey: 'why.sign', activeNodes: ["build", "cluster"], activeConnectors: ["build-cluster"], nodeNotes: { build: 'n.sign.build' }, packets: [pk('sign0', 'build-cluster', 'p.sign.0', 'request', 'forward')] },
    { id: 'verify', descriptionKey: 'step.verify', whyKey: 'why.verify', activeNodes: ["sbom", "cluster"], activeConnectors: ["sbom-cluster"], nodeNotes: { cluster: 'n.verify.cluster' }, packets: [pk('verify0', 'sbom-cluster', 'p.verify.0', 'request', 'forward')] },
  ],
};
