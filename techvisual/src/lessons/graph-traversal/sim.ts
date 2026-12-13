import type { Outcome, PanelModel } from '../../lesson-kit/model';

const paths: Record<string, string[]> = {
  A: ['B', 'C'], B: ['A', 'D'], C: ['A', 'E'], D: ['B', 'E'], E: ['C', 'D'],
};

function walk(depthFirst: boolean, closeLink: boolean, remember: boolean): Outcome {
  const rows: NonNullable<Outcome['table']>['rows'] = [];
  const seen = new Set<string>();
  const visits: string[] = [];
  const neighbours = (node: string) => paths[node]!.filter(next =>
    !closeLink || (node + next !== 'AC' && node + next !== 'CA'));
  let route: string[] = [];
  function record(path: string[], waiting: string) {
    const node = path.at(-1)!;
    const repeated = visits.includes(node);
    visits.push(node);
    if (node === 'E' && !route.length) route = path;
    rows.push({ cells: [visits.length, node, path.join(' → '), waiting || '—'], tone: repeated ? 'bad' : 'info' });
  }
  let stopped = false;
  if (depthFirst) {
    function visit(path: string[]) {
      const node = path.at(-1)!;
      seen.add(node);
      record(path, neighbours(node).filter(next => !seen.has(next)).join(' '));
      for (const next of neighbours(node)) {
        if (!seen.has(next)) visit([...path, next]);
      }
    }
    visit(['A']);
  } else {
    const queue = [['A']];
    seen.add('A');
    // A broken traversal would grow forever, so the demonstration has a strict limit.
    while (queue.length && visits.length < 10) {
      const path = queue.shift()!;
      for (const next of neighbours(path.at(-1)!)) {
        if (remember && seen.has(next)) continue;
        seen.add(next);
        queue.push([...path, next]);
      }
      record(path, queue.map(p => p.at(-1)).join(' '));
    }
    stopped = queue.length > 0;
  }
  return {
    visual: {
      kind: 'map', height: 130,
      points: Object.keys(paths).map((label, i) => ({
        x: [26, 108, 150, 192, 274][i]!, y: [65, 22, 108, 22, 65][i]!, label,
        state: visits.indexOf(label) !== visits.lastIndexOf(label) ? 'invalid' : route.includes(label) ? 'visited' : undefined,
      })),
      links: Object.keys(paths).flatMap((s, from) => neighbours(s).filter(n => n > s).map(n => ({
        from, to: Object.keys(paths).indexOf(n),
        active: route.includes(s) && route.includes(n) && Math.abs(route.indexOf(s) - route.indexOf(n)) === 1,
      }))),
    },
    status: stopped ? 'overloaded' : depthFirst ? 'busy' : 'ok',
    statusKey: stopped ? 'break.repeated' : depthFirst ? 'exp.deep' : 'exp.broad',
    vars: { route: route.join(' → '), hops: route.length - 1 },
    metrics: [
      { labelKey: 'exp.visits', value: visits.length },
      { labelKey: 'exp.unique', value: new Set(visits).size },
      { labelKey: 'exp.hops', value: route.length - 1 },
    ],
    table: { headKeys: ['exp.turn', 'exp.node', 'exp.route', depthFirst ? 'exp.available' : 'exp.queue'], rows },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'graph-exp',
  controls: [
    { kind: 'toggle', id: 'depth', labelKey: 'exp.depth', initial: false },
    { kind: 'toggle', id: 'closed', labelKey: 'exp.closed', initial: false },
  ],
  evaluate: ({ depth, closed }) => walk(depth === true, closed === true, true),
};

export const BREAK_IT: PanelModel = {
  testId: 'graph-break',
  controls: [{ kind: 'toggle', id: 'forget', labelKey: 'break.forget', initial: false }],
  evaluate: ({ forget }) => walk(false, false, !forget),
};
