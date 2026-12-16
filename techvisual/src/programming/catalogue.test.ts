import { expect, it } from 'vitest';
import { emptyProgress, exportProgress, importProgress, markChecklistItem } from '../platform/progress/model';
import { checklistIds } from '../platform/progress/catalogue';
import { CHECKPOINTS, courseStatus, LANGUAGE_COURSES, listFor, MODULE_COUNT } from './catalogue';
import python from './python';
import javascript from './javascript';
import typescript from './typescript';
import java from './java';
import rust from './rust';

const courses = [python, javascript, typescript, java, rust];

it('publishes a standalone course and stable resume checkpoints for every language', () => {
  expect(courses.map(c => c.id)).toEqual(LANGUAGE_COURSES.map(c => c.id));
  expect(new Set(CHECKPOINTS).size).toBe(20);
  for (const { id, steps, references } of courses) {
    expect(checklistIds(listFor(id))).toEqual(CHECKPOINTS);
    expect(steps).toHaveLength(MODULE_COUNT);
    expect(references.length).toBeGreaterThan(1);
    for (const source of references) expect(new URL(source.url).protocol).toBe('https:');
    for (const step of steps) {
      expect(step.practice.value).not.toBe(step.input.initial);
      const trace = step.run(step.input.initial, false);
      expect(trace.frames.length).toBeGreaterThan(1);
      expect(trace.lines.map(s => s.trim())).toContain(step.bug.fixes[step.bug.correct].line);
      expect(trace.frames.at(-1)?.output).toBeTruthy();
      expect(new Set(step.bug.fixes.map(fix => fix.line)).size).toBe(3);
      expect(new Set(step.prediction.choices).size).toBe(3);
    }
  }
});

it('describes every available practice slider value with its unit or meaning', () => {
  for (const course of courses) {
    for (const { input } of course.steps) {
      for (let value = input.min; value <= input.max; value++) {
        expect(input.valueText(value), input.label).toContain(String(value));
        expect(input.valueText(value), input.label).toMatch(/[a-z]/i);
      }
    }
  }
});

it('names the slider target and gives every replacement its own explanation, separate from the hint', () => {
  for (const { steps } of courses) {
    for (const { practice, bug, title } of steps) {
      expect(practice.task, title).toMatch(new RegExp('^Set the slider to [₹$]?' + practice.value + '\\b'));
      const messages = bug.fixes.map(fix => fix.feedback.trim());
      expect(messages, title).not.toContain('');
      expect(new Set([bug.hint.trim(), ...messages]).size, title).toBe(4);
    }
  }
});

it('explains the actual boundary, row, increment or type check in each reported wrong repair', () => {
  const cases = [
    [python.steps[2], 'for parcel in range(2, parcels + 1):', /skips parcel 1/],
    [javascript.steps[1], 'if (subtotal >= 55) {', /\$50.*\$54/],
    [javascript.steps[4], 'total = total + order[0].qty;', /first row.*current item/],
    [rust.steps[1], 'let action = if waiting == 5 {', /above 5/],
    [rust.steps[2], 'for batch in 0..=batches {', /extra.*batch 0/],
    [typescript.steps[0], 'waiting = waiting + 10;', /10 instead of 1/],
    [typescript.steps[4], 'if (days > 0) {', /number \| string.*typeof days === "number"/],
  ] as const;
  for (const [{ bug }, line, explanation] of cases) {
    const repair = bug.fixes.find(fix => fix.line === line);
    expect(repair, line).not.toBe(bug.fixes[bug.correct]);
    expect(repair?.feedback, line).toMatch(explanation);
  }
});

it('resumes the first gap across non-sequential modules and backup restores', () => {
  const now = new Date();
  const id = listFor('python');
  let p = emptyProgress();
  for (const key of CHECKPOINTS.filter((_, i) => i !== 2)) p = markChecklistItem(p, id, key, now);
  const restored = importProgress(exportProgress(p, now), now);
  if (!restored.ok) throw new Error(restored.error);
  expect(courseStatus(restored.progress.checklists[id])).toMatchObject({ count: 4, step: 0, stage: 2, finished: false });
  const complete = markChecklistItem(restored.progress, id, CHECKPOINTS[2]!, now);
  expect(courseStatus(complete.checklists[id])).toMatchObject({ count: 5, finished: true });
  expect(courseStatus(complete.checklists[listFor('java')])).toMatchObject({ count: 0, finished: false });
  expect(markChecklistItem(complete, id, CHECKPOINTS[2]!, now)).toBe(complete);
});
