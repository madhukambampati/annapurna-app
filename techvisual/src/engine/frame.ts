import type { DiagramConfig, NodeState, ResolvedFrame } from './types';

/**
 * Resolve what the diagram looks like at a step. Node states accumulate from
 * step 0 up to `stepIndex`; emphasis and packets belong to that step only.
 */
export function resolveFrame(config: DiagramConfig, stepIndex: number): ResolvedFrame {
  const { scene, steps } = config;
  if (steps.length === 0) throw new Error('Diagram has no steps');
  const index = Math.min(Math.max(Math.trunc(stepIndex), 0), steps.length - 1);

  const nodeStates: Record<string, NodeState> = {};
  const nodeNotes: Record<string, string> = {};
  const visible = new Map(scene.connectors.map((c) => [c.id, !c.hidden] as const));
  const nodeVisible = new Map(scene.nodes.map((n) => [n.id, !n.hidden] as const));
  for (const node of scene.nodes) {
    nodeStates[node.id] = node.state ?? 'healthy';
    if (node.noteKey) nodeNotes[node.id] = node.noteKey;
  }
  for (let i = 0; i <= index; i++) {
    const { nodeStates: states, nodeNotes: notes, connectorVisibility } = steps[i]!;
    for (const [id, shown] of Object.entries(connectorVisibility ?? {})) visible.set(id, shown);
    for (const [id, shown] of Object.entries(steps[i]!.nodeVisibility ?? {})) nodeVisible.set(id, shown);
    if (states) Object.assign(nodeStates, states);
    for (const [id, key] of Object.entries(notes ?? {})) {
      if (key === null) delete nodeNotes[id];
      else nodeNotes[id] = key;
    }
  }

  const step = steps[index]!;
  return {
    stepIndex: index,
    step,
    nodeStates,
    nodeNotes,
    activeNodes: new Set(step.activeNodes ?? []),
    activeConnectors: new Set(step.activeConnectors ?? []),
    hiddenConnectors: new Set(
      scene.connectors
        .filter((c) => !visible.get(c.id) || !nodeVisible.get(c.from) || !nodeVisible.get(c.to))
        .map((c) => c.id),
    ),
    hiddenNodes: new Set([...nodeVisible].filter(([, shown]) => !shown).map(([id]) => id)),
    packets: step.packets ?? [],
  };
}
