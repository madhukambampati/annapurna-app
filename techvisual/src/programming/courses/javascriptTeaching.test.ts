import { expect, it } from 'vitest';
import course from '../javascript';
import track from './javascript';
import { acceptsRepair } from './repairs';

function accepts(id: string, fragment: string) {
  const topic = track.topics.find(t => t.id === id)!;
  return acceptsRepair(topic, 'javascript', fragment);
}

it('explains the difference between joining digits and printing the starting cart count', () => {
  const { choices, feedback } = course.steps[0].prediction;
  expect(feedback[choices.indexOf('21')]).toContain('2 + "1"');
  expect(feedback[choices.indexOf('2')]).toContain('next');
});

it('recognises a field lookup by name and preserves spaces inside the name', () => {
  for (const fragment of ['"team"', "'team'", '`team`', 'box.name']) {
    expect(accepts('form-values', fragment), fragment).toBe(true);
  }
  for (const fragment of ['"teamBox"', 'box.id', '"team "', '` team`', 'box.name + " "']) {
    expect(accepts('form-values', fragment), fragment).toBe(false);
  }
});

it('accepts the same withdrawal rule in either order and rejects partial checks', () => {
  for (const fragment of ['n > 0 && n <= this.#left', 'n<=this.#left&&n>0', '0<n && n<=this.#left']) {
    expect(accepts('private-fields', fragment), fragment).toBe(true);
  }
  for (const fragment of ['n <= this.#left', 'n > 0 || n <= this.#left', 'n > 0 && n < this.#left']) {
    expect(accepts('private-fields', fragment), fragment).toBe(false);
  }
});

it('lets learners reject failed HTTP statuses without accepting a single hardcoded failure', () => {
  expect(accepts('fetch-response', 'response.status < 200 || response.status >= 300')).toBe(true);
  expect(accepts('fetch-response', 'response.ok===false')).toBe(true);
  expect(accepts('fetch-response', 'response.status === 503')).toBe(false);
});
