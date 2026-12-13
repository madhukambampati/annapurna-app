import type { Outcome, PanelModel } from '../../lesson-kit/model';

interface Branch { key: number; left?: Branch; right?: Branch }
const balanced = [4, 2, 6, 1, 3, 5, 7];
const ordered = [1, 2, 3, 4, 5, 6, 7];

function add(tree: Branch | undefined, key: number): Branch {
  if (!tree) return { key };
  if (key < tree.key) tree.left = add(tree.left, key);
  if (key > tree.key) tree.right = add(tree.right, key);
  return tree;
}

// Children must respect the limits inherited from every ancestor.
function misplaced(tree?: Branch, low = -Infinity, high = Infinity): number[] {
  if (!tree) return [];
  return [
    ...misplaced(tree.left, low, tree.key),
    ...(tree.key <= low || tree.key >= high ? [tree.key] : []),
    ...misplaced(tree.right, tree.key, high),
  ];
}

function traceSearch(target: number, shape: 'balanced' | 'ordered' | 'swapped') {
  if (!Number.isInteger(target)) throw new RangeError('The search key must be an integer');
  const root = (shape === 'ordered' ? ordered : balanced).reduce<Branch | undefined>(add, undefined)!;
  if (shape === 'swapped') {
    // Both local child comparisons still pass. Each swapped key violates the root bound.
    root.left!.right!.key = 5;
    root.right!.left!.key = 3;
  }
  const invalid = misplaced(root);
  const path: number[] = [];
  let node: Branch | undefined = root;
  while (node) {
    path.push(node.key);
    if (target === node.key) break;
    node = target < node.key ? node.left : node.right;
  }
  return { root, path, found: !!node, invalid };
}

export function search(target: number, shape: Parameters<typeof traceSearch>[1]) {
  const { path, found, invalid } = traceSearch(target, shape);
  return { path, found, invalid };
}

function lookup(key: number, shape: Parameters<typeof search>[1]): Outcome {
  const { root, path, found, invalid } = traceSearch(key, shape);
  const visual: Extract<Outcome['visual'], { kind: 'map' }> = { kind: 'map', points: [], links: [], height: 145 };
  function draw(node: Branch, depth: number, x: number, parent?: number) {
    const next = visual.points.length;
    const visited = path.includes(node.key);
    const y = 21 + depth * (shape === 'ordered' ? 17 : 52);
    visual.points.push({ x, y, label: String(node.key), state: invalid.includes(node.key) ? 'invalid'
      : visited && node.key === key ? 'match' : visited ? 'visited' : undefined });
    if (parent !== undefined) visual.links.push({ from: parent, to: next, active: visited });
    const spread = shape === 'ordered' ? 42 : 76 / (depth + 1);
    if (node.left) draw(node.left, depth + 1, x - spread, next);
    if (node.right) draw(node.right, depth + 1, x + spread, next);
  }
  draw(root, 0, shape === 'ordered' ? 24 : 150);
  return {
    visual,
    status: invalid.length ? 'overloaded' : found ? 'ok' : 'busy',
    statusKey: invalid.length ? 'misplaced' : found ? 'found' : 'missing',
    vars: { key, visits: path.length, invalid: invalid.join(', ') },
    metrics: [
      { labelKey: 'visits', value: path.length },
      { labelKey: 'violations', value: invalid.length, tone: invalid.length ? 'bad' : 'ok' },
    ],
    table: {
      headKeys: ['step', 'key', 'decision'],
      rows: path.map((value, i) => ({
        cells: [i + 1, value, key === value ? '@match' : key < value ? '@left' : '@right'],
        tone: invalid.includes(value) ? 'bad' : key === value ? 'ok' : undefined,
      })),
    },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'binary-search-trees-exp',
  controls: [
    { kind: 'slider', id: 'target', labelKey: 'target', min: 1, max: 8, initial: 5 },
    { kind: 'toggle', id: 'ordered', labelKey: 'ordered', initial: false },
  ],
  evaluate: x => lookup(Number(x.target), x.ordered ? 'ordered' : 'balanced'),
};

export const BREAK_IT: PanelModel = {
  testId: 'binary-search-trees-break',
  controls: [
    { kind: 'toggle', id: 'swapped', labelKey: 'swapped', initial: false },
    { kind: 'choice', id: 'target', labelKey: 'target', initial: '5',
      options: [{ value: '5', labelKey: 'five' }, { value: '3', labelKey: 'three' }] },
  ],
  evaluate: x => lookup(Number(x.target), x.swapped ? 'swapped' : 'balanced'),
};
