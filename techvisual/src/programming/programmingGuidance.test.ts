import { expect, it } from 'vitest';
import { LANGUAGE_COURSES } from './catalogue';
import { tracks } from './courses/all';
import { listing, predict, predictionContrast } from './courses/engine';
import { execute, firstLine } from './sandbox';

for (const { id, name } of LANGUAGE_COURSES) {
  it(name + ' can explain every wrong workshop prediction using the actual code or input', () => {
    for (const topic of tracks[id].topics) {
      const choices = predict(topic, 0).options;
      for (const choice of choices.slice(1)) {
        const contrast = predictionContrast(topic, choice)!;
        expect(contrast, topic.id).toBeDefined();
        expect(contrast.shown, topic.id).toBe(listing(topic, 0, false)[contrast.line - 1]!.trim());
        expect(contrast.shown, topic.id).not.toBe(contrast.other);
        expect(contrast.shown, topic.id).not.toBe('');
        if (contrast.otherInput === undefined) {
          expect(topic.run(0, true).result).toBe(choice);
          expect(contrast.reason).toBe(topic.repair[2]);
        } else {
          const sample = topic.samples.findIndex(([, literal]) => literal === contrast.otherInput);
          expect(sample).toBeGreaterThan(0);
          expect(topic.run(sample, false).result).toBe(choice);
        }
      }
    }
  });

  it(name + ' explains unquoted words and incomplete print calls without silently fixing them', () => {
    const greeting = firstLine[id].replace('Hello', 'Namaste');
    const word = execute(id, greeting.replace('"Namaste"', 'Namaste'));
    expect(word.printCount).toBe(0);
    expect(word.frames.at(-1)?.error).toContain('quotes');
    expect(word.frames.at(-1)?.error).toContain(greeting);
    const incomplete = execute(id, greeting.replace(')', ''));
    expect(incomplete.printCount).toBe(0);
    expect(incomplete.frames.at(-1)?.error).toContain('closing parenthesis');
    expect(incomplete.frames.at(-1)?.error).toContain(greeting);
    expect(execute(id, greeting).frames.at(-1)?.output).toBe('Namaste');
  });
}

it('distinguishes the text of a greeting from a variable already assigned a value', () => {
  const trace = execute('python', 'Namaste = "Hello"\nprint(Namaste)');
  expect(trace.frames.at(-1)?.output).toBe('Hello');
  expect(trace.frames.at(-1)?.error).toBeUndefined();
});
