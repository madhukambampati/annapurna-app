import { describe, expect, it } from 'vitest';
import { diagramContentKeys, validateDiagram } from './validate';
import type { DiagramConfig } from './types';

const valid: DiagramConfig = {
  scene: {
    width: 400,
    height: 200,
    nodes: [
      { id: 'a', kind: 'client', x: 50, y: 100, labelKey: 'node.a' },
      { id: 'b', kind: 'server', x: 350, y: 100, labelKey: 'node.b' },
    ],
    connectors: [{ id: 'ab', from: 'a', to: 'b', labelKey: 'conn.ab' }],
  },
  steps: [
    {
      id: 's0',
      descriptionKey: 'step.0',
      activeNodes: ['a'],
      activeConnectors: ['ab'],
      packets: [{ id: 'p', connectorId: 'ab', direction: 'forward', labelKey: 'pkt' }],
      nodeStates: { b: 'down' },
    },
  ],
};

describe('validateDiagram', () => {
  it('accepts a valid diagram', () => {
    expect(validateDiagram(valid)).toEqual([]);
  });

  it('reports broken references', () => {
    const broken: DiagramConfig = {
      scene: {
        ...valid.scene,
        nodes: [...valid.scene.nodes, { id: 'a', kind: 'generic', x: 999, y: 10, labelKey: 'x' }],
        connectors: [...valid.scene.connectors, { id: 'bad', from: 'a', to: 'zzz' }],
      },
      steps: [
        ...valid.steps,
        {
          id: 's0',
          descriptionKey: '',
          activeNodes: ['q'],
          activeConnectors: ['nope'],
          packets: [{ id: 'p2', connectorId: 'gone', direction: 'reverse' }],
          nodeStates: { ghost: 'down' },
        },
      ],
    };
    const problems = validateDiagram(broken).join('\n');
    expect(problems).toMatch(/duplicate node id "a"/);
    expect(problems).toMatch(/outside the scene/);
    expect(problems).toMatch(/unknown to "zzz"/);
    expect(problems).toMatch(/duplicate step id "s0"/);
    expect(problems).toMatch(/has no description/);
    expect(problems).toMatch(/unknown node "q"/);
    expect(problems).toMatch(/unknown connector "nope"/);
    expect(problems).toMatch(/unknown connector "gone"/);
    expect(problems).toMatch(/unknown node "ghost"/);
  });

  it('reports empty timelines', () => {
    expect(validateDiagram({ ...valid, steps: [] })).toContain('diagram has no steps');
  });
});

describe('diagramContentKeys', () => {
  it('lists every referenced content key once', () => {
    expect(diagramContentKeys(valid).sort()).toEqual(['conn.ab', 'node.a', 'node.b', 'pkt', 'step.0']);
  });
});

describe('validateDiagram notes and state labels', () => {
  it('requires tallNodes for notes and known nodes', () => {
    const cfg: DiagramConfig = {
      ...valid,
      steps: [{ id: 'x', descriptionKey: 'd', nodeNotes: { a: 'note', ghost: 'n' } }],
    };
    const problems = validateDiagram(cfg).join('\n');
    expect(problems).toMatch(/does not set tallNodes/);
    expect(problems).toMatch(/note of unknown node "ghost"/);
  });

  it('lists note and state-label keys', () => {
    const cfg: DiagramConfig = {
      scene: {
        ...valid.scene,
        tallNodes: true,
        nodes: [{ ...valid.scene.nodes[0]!, noteKey: 'note.0', stateLabelKeys: { down: 'state.failing' } }, valid.scene.nodes[1]!],
      },
      steps: [{ id: 's', descriptionKey: 'd', nodeNotes: { b: 'note.1', a: null } }],
    };
    expect(validateDiagram(cfg)).toEqual([]);
    expect(diagramContentKeys(cfg)).toEqual(expect.arrayContaining(['note.0', 'note.1', 'state.failing']));
  });
});
