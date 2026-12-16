import type { DiagramConfig } from '../../engine/types';

/** Both views split a single cohort into simultaneous A and B branches.
 * The beginner trace follows shoppers. The technical trace follows their
 * assignment records through an audit, a comparison and a release check. */
export function checkoutView(simple: boolean): DiagramConfig {
  const p = simple ? 'b.' : 'tech.';
  return {
    introKey: p + 'intro',
    scene: {
      width: 780, height: 320, tallNodes: true,
      nodes: [
        { id: 'pool', kind: simple ? 'person' : 'registry', labelKey: p + 'pool', noteKey: p + 'start', quiet: true, x: 85, y: 160 },
        { id: 'a', kind: simple ? 'client' : 'database', labelKey: p + 'a', quiet: true, x: 285, y: 60 },
        { id: 'b', kind: simple ? 'client' : 'database', labelKey: p + 'b', quiet: true, x: 285, y: 260 },
        { id: 'rates', kind: simple ? 'book' : 'function', labelKey: p + 'rates', quiet: true, x: 490, y: 160 },
        { id: 'review', kind: 'checklist', labelKey: p + 'review', quiet: true, x: 695, y: 160 },
      ],
      connectors: [
        { id: 'assignA', from: 'pool', to: 'a', directed: true },
        { id: 'assignB', from: 'pool', to: 'b', directed: true },
        { id: 'countA', from: 'a', to: 'rates', directed: true },
        { id: 'countB', from: 'b', to: 'rates', directed: true },
        { id: 'compare', from: 'rates', to: 'review', directed: true },
      ],
      compact: { width: 360, height: 500, positions: {
        pool: { x: 180, y: 55 }, a: { x: 87, y: 185 }, b: { x: 273, y: 185 },
        rates: { x: 180, y: 315 }, review: { x: 180, y: 445 },
      } },
    },
    steps: [
      {
        id: 'plan', descriptionKey: p + 'plan', whyKey: p + 'whyPlan',
        activeNodes: ['pool'], nodeNotes: { review: p + 'rule' },
      },
      {
        id: 'split', descriptionKey: p + 'split', whyKey: p + 'whySplit',
        activeNodes: ['pool', 'a', 'b'], activeConnectors: ['assignA', 'assignB'],
        nodeNotes: { a: p + 'size', b: p + 'size' },
        packets: [
          { id: 'sendA', connectorId: 'assignA', direction: 'forward', labelKey: p + 'size' },
          { id: 'sendB', connectorId: 'assignB', direction: 'forward', labelKey: p + 'size' },
        ],
      },
      {
        id: 'tally', descriptionKey: p + 'tally', whyKey: p + 'whyTally',
        activeNodes: ['a', 'b', 'rates'], activeConnectors: ['countA', 'countB'],
        nodeNotes: { a: p + 'buyersA', b: p + 'buyersB', rates: p + 'gap' },
        packets: [
          { id: 'rateA', connectorId: 'countA', direction: 'forward', labelKey: p + 'valueA', tone: 'response' },
          { id: 'rateB', connectorId: 'countB', direction: 'forward', labelKey: p + 'valueB', tone: 'response' },
        ],
      },
      {
        id: 'decide', descriptionKey: p + 'decide', whyKey: p + 'whyDecide',
        activeNodes: ['rates', 'review'], activeConnectors: ['compare'],
        nodeNotes: { review: p + 'action' },
        packets: [{ id: 'evidence', connectorId: 'compare', direction: 'forward', labelKey: p + 'estimate', tone: 'response' }],
      },
    ],
  };
}

export const diagram = checkoutView(false);
