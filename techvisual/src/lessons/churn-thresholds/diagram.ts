import type { DiagramConfig, Packet } from '../../engine/types';

const send = (id: string, connectorId: string, tone: Packet['tone'] = 'request'): Packet => ({
  id, connectorId, direction: 'forward', tone, labelKey: 'tech.' + id,
});

// Both groups must reach the outcome check. Checking only alerts hides misses.
export const diagram: DiagramConfig = {
  introKey: 'tech.intro',
  scene: {
    width: 840, height: 320, tallNodes: true,
    nodes: [
      { id: 'scores', kind: 'model', x: 90, y: 160, quiet: true, labelKey: 'tech.scores', noteKey: 'tech.heldOut' },
      { id: 'rule', kind: 'function', x: 305, y: 160, quiet: true, labelKey: 'tech.rule', noteKey: 'tech.cutoff' },
      { id: 'flag', kind: 'checklist', x: 525, y: 72, quiet: true, labelKey: 'tech.flag' },
      { id: 'skip', kind: 'file', x: 525, y: 248, quiet: true, labelKey: 'tech.skip' },
      { id: 'review', kind: 'test', x: 750, y: 160, quiet: true, labelKey: 'tech.review' },
    ],
    connectors: [
      { id: 'score', from: 'scores', to: 'rule', directed: true },
      { id: 'high', from: 'rule', to: 'flag', directed: true },
      { id: 'low', from: 'rule', to: 'skip', directed: true },
      { id: 'checkFlagged', from: 'flag', to: 'review', directed: true },
      { id: 'checkSkipped', from: 'skip', to: 'review', directed: true },
    ],
    compact: {
      width: 360, height: 560,
      positions: {
        scores: { x: 180, y: 55 }, rule: { x: 180, y: 200 },
        flag: { x: 90, y: 350 }, skip: { x: 270, y: 350 }, review: { x: 180, y: 505 },
      },
    },
  },
  steps: [
    {
      id: 'score', descriptionKey: 'tech.step0', whyKey: 'tech.why0',
      activeNodes: ['scores', 'rule'], activeConnectors: ['score'],
      packets: [send('sample', 'score')],
    },
    {
      id: 'flag', descriptionKey: 'tech.step1', whyKey: 'tech.why1',
      activeNodes: ['rule', 'flag'], activeConnectors: ['high'],
      packets: [send('atLeast', 'high')], nodeNotes: { flag: 'tech.included' },
    },
    {
      id: 'skip', descriptionKey: 'tech.step2', whyKey: 'tech.why2',
      activeNodes: ['rule', 'skip'], activeConnectors: ['low'],
      packets: [send('below', 'low')], nodeNotes: { skip: 'tech.excluded' },
    },
    {
      id: 'check-alerts', descriptionKey: 'tech.step3', whyKey: 'tech.why3',
      activeNodes: ['flag', 'review'], activeConnectors: ['checkFlagged'],
      packets: [send('stayed', 'checkFlagged', 'error')],
      nodeNotes: { flag: 'tech.falseAlarm', review: 'tech.precision' },
    },
    {
      id: 'check-misses', descriptionKey: 'tech.step4', whyKey: 'tech.why4',
      activeNodes: ['skip', 'review'], activeConnectors: ['checkSkipped'],
      packets: [send('left', 'checkSkipped', 'error')],
      nodeNotes: { skip: 'tech.missed', review: 'tech.recall' },
    },
  ],
};
