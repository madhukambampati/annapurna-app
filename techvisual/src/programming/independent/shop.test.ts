import { describe, expect, it } from 'vitest';
import { execute } from '../sandbox';
import { checkoutCase, shopTask, type ShopCase, type ShopId } from './shop';

// Independent Python programs used only by tests. Keep them out of the UI.
// The same examples, all supplied inputs and every worked example were
// compared with Python 3 stdout. Expected strings omit the last newline.
const programs: Record<ShopId, [string, string]> = {
  print: ['print(qty)', 'print(item)\nprint(aisle)'],
  stock: ['print(stock - sold)', 'print(stock + boxes * size - damaged)'],
  discount: [
    'if subtotal >= 500:\n    subtotal -= 50\nprint(subtotal)',
    'if weight <= 500:\n    print(20)\nelif weight <= 1000:\n    print(35)\nelse:\n    print(60)',
  ],
  basket: [
    'total = 0\nfor price in prices:\n    total += price\nprint(total)',
    'total = 0\nfor count in counts:\n    if count < 3:\n        total += 1\nprint(total)',
  ],
  tax: [
    'def gst(amount):\n    return amount * 5 // 100\nprint(gst(net))',
    'def fee(count, size):\n    return (count + size - 1) // size * 4\nprint(fee(items, capacity))',
  ],
  audit: [
    'left = stock - sold\nif left <= 5:\n    print("Reorder")\nelse:\n    print("Ready")',
    'kept = paid\nfor amount in refunds:\n    kept -= amount\nprint(kept)',
  ],
  checkout: [
    'subtotal = price * qty\nif subtotal >= 500:\n    subtotal -= 50\ndue = 0\nif qty <= stock:\n    due = subtotal + subtotal * 5 // 100\n    stock -= qty\nprint(due)\nprint(stock)',
    'if qty >= 12:\n    price -= 2\nnet = qty * price\nif qty > stock:\n    net = 0\nelse:\n    stock -= qty\nprint(net + net * 5 // 100)\nprint(stock)',
  ],
  returns: [
    'refund = 0\nif qty > 0 and qty <= sold - prior:\n    stock += qty\n    refund = qty * paid\nprint(refund)\nprint(stock)',
    'if qty > 0 and qty <= eligible and qty <= available:\n    original += qty\n    available -= qty\n    print("Accepted")\nelse:\n    print("Declined")\nprint(original)\nprint(available)',
  ],
};
const worked: Record<ShopId, [string, string]> = {
  print: ['4', 'Pune\nPark Road'], stock: ['28', '26'], discount: ['Gift', 'Child'], basket: ['11', '2'],
  tax: ['2', '3'], audit: ['True', '17'], checkout: ['0\n5', '220'], returns: ['True', 'False'],
};

function run(code: string) {
  const result = execute('python', code);
  const last = result.frames.at(-1)!;
  expect(last.error, code).toBeUndefined();
  return { output: last.output, printed: result.printCount };
}

function verify(code: string, example: ShopCase) {
  expect(run(example.input + '\n' + code), example.label).toEqual({
    output: example.expected, printed: example.expected.split('\n').length,
  });
}

for (const id of Object.keys(programs) as ShopId[]) {
  describe(id + ' independent Python task', () => {
    for (const recall of [false, true]) {
      const variant = recall ? 1 : 0;
      const task = shopTask(id, recall);
      const label = recall ? 'recall' : 'first';
      it(label + ' gives a distinct problem, graduated hints and a working example', () => {
        expect(task.brief).not.toBe(shopTask(id, !recall).brief);
        expect(task.hints.length).toBeGreaterThanOrEqual(2);
        expect(task.references.length).toBeGreaterThan(0);
        for (const { url } of task.references) expect(new URL(url).origin).toBe('https://docs.python.org');
        expect(run(task.sample).output).toBe(worked[id][variant]);
        expect(Boolean(task.starter)).toBe(id === 'audit');
      });
      it(label + ' rejects a constant answer and checks varied inputs', () => {
        expect(task.cases.length).toBeGreaterThanOrEqual(4);
        expect(new Set(task.cases.map(c => c.expected)).size).toBeGreaterThan(1);
        for (const field of ['input', 'label'] as const) {
          expect(new Set(task.cases.map(c => c[field])).size).toBe(task.cases.length);
        }
      });
      it.each(task.cases)(label + ' · $label', example => verify(programs[id][variant], example));
      if (id === 'audit') it(label + ' reproduces a real failure alongside passing examples', () => {
        const outcomes = task.cases.map(c => run(c.input + '\n' + task.starter).output === c.expected);
        expect(outcomes[0]).toBe(false);
        expect(outcomes).toContain(true);
      });
    }
  });
}

describe('custom checkout', () => {
  it.each([[0, 1, 1, '0\n0'], [3, 3, 99, '311\n0'], [99, 99, 99, '10238\n0'], [10, 10, 50, '472\n0'],
    [5, 6, 93, '0\n5'], [15, 10, 55, '525\n5']] as const)('stock %i, quantity %i, price %i', (stock, qty, price, expected) => {
    const example = checkoutCase(stock, qty, price);
    expect(example.expected).toBe(expected);
    verify(programs.checkout[0], example);
  });

  it.each([[-1, 1, 1], [0, 0, 1], [1, 1, 0], [100, 1, 1], [1, 100, 1], [1, 1, 100],
    [2.5, 2, 2], [2, NaN, 2], [2, 2, Infinity]])('rejects unsafe input %s / %s / %s', (stock, qty, price) => {
    expect(() => checkoutCase(stock, qty, price)).toThrow(RangeError);
  });
});

describe('checkout failure detection', () => {
  // These defects all pass the example order. A second input must expose
  // each one before a learner can pass the checkout.
  it.each([
    ['excludes an exact ₹500 subtotal', 'subtotal >= 500', 'subtotal > 500'],
    ['ignores the last available pack', 'qty <= stock', 'qty < stock'],
    ['lets rejected sales reduce stock', '    stock -= qty', 'stock -= qty'],
    ['rounds the tax too early', 'subtotal * 5 // 100', 'subtotal // 100 * 5'],
  ])('%s', (_, good, fault) => {
    const bad = programs.checkout[0].replace(good, fault);
    const [example, ...rest] = shopTask('checkout', false).cases;
    verify(bad, example!);
    expect(rest.some(c => run(c.input + '\n' + bad).output !== c.expected)).toBe(true);
  });

  it('catches a refund based on the original purchase alone', () => {
    const bad = programs.returns[0].replace('sold - prior', 'sold');
    const cases = shopTask('returns', false).cases;
    verify(bad, cases[0]!);
    expect(cases.some(c => run(c.input + '\n' + bad).output !== c.expected)).toBe(true);
  });
});
