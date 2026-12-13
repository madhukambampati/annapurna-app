import type { Outcome, PanelModel } from '../../lesson-kit/model';

const stops = ['A', 'B', 'C', 'D'] as const;
type Stop = typeof stops[number];
type Links = Record<Stop, Stop[]>;

export function mapRoutes(closeB: boolean, closeC: boolean): Links {
  return { A: ['B', 'C'], B: closeB ? [] : ['D'], C: closeC ? [] : ['D'], D: [] };
}

// Explore one more leg at a time. Each stop can enter the queue at most once.
export function shortestTrip(links: Links, start: Stop, end: Stop): Stop[] {
  const queue: Stop[][] = [[start]];
  const seen = new Set<Stop>([start]);
  for (const path of queue) {
    const stop = path[path.length - 1]!;
    if (stop === end) return path;
    for (const next of links[stop]) {
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push([...path, next]);
    }
  }
  return [];
}

function show(links: Links, matrix: boolean, returning: boolean): Outcome {
  const trip = returning ? shortestTrip(links, 'D', 'A') : shortestTrip(links, 'A', 'D');
  const edges = stops.reduce((total, s) => total + links[s].length, 0);
  return {
    visual: {
      kind: 'map', height: 130, directed: true,
      points: stops.map((label, i) => ({
        x: [25, 150, 150, 275][i]!, y: [65, 22, 108, 65][i]!, label,
        state: trip.includes(label) ? 'visited' : undefined,
      })),
      links: stops.flatMap((s, from) => links[s].map(dest => ({
        from, to: stops.indexOf(dest), active: trip.includes(s) && trip[trip.indexOf(s) + 1] === dest,
      }))),
    },
    status: trip.length ? 'ok' : 'overloaded',
    statusKey: returning ? (trip.length ? 'back' : 'noReturn') : !trip.length ? 'blocked' : trip[1] === 'B' ? 'viaB' : 'viaC',
    metrics: [
      { labelKey: 'route', value: trip.length ? trip.join(' → ') : '@none' },
      { labelKey: 'edges', value: edges },
      { labelKey: matrix ? 'cells' : 'entries', value: matrix ? stops.length ** 2 : edges },
    ],
    table: {
      headKeys: matrix ? ['from', 'toA', 'toB', 'toC', 'toD'] : ['from', 'neighbours'],
      rows: stops.map(stop => ({
        cells: matrix ? [stop, ...stops.map(to => Number(links[stop].includes(to)))]
          : [stop, links[stop].join(', ') || '@none'],
        tone: trip.includes(stop) ? 'info' : undefined,
      })),
    },
  };
}

const matrixView = { kind: 'toggle', id: 'matrix', labelKey: 'matrix', initial: false } as const;
export const EXPERIMENT: PanelModel = {
  testId: 'graph-representations-exp',
  controls: [
    matrixView,
    { kind: 'toggle', id: 'closeB', labelKey: 'closeB', initial: false },
    { kind: 'toggle', id: 'closeC', labelKey: 'closeC', initial: false },
  ],
  evaluate: x => show(mapRoutes(Boolean(x.closeB), Boolean(x.closeC)), Boolean(x.matrix), false),
};

export const BREAK_IT: PanelModel = {
  testId: 'graph-representations-break',
  controls: [
    { kind: 'toggle', id: 'missing', labelKey: 'missing', initial: false },
    matrixView,
  ],
  evaluate(x) {
    const links = mapRoutes(false, false);
    links.B.push('A');
    if (!x.missing) links.D.push('B');
    return show(links, Boolean(x.matrix), true);
  },
};
