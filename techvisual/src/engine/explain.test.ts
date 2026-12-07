import { describe, expect, it } from 'vitest';
import { firstSentence, stepFacts } from './explain';
import { resolveFrame } from './frame';
import type { DiagramConfig } from './types';

const config: DiagramConfig = {
  scene: {
    width: 400, height: 200,
    nodes: [
      { id: 'c', kind: 'client', x: 50, y: 100, labelKey: 'Client' },
      { id: 's', kind: 'server', x: 350, y: 100, labelKey: 'Server' },
    ],
    connectors: [{ id: 'cs', from: 'c', to: 's' }],
  },
  steps: [
    { id: 'a', descriptionKey: 'The client asks. Then waits.', activeNodes: ['c', 's'], packets: [{ id: 'p', connectorId: 'cs', direction: 'forward', labelKey: 'GET /' }], whyKey: 'Because it needs the page.' },
    { id: 'b', descriptionKey: 'The server answers.', nodeStates: { s: 'down' }, packets: [{ id: 'q', connectorId: 'cs', direction: 'reverse' }] },
  ],
};
const words = { state: (_: string, s: string) => s, appears: 'appears', removed: 'is removed' };

describe('step facts', () => {
  it('names the actors, what moves in which direction, why and what is next', () => {
    const f = stepFacts(config, resolveFrame(config, 0), (k) => k, words);
    expect(f.actors).toEqual(['Client', 'Server']);
    expect(f.moving).toEqual(['GET /: Client → Server']);
    expect(f.why).toBe('Because it needs the page.');
    expect(f.next).toBe('The server answers.');
  });
  it('a state change and a note change on one node are one line', () => {
    const c: DiagramConfig = { ...config, steps: [{ ...config.steps[1]!, nodeNotes: { s: 'crashed', c: 'waiting' } }] };
    const f = stepFacts(c, resolveFrame(c, 0), (k) => k, words);
    expect(f.changes).toEqual(['Server: down, crashed', 'Client: waiting']);
  });
  it('reverse packets go back, state changes are listed, and the last step has no next', () => {
    const f = stepFacts(config, resolveFrame(config, 1), (k) => k, words);
    expect(f.moving).toEqual(['Server → Client']);
    expect(f.changes).toEqual(['Server: down']);
    expect(f.next).toBeNull();
  });
  it('first sentence', () => {
    expect(firstSentence('One. Two.')).toBe('One.');
    expect(firstSentence('No full stop')).toBe('No full stop');
  });
});
