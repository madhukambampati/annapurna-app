import type { DiagramConfig, TimelineStep } from '../../engine/types';

/** Keep the slot labels fixed as the empty position travels towards index 1. */
export function ArrayOperationsView(simple: boolean): DiagramConfig {
  const prefix = simple ? 'b.' : 'tech.';
  const slots = ['s0', 's1', 's2', 's3', 's4'];
  const notes = ['12', '24', '36', '48', 'gap'];
  function move(i: number): TimelineStep {
    const from = slots[i]!;
    const to = slots[i + 1]!;
    const labelKey = prefix + notes[i];
    return {
      id: 'shift' + i, descriptionKey: prefix + 'shift' + i, whyKey: prefix + 'why' + i,
      activeNodes: [from, to], activeConnectors: [from],
      packets: [{ id: 'ticket' + i, connectorId: from, labelKey, direction: 'forward' }],
      nodeNotes: { [from]: prefix + 'gap', [to]: labelKey },
    };
  }

  return {
    introKey: prefix + 'intro',
    scene: {
      width: 900, height: 160, tallNodes: true,
      nodes: slots.map((id, i) => ({
        id, kind: simple ? 'book' : 'slot', x: 90 + 180 * i, y: 80,
        labelKey: prefix + id, noteKey: prefix + notes[i], quiet: true,
      })),
      connectors: slots.slice(1, 4).map((from, i) => ({ id: from, from, to: slots[i + 2]!, directed: true })),
      compact: {
        width: 360, height: 450,
        positions: { s0: { x: 86, y: 65 }, s1: { x: 274, y: 65 }, s2: { x: 274, y: 225 }, s3: { x: 86, y: 225 }, s4: { x: 86, y: 385 } },
      },
    },
    steps: [
      { id: 'locate', descriptionKey: prefix + 'locate', whyKey: prefix + 'whyLocate', activeNodes: ['s1', 's4'] },
      move(3), move(2), move(1),
      { id: 'write', descriptionKey: prefix + 'write', whyKey: prefix + 'whyWrite', activeNodes: ['s1'], nodeNotes: { s1: prefix + '99' } },
    ],
  };
}

export const diagram = ArrayOperationsView(false);
