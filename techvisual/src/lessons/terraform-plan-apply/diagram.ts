import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, direction: Packet['direction'] = 'forward', tone: Packet['tone'] = 'request'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 340,
    tallNodes: true,
    nodes: [
      { id: 'eng', kind: 'client', x: 80, y: 90, labelKey: 'node.eng' },
      { id: 'code', kind: 'file', x: 80, y: 260, labelKey: 'node.code' },
      { id: 'tf', kind: 'tool', x: 330, y: 170, labelKey: 'node.tf' },
      { id: 'state', kind: 'database', x: 330, y: 300, labelKey: 'node.state' },
      { id: 'api', kind: 'api', x: 560, y: 170, labelKey: 'node.api' },
      { id: 'res', kind: 'server', x: 690, y: 290, labelKey: 'node.res' },
    ],
    connectors: [
      { id: 'eng-code', from: 'eng', to: 'code' },
      { id: 'code-tf', from: 'code', to: 'tf' },
      { id: 'tf-state', from: 'tf', to: 'state' },
      { id: 'tf-api', from: 'tf', to: 'api' },
      { id: 'api-res', from: 'api', to: 'res' },
      { id: 'tf-eng', from: 'tf', to: 'eng' },
    ],
    compact: {
      width: 360,
      height: 560,
      positions: { eng: { x: 90, y: 70 }, code: { x: 270, y: 70 }, tf: { x: 180, y: 220 }, state: { x: 70, y: 380 }, api: { x: 280, y: 360 }, res: { x: 280, y: 500 } },
    },
  },
  steps: [
    { id: 'write', descriptionKey: 'step.write', whyKey: 'why.write', activeNodes: ['eng', 'code'], activeConnectors: ['eng-code'], packets: [pk('w', 'eng-code', 'packet.hcl')], nodeNotes: { code: 'note.desired' } },
    { id: 'init', descriptionKey: 'step.init', whyKey: 'why.init', activeNodes: ['tf'], activeConnectors: ['code-tf'], packets: [pk('i', 'code-tf', 'packet.config')], nodeNotes: { tf: 'note.providers' } },
    { id: 'state', descriptionKey: 'step.state', whyKey: 'why.state', activeNodes: ['tf', 'state'], activeConnectors: ['tf-state'], packets: [pk('s', 'tf-state', 'packet.lastKnown', 'reverse', 'response')], nodeNotes: { state: 'note.twoServers' } },
    { id: 'refresh', descriptionKey: 'step.refresh', whyKey: 'why.refresh', activeNodes: ['tf', 'api', 'res'], activeConnectors: ['tf-api', 'api-res'], packets: [pk('r', 'tf-api', 'packet.read'), pk('r2', 'api-res', 'packet.read')], nodeNotes: { res: 'note.twoRunning' } },
    { id: 'diff', descriptionKey: 'step.diff', whyKey: 'why.diff', activeNodes: ['tf', 'eng'], activeConnectors: ['tf-eng'], packets: [pk('d', 'tf-eng', 'packet.plan')], nodeNotes: { tf: 'note.plan', eng: 'note.review' } },
    { id: 'approve', descriptionKey: 'step.approve', whyKey: 'why.approve', activeNodes: ['eng'], nodeNotes: { eng: 'note.approved' } },
    { id: 'apply', descriptionKey: 'step.apply', whyKey: 'why.apply', activeNodes: ['tf', 'api', 'res'], activeConnectors: ['tf-api', 'api-res'], packets: [pk('a', 'tf-api', 'packet.create'), pk('a2', 'api-res', 'packet.create')], nodeNotes: { res: 'note.threeRunning', tf: null } },
    { id: 'save', descriptionKey: 'step.save', whyKey: 'why.save', activeNodes: ['tf', 'state'], activeConnectors: ['tf-state'], packets: [pk('sv', 'tf-state', 'packet.newState')], nodeNotes: { state: 'note.threeServers' } },
    { id: 'drift', descriptionKey: 'step.drift', whyKey: 'why.drift', activeNodes: ['res'], nodeStates: { res: 'degraded' }, nodeNotes: { res: 'note.drifted' } },
    { id: 'detect', descriptionKey: 'step.detect', whyKey: 'why.detect', activeNodes: ['tf', 'api', 'eng'], activeConnectors: ['tf-api', 'tf-eng'], packets: [pk('dd', 'tf-api', 'packet.read'), pk('dp', 'tf-eng', 'packet.plan')], nodeNotes: { eng: 'note.driftPlan' } },
    { id: 'fix', descriptionKey: 'step.fix', whyKey: 'why.fix', activeNodes: ['tf', 'res'], activeConnectors: ['tf-api', 'api-res'], packets: [pk('f', 'tf-api', 'packet.update'), pk('f2', 'api-res', 'packet.update')], nodeStates: { res: 'healthy' }, nodeNotes: { res: 'note.threeRunning', eng: null } },
  ],
};
