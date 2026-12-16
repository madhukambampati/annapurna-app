import type { DiagramConfig } from '../../engine/types';

// The review branch keeps the original row numbers for the person doing the audit.
export const diagram: DiagramConfig = {
  introKey: 'tech.intro',
  scene: {
    width: 800, height: 305, tallNodes: true,
    nodes: [
      { id: 'raw', x: 90, y: 75, kind: 'file', quiet: true, labelKey: 'tech.raw' },
      { id: 'check', x: 298, y: 75, kind: 'test', quiet: true, labelKey: 'tech.check' },
      { id: 'audit', x: 298, y: 236, kind: 'checklist', quiet: true, labelKey: 'tech.audit' },
      { id: 'kept', x: 507, y: 75, kind: 'database', quiet: true, labelKey: 'tech.kept' },
      { id: 'report', x: 712, y: 75, kind: 'book', quiet: true, labelKey: 'tech.report' },
    ],
    connectors: [
      { id: 'load', from: 'raw', to: 'check', directed: true },
      { id: 'flag', from: 'check', to: 'audit', directed: true },
      { id: 'admit', from: 'check', to: 'kept', directed: true },
      { id: 'sum', from: 'kept', to: 'report', directed: true },
    ],
    compact: {
      width: 360, height: 494,
      positions: {
        raw: { x: 180, y: 59 }, check: { x: 180, y: 186 }, audit: { x: 87, y: 310 },
        kept: { x: 273, y: 310 }, report: { x: 273, y: 437 },
      },
    },
  },
  steps: [
    {
      id: 'read', descriptionKey: 'tech.read', whyKey: 'tech.readWhy',
      activeNodes: ['raw', 'check'], activeConnectors: ['load'],
      nodeNotes: { raw: 'tech.inputRows', check: 'tech.rules' },
      packets: [{ id: 'rawRows', connectorId: 'load', labelKey: 'tech.five', direction: 'forward' }],
    },
    {
      id: 'audit', descriptionKey: 'tech.exclude', whyKey: 'tech.excludeWhy',
      activeNodes: ['check', 'audit'], activeConnectors: ['flag'],
      nodeNotes: { audit: 'tech.excludedRows' },
      packets: [{ id: 'excluded', connectorId: 'flag', labelKey: 'tech.two', direction: 'forward', tone: 'error' }],
    },
    {
      id: 'keep', descriptionKey: 'tech.keep', whyKey: 'tech.keepWhy',
      activeNodes: ['check', 'kept'], activeConnectors: ['admit'],
      nodeNotes: { kept: 'tech.amounts' },
      packets: [{ id: 'accepted', connectorId: 'admit', labelKey: 'tech.three', direction: 'forward', tone: 'response' }],
    },
    {
      id: 'publish', descriptionKey: 'tech.publish', whyKey: 'tech.publishWhy',
      activeNodes: ['kept', 'report'], activeConnectors: ['sum'],
      nodeNotes: { report: 'tech.totals' },
      packets: [{ id: 'subtotal', connectorId: 'sum', labelKey: 'tech.amount', direction: 'forward', tone: 'response' }],
    },
  ],
};
