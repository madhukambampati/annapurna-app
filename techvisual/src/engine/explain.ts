/**
 * Derives the plain-language facts shown under each diagram step: who acts,
 * what moves (and in which direction), what changes and what comes next.
 * Pure: works from the diagram config and the resolved frame only.
 */
import type { DiagramConfig, NodeState, ResolvedFrame } from './types';

export interface StepFacts {
  actors: string[];
  moving: string[];
  changes: string[];
  why?: string;
  next: string | null;
}

export function firstSentence(text: string): string {
  const m = /^(.+?[.!?])(\s|$)/.exec(text.trim());
  return m ? m[1]! : text.trim();
}

export function stepFacts(
  config: DiagramConfig,
  frame: ResolvedFrame,
  text: (key: string) => string,
  words: { state: (n: string, s: NodeState) => string; appears: string; removed: string },
): StepFacts {
  const nodes = new Map(config.scene.nodes.map((n) => [n.id, n]));
  const label = (id: string) => {
    const n = nodes.get(id);
    return n ? text(n.labelKey) : id;
  };
  const step = frame.step;
  const actors = (step.activeNodes ?? []).filter((id) => !frame.hiddenNodes.has(id)).map(label);
  const connectors = new Map(config.scene.connectors.map((c) => [c.id, c]));
  const moving = (step.packets ?? []).flatMap((p) => {
    const c = connectors.get(p.connectorId);
    if (!c) return [];
    const [from, to] = p.direction === 'reverse' ? [c.to, c.from] : [c.from, c.to];
    const what = p.labelKey ? `${text(p.labelKey)}: ` : '';
    return [`${what}${label(from)} → ${label(to)}`];
  });
  // One line per node: its new state and/or new note, or that it appeared or was removed.
  const perNode = new Map<string, string[]>();
  const add = (id: string, part: string) => perNode.set(id, [...(perNode.get(id) ?? []), part]);
  for (const [id, st] of Object.entries(step.nodeStates ?? {})) add(id, words.state(id, st));
  for (const [id, key] of Object.entries(step.nodeNotes ?? {})) {
    if (key && !frame.hiddenNodes.has(id) && !step.nodeVisibility?.[id]) add(id, text(key));
  }
  const changes = [
    ...[...perNode].map(([id, parts]) => `${label(id)}: ${parts.join(', ')}`),
    ...Object.entries(step.nodeVisibility ?? {}).map(([id, shown]) => `${label(id)} ${shown ? words.appears : words.removed}`),
  ];
  const nextStep = config.steps[frame.stepIndex + 1];
  return {
    actors,
    moving,
    changes,
    ...(step.whyKey ? { why: text(step.whyKey) } : {}),
    next: nextStep ? firstSentence(text(nextStep.descriptionKey)) : null,
  };
}
