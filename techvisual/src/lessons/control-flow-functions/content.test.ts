import { expect, it } from 'vitest';
import en from '../../../content/control-flow-functions/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'control-flow-functions', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });

it('keeps the Python checkout in whole cents and in step with the three diagram items', () => {
  const sample = en.config.examples.find(example => example.code.includes('def cart_total'))!.code;
  expect(sample).not.toMatch(/\bfloat\b|\d+\.\d+/);
  const items = [...sample.matchAll(/'price_cents': (\d+), 'qty': (\d+)/g)];
  const subtotals = items.map(([, price, quantity]) => Number(price) * Number(quantity));
  expect(subtotals).toEqual([12, 0, 108]);
  const cents = subtotals.reduce((sum, n) => sum + n, 0);
  expect(cents).toBe(Number(en.strings['packet.total']));
  expect(sample).toContain('return (total * 90 + 50) // 100');
  expect(Math.floor((cents * 90 + 50) / 100)).toBe(Number(en.strings['packet.108']));
});
