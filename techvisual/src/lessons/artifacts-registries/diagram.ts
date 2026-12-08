import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'ci', kind: 'test', x: 100, y: 190, labelKey: 'node.ci', noteKey: 'note.ci' },
      { id: 'reg', kind: 'registry', x: 400, y: 70, labelKey: 'node.reg', noteKey: 'note.reg' },
      { id: 'stage', kind: 'cluster', x: 400, y: 310, labelKey: 'node.stage', noteKey: 'note.stage' },
      { id: 'prod', kind: 'cluster', x: 700, y: 190, labelKey: 'node.prod', noteKey: 'note.prod' },
    ],
    connectors: [
      { id: 'ci-reg', from: 'ci', to: 'reg' },
      { id: 'ci-stage', from: 'ci', to: 'stage' },
      { id: 'reg-prod', from: 'reg', to: 'prod' },
      { id: 'stage-prod', from: 'stage', to: 'prod' },
    ],
    compact: { width: 360, height: 540, positions: { ci: { x: 180, y: 60 }, reg: { x: 90, y: 260 }, stage: { x: 270, y: 260 }, prod: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'build', descriptionKey: 'step.build', whyKey: 'why.build', activeNodes: ["ci", "reg"], activeConnectors: ["ci-reg"], nodeNotes: { reg: 'n.build.reg' }, packets: [pk('build0', 'ci-reg', 'p.build.0', 'request', 'forward')] },
    { id: 'scan', descriptionKey: 'step.scan', whyKey: 'why.scan', activeNodes: ["ci", "reg"], activeConnectors: ["ci-reg"], nodeNotes: { reg: 'n.scan.reg' } },
    { id: 'staging', descriptionKey: 'step.staging', whyKey: 'why.staging', activeNodes: ["ci", "stage"], activeConnectors: ["ci-stage"], nodeNotes: { stage: 'n.staging.stage' }, packets: [pk('staging0', 'ci-stage', 'p.staging.0', 'request', 'forward')] },
    { id: 'promote', descriptionKey: 'step.promote', whyKey: 'why.promote', activeNodes: ["reg", "prod"], activeConnectors: ["reg-prod"], nodeNotes: { prod: 'n.promote.prod' }, packets: [pk('promote0', 'reg-prod', 'p.promote.0', 'request', 'forward')] },
  ],
};
