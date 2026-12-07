import type { DiagramConfig } from '../../engine';

/**
 * Simple view: a new assistant who uses phone apps to finish a task.
 * Generated layout; strings live in content/ai-agent-loop/en.json under b.*.
 */
export const beginner: DiagramConfig = {
  introKey: 'b.intro',
  scene: {
    width: 720,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'you', kind: 'person', x: 120, y: 70, labelKey: 'b.node.you', noteKey: 'b.n1', quiet: true },
      { id: 'asst', kind: 'person', x: 360, y: 70, labelKey: 'b.node.asst', noteKey: 'b.n2', quiet: true },
      { id: 'weather', kind: 'tool', x: 600, y: 70, labelKey: 'b.node.weather', quiet: true },
      { id: 'cal', kind: 'checklist', x: 600, y: 320, labelKey: 'b.node.cal', noteKey: 'b.n3', quiet: true },
    ],
    connectors: [
      { id: 'you-asst', from: 'you', to: 'asst', directed: true },
      { id: 'asst-weather', from: 'asst', to: 'weather', directed: true },
      { id: 'asst-cal', from: 'asst', to: 'cal', directed: true },
    ],
    compact: { width: 360, height: 310, positions: { you: { x: 90, y: 70 }, asst: { x: 270, y: 70 }, weather: { x: 270, y: 240 }, cal: { x: 90, y: 240 } } },
  },
  steps: [
    { id: 's0', descriptionKey: 'b.step.0', whyKey: 'b.why.0', activeNodes: ['you', 'asst'], activeConnectors: ['you-asst'], packets: [{ id: 'p0_0', connectorId: 'you-asst', direction: 'forward', tone: 'request', labelKey: 'b.p1' }] },
    { id: 's1', descriptionKey: 'b.step.1', whyKey: 'b.why.1', activeNodes: ['asst'], nodeNotes: { asst: 'b.n4' } },
    { id: 's2', descriptionKey: 'b.step.2', whyKey: 'b.why.2', activeNodes: ['asst', 'weather'], activeConnectors: ['asst-weather'], packets: [{ id: 'p2_0', connectorId: 'asst-weather', direction: 'forward', tone: 'request', labelKey: 'b.p2' }] },
    { id: 's3', descriptionKey: 'b.step.3', whyKey: 'b.why.3', activeNodes: ['weather', 'asst'], activeConnectors: ['asst-weather'], packets: [{ id: 'p3_0', connectorId: 'asst-weather', direction: 'reverse', tone: 'response', labelKey: 'b.p3' }], nodeNotes: { asst: 'b.n5' } },
    { id: 's4', descriptionKey: 'b.step.4', whyKey: 'b.why.4', activeNodes: ['asst', 'cal'], activeConnectors: ['asst-cal'], packets: [{ id: 'p4_0', connectorId: 'asst-cal', direction: 'forward', tone: 'request', labelKey: 'b.p4' }] },
    { id: 's5', descriptionKey: 'b.step.5', whyKey: 'b.why.5', activeNodes: ['cal', 'asst'], activeConnectors: ['asst-cal'], packets: [{ id: 'p5_0', connectorId: 'asst-cal', direction: 'reverse', tone: 'response', labelKey: 'b.p5' }], nodeNotes: { cal: 'b.n6', asst: 'b.n7' } },
    { id: 's6', descriptionKey: 'b.step.6', whyKey: 'b.why.6', activeNodes: ['asst', 'you'], activeConnectors: ['you-asst'], packets: [{ id: 'p6_0', connectorId: 'you-asst', direction: 'reverse', tone: 'response', labelKey: 'b.p6' }] },
  ],
};
