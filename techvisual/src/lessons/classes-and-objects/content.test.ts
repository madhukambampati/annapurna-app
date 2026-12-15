import { expect, it } from 'vitest';
import { ACTION_AMOUNTS } from './sim';
import en from '../../../content/classes-and-objects/en.json';
import te from '../../../content/classes-and-objects/te.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';

lessonContentSuite({
  id: 'classes-and-objects',
  diagram, beginner,
  en,
  te,
  requiredKeys: [
    ...Object.keys(ACTION_AMOUNTS).map((a) => `break.action.${a}`),
    ...['applied', 'rejected', 'compileError'].map((o) => `break.event.${o}`),
    ...['notPositive', 'insufficientFunds', 'privateField'].map((r) => `break.reason.${r}`),
    'break.invalidAmount',
    'break.code.public',
    'break.code.private',
    'exp.status.shared',
    'exp.status.alone',
  ],
});

it('checks non-positive amounts before subtracting in each published withdrawal example', () => {
  for (const example of en.config.examples) {
    const body = example.code.split('withdraw(')[1]!;
    const guard = body.indexOf('cents <= 0');
    expect(guard, example.language).toBeGreaterThan(-1);
    expect(body.indexOf('-= cents'), example.language).toBeGreaterThan(guard);
  }
  for (const content of [en, te]) {
    expect(content.strings['break.code.private'].split('withdraw(')[1]).toContain('amount <= 0');
  }
});
