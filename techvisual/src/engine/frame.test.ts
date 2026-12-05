import { describe, expect, it } from 'vitest';
import { resolveFrame } from './frame';
import type { DiagramConfig } from './types';

const config: DiagramConfig = {
  scene: {
    width: 400,
    height: 200,
    nodes: [
      { id: 'a', kind: 'client', x: 50, y: 100, labelKey: 'a' },
      { id: 'b', kind: 'server', x: 350, y: 100, labelKey: 'b', state: 'degraded' },
    ],
    connectors: [{ id: 'ab', from: 'a', to: 'b' }],
  },
  steps: [
    { id: 's0', descriptionKey: 'd0', activeNodes: ['a'] },
    { id: 's1', descriptionKey: 'd1', nodeStates: { b: 'down' }, packets: [{ id: 'p', connectorId: 'ab', direction: 'forward' }] },
    { id: 's2', descriptionKey: 'd2' },
    { id: 's3', descriptionKey: 'd3', nodeStates: { b: 'healthy' } },
  ],
};

describe('resolveFrame', () => {
  it('uses initial node states at step 0', () => {
    const f = resolveFrame(config, 0);
    expect(f.nodeStates).toEqual({ a: 'healthy', b: 'degraded' });
    expect([...f.activeNodes]).toEqual(['a']);
    expect(f.packets).toEqual([]);
  });

  it('carries state changes forward to later steps', () => {
    expect(resolveFrame(config, 2).nodeStates.b).toBe('down');
    expect(resolveFrame(config, 3).nodeStates.b).toBe('healthy');
  });

  it('restores earlier states when stepping back', () => {
    resolveFrame(config, 3);
    expect(resolveFrame(config, 0).nodeStates.b).toBe('degraded');
  });

  it('packets and emphasis belong to their own step only', () => {
    expect(resolveFrame(config, 1).packets).toHaveLength(1);
    expect(resolveFrame(config, 2).packets).toHaveLength(0);
    expect(resolveFrame(config, 2).activeNodes.size).toBe(0);
  });

  it('clamps out-of-range indices', () => {
    expect(resolveFrame(config, 42).stepIndex).toBe(3);
    expect(resolveFrame(config, -1).stepIndex).toBe(0);
  });

  it('does not mutate the configuration', () => {
    resolveFrame(config, 3);
    expect(config.scene.nodes[1]!.state).toBe('degraded');
  });
});

describe('resolveFrame notes', () => {
  const withNotes: DiagramConfig = {
    scene: { ...config.scene, tallNodes: true, nodes: [{ ...config.scene.nodes[0]!, noteKey: 'n0' }, config.scene.nodes[1]!] },
    steps: [
      { id: 'a', descriptionKey: 'd' },
      { id: 'b', descriptionKey: 'd', nodeNotes: { b: 'n1', a: null } },
      { id: 'c', descriptionKey: 'd', nodeNotes: { b: 'n2' } },
    ],
  };

  it('starts with initial notes, applies changes and clears with null', () => {
    expect(resolveFrame(withNotes, 0).nodeNotes).toEqual({ a: 'n0' });
    expect(resolveFrame(withNotes, 1).nodeNotes).toEqual({ b: 'n1' });
    expect(resolveFrame(withNotes, 2).nodeNotes).toEqual({ b: 'n2' });
    expect(resolveFrame(withNotes, 0).nodeNotes).toEqual({ a: 'n0' });
  });
});

describe('resolveFrame connector visibility', () => {
  const withHidden: DiagramConfig = {
    scene: { ...config.scene, connectors: [{ id: 'ab', from: 'a', to: 'b', hidden: true }, { id: 'ba', from: 'b', to: 'a', directed: true }] },
    steps: [
      { id: 'a', descriptionKey: 'd' },
      { id: 'b', descriptionKey: 'd', connectorVisibility: { ab: true, ba: false } },
      { id: 'c', descriptionKey: 'd' },
      { id: 'e', descriptionKey: 'd', connectorVisibility: { ab: false } },
    ],
  };

  it('starts hidden connectors hidden and persists visibility changes', () => {
    expect([...resolveFrame(withHidden, 0).hiddenConnectors]).toEqual(['ab']);
    expect([...resolveFrame(withHidden, 1).hiddenConnectors]).toEqual(['ba']);
    expect([...resolveFrame(withHidden, 2).hiddenConnectors]).toEqual(['ba']);
    expect([...resolveFrame(withHidden, 3).hiddenConnectors].sort()).toEqual(['ab', 'ba']);
    // Stepping back restores the earlier view.
    expect([...resolveFrame(withHidden, 0).hiddenConnectors]).toEqual(['ab']);
  });
});

describe('resolveFrame node visibility', () => {
  const cfg: DiagramConfig = {
    scene: { ...config.scene, nodes: [config.scene.nodes[0]!, { ...config.scene.nodes[1]!, hidden: true }] },
    steps: [
      { id: 'a', descriptionKey: 'd' },
      { id: 'b', descriptionKey: 'd', nodeVisibility: { b: true } },
      { id: 'c', descriptionKey: 'd', nodeVisibility: { b: false } },
    ],
  };

  it('hides a node and its connectors until shown', () => {
    expect([...resolveFrame(cfg, 0).hiddenNodes]).toEqual(['b']);
    expect([...resolveFrame(cfg, 0).hiddenConnectors]).toEqual(['ab']);
    expect([...resolveFrame(cfg, 1).hiddenNodes]).toEqual([]);
    expect([...resolveFrame(cfg, 1).hiddenConnectors]).toEqual([]);
    expect([...resolveFrame(cfg, 2).hiddenConnectors]).toEqual(['ab']);
  });
});
