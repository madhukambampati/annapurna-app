import { expect, it } from 'vitest';
import course from '../java';
import track from './java';
import { acceptsRepair } from './repairs';

it('distinguishes a zero-based loop from missing the last case in the Java predictions', () => {
  const { choices, feedback } = course.steps[2].prediction;
  expect(feedback[choices.indexOf('Case 0\nCase 1\nCase 2')]).toMatch(/start.*zero/i);
  expect(feedback[choices.indexOf('Case 1\nCase 2')]).toContain('<=');
});

it('distinguishes Java value equality, object identity and invalid character literals', () => {
  const strings = track.topics.find(topic => topic.id === 'string-equality')!;
  for (const fragment of ['label.equals("OPEN")', '"OPEN".equals(label)', 'java.util.Objects.equals(label,"OPEN")']) {
    expect(acceptsRepair(strings, 'java', fragment), fragment).toBe(true);
  }
  for (const fragment of ['label == "OPEN"', "label.equals('OPEN')", 'label.equals("O PEN")']) {
    expect(acceptsRepair(strings, 'java', fragment), fragment).toBe(false);
  }
});

it('accepts both orders of the withdrawal checks and rejects missing boundary cases', () => {
  const wallet = track.topics.find(topic => topic.id === 'encapsulation')!;
  for (const fragment of ['n>0 && n<=balance', 'n <= balance && n > 0', 'n>=1 && n<=balance']) {
    expect(acceptsRepair(wallet, 'java', fragment), fragment).toBe(true);
  }
  for (const fragment of ['n <= balance', 'n > 0 && n < balance', 'n > 0 || n <= balance']) {
    expect(acceptsRepair(wallet, 'java', fragment), fragment).toBe(false);
  }
});
