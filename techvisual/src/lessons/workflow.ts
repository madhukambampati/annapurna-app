import type { DiagramConfig, NodeKind } from '../engine/types';
import type { PanelModel } from '../lesson-kit/model';

/** Four stops in a worked example. Read left to right, then down on phones. */
export function trace(kinds: [NodeKind, NodeKind, NodeKind, NodeKind], simple = false): DiagramConfig {
  const prefix = simple ? 'b.' : 'tech.';
  const nodes = kinds.map((kind, i) => ({
    id: 'n' + i, kind, x: 95 + 190 * i, y: 95, quiet: true, labelKey: prefix + 'node' + i,
  }));
  const connectors = nodes.slice(1).map((node, i) => ({
    id: 'link' + i, from: 'n' + i, to: node.id, directed: true,
  }));
  return {
    ...(simple ? { introKey: 'b.intro' } : {}),
    scene: {
      width: 760, height: 190, nodes, connectors, tallNodes: true,
      compact: { width: 360, height: 350, positions: {
        n0: { x: 85, y: 70 }, n1: { x: 275, y: 70 }, n2: { x: 275, y: 270 }, n3: { x: 85, y: 270 },
      } },
    },
    steps: connectors.map(({ id, from, to }, i) => ({
      id: 'step' + i, descriptionKey: prefix + 'step' + i, whyKey: prefix + 'why' + i,
      activeNodes: [from, to], activeConnectors: [id],
      packets: [{ id: 'p' + i, connectorId: id, labelKey: prefix + 'packet' + i, direction: 'forward', tone: 'request' }],
    })),
  };
}

/** A quantitative experiment followed by two independent failure switches. */
export function panels(id: string, max: number, initial: number,
  measure: (n: number, enabled: boolean) => [success: boolean, value: number, second: number],
  diagnose: (a: boolean, b: boolean) => [success: boolean, value: number, second: number],
) {
  const panel = (mode: 'exp' | 'break', controls: PanelModel['controls'], run: (n: number | boolean, enabled: boolean) => [boolean, number, number]): PanelModel => ({
    testId: id + '-' + mode, controls,
    evaluate(inputs) {
      const [success, value, second] = run(inputs.first as number | boolean, !!inputs.second);
      return {
        status: success ? 'ok' : 'overloaded',
        statusKey: mode + (success ? '.pass' : '.fail'),
        metrics: [{ labelKey: mode + '.value', value }, { labelKey: mode + '.secondValue', value: second }],
      };
    },
  });
  const toggle = (mode: string) => ({ kind: 'toggle' as const, id: 'second', labelKey: mode + '.second', initial: false });
  return {
    EXPERIMENT: panel('exp', [
      { kind: 'slider', id: 'first', labelKey: 'exp.first', min: 1, max, initial },
      toggle('exp'),
    ], (n, flag) => measure(Number(n), flag)),
    BREAK_IT: panel('break', [
      { kind: 'toggle', id: 'first', labelKey: 'break.first', initial: false }, toggle('break'),
    ], (a, b) => diagnose(!!a, b)),
  };
}
