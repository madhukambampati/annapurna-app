import type { DiagramConfig } from './types';

/**
 * Structural checks for a diagram configuration. Returns a list of problems
 * (empty when valid). Used by unit tests for every lesson so that broken
 * references fail CI instead of rendering silently wrong.
 */
export function validateDiagram(config: DiagramConfig): string[] {
  const problems: string[] = [];
  const { scene, steps } = config;
  const nodeIds = new Set<string>();
  const connectorIds = new Set<string>();

  for (const node of scene.nodes) {
    if (nodeIds.has(node.id)) problems.push(`duplicate node id "${node.id}"`);
    nodeIds.add(node.id);
    if (node.x < 0 || node.x > scene.width || node.y < 0 || node.y > scene.height) {
      problems.push(`node "${node.id}" is outside the scene`);
    }
  }
  for (const c of scene.connectors) {
    if (connectorIds.has(c.id)) problems.push(`duplicate connector id "${c.id}"`);
    connectorIds.add(c.id);
    if (!nodeIds.has(c.from)) problems.push(`connector "${c.id}" has unknown from "${c.from}"`);
    if (!nodeIds.has(c.to)) problems.push(`connector "${c.id}" has unknown to "${c.to}"`);
    if (c.from === c.to) problems.push(`connector "${c.id}" connects a node to itself`);
  }
  if (scene.compact) {
    const { width, height, positions } = scene.compact;
    for (const id of nodeIds) {
      const pos = positions[id];
      if (!pos) problems.push(`compact layout has no position for node "${id}"`);
      else if (pos.x < 0 || pos.x > width || pos.y < 0 || pos.y > height) {
        problems.push(`node "${id}" is outside the compact layout`);
      }
    }
    for (const id of Object.keys(positions)) {
      if (!nodeIds.has(id)) problems.push(`compact layout positions unknown node "${id}"`);
    }
  }
  if (steps.length === 0) problems.push('diagram has no steps');

  const stepIds = new Set<string>();
  steps.forEach((step, i) => {
    const where = `step ${i} ("${step.id}")`;
    if (stepIds.has(step.id)) problems.push(`duplicate step id "${step.id}"`);
    stepIds.add(step.id);
    if (!step.descriptionKey) problems.push(`${where} has no description`);
    for (const id of step.activeNodes ?? []) {
      if (!nodeIds.has(id)) problems.push(`${where} activates unknown node "${id}"`);
    }
    for (const id of step.activeConnectors ?? []) {
      if (!connectorIds.has(id)) problems.push(`${where} activates unknown connector "${id}"`);
    }
    for (const p of step.packets ?? []) {
      if (!connectorIds.has(p.connectorId)) {
        problems.push(`${where} packet "${p.id}" uses unknown connector "${p.connectorId}"`);
      }
    }
    for (const id of Object.keys(step.nodeStates ?? {})) {
      if (!nodeIds.has(id)) problems.push(`${where} sets state of unknown node "${id}"`);
    }
    for (const id of Object.keys(step.nodeNotes ?? {})) {
      if (!nodeIds.has(id)) problems.push(`${where} sets note of unknown node "${id}"`);
    }
    for (const id of Object.keys(step.nodeVisibility ?? {})) {
      if (!nodeIds.has(id)) problems.push(`${where} sets visibility of unknown node "${id}"`);
    }
    for (const id of Object.keys(step.connectorVisibility ?? {})) {
      if (!connectorIds.has(id)) problems.push(`${where} sets visibility of unknown connector "${id}"`);
    }
    if (step.nodeNotes && Object.keys(step.nodeNotes).length && !scene.tallNodes) {
      problems.push(`${where} uses node notes but the scene does not set tallNodes`);
    }
  });

  // Packets and emphasis only make sense on a connector that is drawn.
  const shown = new Map(scene.connectors.map((c) => [c.id, !c.hidden] as const));
  const nodeShown = new Map(scene.nodes.map((n) => [n.id, !n.hidden] as const));
  const ends = new Map(scene.connectors.map((c) => [c.id, [c.from, c.to]] as const));
  steps.forEach((step, i) => {
    for (const [id, v] of Object.entries(step.connectorVisibility ?? {})) shown.set(id, v);
    for (const [id, v] of Object.entries(step.nodeVisibility ?? {})) nodeShown.set(id, v);
    const hidden = (id: string) =>
      shown.get(id) === false || (ends.get(id) ?? []).some((n) => nodeShown.get(n) === false);
    for (const id of step.activeNodes ?? []) {
      if (nodeShown.get(id) === false) problems.push(`step ${i} ("${step.id}") activates hidden node "${id}"`);
    }
    for (const p of step.packets ?? []) {
      if (hidden(p.connectorId)) problems.push(`step ${i} ("${step.id}") packet "${p.id}" travels on hidden connector "${p.connectorId}"`);
    }
    for (const id of step.activeConnectors ?? []) {
      if (hidden(id)) problems.push(`step ${i} ("${step.id}") activates hidden connector "${id}"`);
    }
  });
  return problems;
}

/** Every content key referenced by a diagram, for checking content files. */
export function diagramContentKeys(config: DiagramConfig): string[] {
  const keys = new Set<string>();
  for (const n of config.scene.nodes) {
    keys.add(n.labelKey);
    if (n.noteKey) keys.add(n.noteKey);
    for (const k of Object.values(n.stateLabelKeys ?? {})) if (k) keys.add(k);
  }
  for (const c of config.scene.connectors) if (c.labelKey) keys.add(c.labelKey);
  if (config.introKey) keys.add(config.introKey);
  for (const s of config.steps) {
    keys.add(s.descriptionKey);
    if (s.whyKey) keys.add(s.whyKey);
    for (const k of Object.values(s.nodeNotes ?? {})) if (k) keys.add(k);
    for (const p of s.packets ?? []) if (p.labelKey) keys.add(p.labelKey);
  }
  return [...keys];
}
