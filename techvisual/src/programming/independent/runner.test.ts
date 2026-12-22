import { expect, it } from 'vitest';
import { STORAGE_KEYS } from '../../lib/storage';
import { execute } from '../sandbox';
import { checkCode, loadDraft, saveDraft } from './runner';
import { checkoutCase, shopTask } from './shop';

const nested = [
  'if qty <= stock:',
  '    net = qty * price',
  '    if net >= 500:',
  '        net -= 50',
  '    total = net + net * 5 // 100',
  '    stock -= qty',
  'else:',
  '    total = 0',
  'print(total)',
  'print(stock)',
].join('\n');

it('accepts a nested checkout and rejects extra output, hard-coded receipts and partial runs', () => {
  const cases = shopTask('checkout', false).cases;
  for (const item of cases) expect(checkCode(nested, item).passed, item.label).toBe(true);
  const exact = checkoutCase(15, 10, 50);
  expect(checkCode(nested.replace('>=', '>'), exact).passed).toBe(false);
  expect(checkCode(nested + '\nprint("")', exact).passed).toBe(false);
  expect(checkCode(nested + '\nprint(unknown)', exact).passed).toBe(false);
  expect(cases.every(item => checkCode('print(472)\nprint(5)', item).passed)).toBe(false);
});

it('resumes the correct parent arm through nested elif and else blocks', () => {
  const code = [
    'for n in range(6):', '    if n < 1:', '        print(0)',
    '    elif n < 3:', '        if n == 1:', '            print(1)', '        else:', '            print(2)',
    '    else:', '        if n == 3:', '            print(3)', '        elif n == 4:', '            print(4)',
    '        else:', '            break', '        print(9)', '    print(8)', 'print(7)',
  ].join('\n');
  const last = execute('python', code).frames.at(-1)!;
  expect(last.error).toBeUndefined();
  expect(last.output).toBe('0\n8\n1\n8\n2\n8\n3\n9\n8\n4\n9\n8\n7');
  expect(execute('python', 'if True:\n    if True:\n        break').frames.at(-1)?.error).toContain('Use break inside');
  expect(execute('python', 'while True:\n    if True:\n        if False: break').frames.at(-1)?.error).toContain('Step limit');
});

it('separates draft keys and discards malformed or oversized entries without executing them', () => {
  const key = STORAGE_KEYS.pythonDrafts;
  localStorage.setItem(key, 'invalid');
  expect(loadDraft('print')).toBeUndefined();
  localStorage.setItem(key, JSON.stringify({ returns: 'a'.repeat(3000), stock: 123, outside: 'ignore', print: 'print(qty)' }));
  expect(loadDraft('outside')).toBeUndefined();
  expect(loadDraft('stock')).toBeUndefined();
  expect(loadDraft('returns')).toBeUndefined();
  expect(saveDraft('print-review', 'print(item)')).toBe(true);
  expect(loadDraft('print')).toBe('print(qty)');
  expect(loadDraft('print-review')).toBe('print(item)');
  saveDraft('print');
  saveDraft('print-review');
  expect(localStorage.getItem(key)).toBeNull();
});
