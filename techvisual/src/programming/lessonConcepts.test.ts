import { expect, it } from 'vitest';
import { LANGUAGE_COURSES, MODULE_COUNT } from './catalogue';
import { tracks } from './courses/all';
import { foundationConcept, workshopConcept } from './lessonConcepts';
import { execute, firstLine } from './sandbox';

for (const { id, name } of LANGUAGE_COURSES) {
  it(name + ' names each concept before its task and distinguishes neighbouring topics', () => {
    const skills = [
      ...Array.from({ length: MODULE_COUNT }, (_, i) => foundationConcept(id, i)),
      ...tracks[id].topics.map(topic => workshopConcept(id, topic)),
    ];
    for (const skill of skills) expect(skill).toMatch(/[a-zA-Z]{2}/);
    expect(new Set(skills).size).toBe(skills.length);
    expect(skills).toContain('What is programming?');
    expect(skills).toContain('Comments and syntax');
  });

  it(name + ' lets a newcomer run and change a single line in the practice interpreter', () => {
    for (const greeting of ['Hello', 'Open']) {
      const trace = execute(id, firstLine[id].replace('Hello', greeting));
      expect(trace.frames.at(-1)?.error).toBeUndefined();
      expect(trace.frames.at(-1)?.output).toBe(greeting);
    }
  });
}
