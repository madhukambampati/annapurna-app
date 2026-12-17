import { describe, expect, it } from 'vitest';
import { assessmentSpec, checklistIds } from '../../platform/progress/catalogue';
import { addAssessment, emptyProgress, exportProgress, importProgress } from '../../platform/progress/model';
import { gradeQuiz, questionProblems } from '../../platform/quiz/quiz';
import { CHECKPOINTS, LANGUAGE_COURSES, listFor } from '../catalogue';
import { challenges, sampleAnswer, verifyProgram } from '../challenges';
import { codingList, codingTasks, examId, examSize, languageStatus } from '../progression';
import { tracks } from './all';
import { predict, questions, trackKeys, walkthrough } from './engine';
import { levels } from './model';

for (const { id, name } of LANGUAGE_COURSES) describe(name + ' course', () => {
  const track = tracks[id];
  const keys = trackKeys(track);

  it('keeps progress keys stable, and covers all four stages in order', () => {
    expect(keys).toEqual(checklistIds(codingList(id)));
    expect(keys.length).toBe(new Set(keys).size);
    expect(keys.every(key => key.length <= 80 && /^[a-z0-9-]+$/.test(key))).toBe(true);
    const order = track.topics.map(topic => levels.indexOf(topic.level));
    expect(order).toEqual([...order].sort());
    for (const level of levels) expect(track.topics.filter(topic => topic.level === level).length).toBeGreaterThanOrEqual(2);
    const { project } = track;
    expect(project.filename).toMatch(/^[\w-]+\.[a-z]+$/);
    expect(project.checks.length).toBeGreaterThanOrEqual(3);
    expect(project.starter.length).toBeGreaterThan(120);
    expect(assessmentSpec(examId(id))?.total).toBe(examSize);
  });

  for (const topic of track.topics) it(topic.id + ' has valid traces, predictions and a repair that changes the result', () => {
    expect(topic.id).not.toMatch(/^(start-|editor$|project$|assessment$)/);
    expect(topic.explain.length).toBeGreaterThan(60);
    expect(topic.concepts.length).toBeGreaterThan(1);
    expect(topic.interview[1].length).toBeGreaterThan(20);
    expect(new URL(topic.source).protocol).toBe('https:');
    expect(topic.code).toContain('@input');
    expect(topic.code).toContain('@edit');
    expect(topic.repair[1].trim()).not.toBe('');
    expect(topic.repair[1]).not.toMatch(/[\r\n]/);
    expect(topic.run(0, true).result).not.toBe(topic.run(0, false).result);
    expect(topic.run(0, false).result).not.toBe(topic.run(1, false).result);
    for (const sample of topic.samples.keys()) {
      const correct = predict(topic, sample);
      expect(correct.options[0]).toEqual(topic.run(sample, false).result);
      expect(new Set(correct.options).size).toBeGreaterThan(1);
      for (const broken of [false, true]) {
        const { lines, frames } = walkthrough(topic, sample, broken);
        expect(lines.join('\n')).not.toMatch(/@(edit|input)/);
        expect(lines.join('\n')).toContain(topic.repair[broken ? 0 : 1]);
        expect(frames.length).toBeGreaterThanOrEqual(2);
        for (const frame of frames) {
          expect(lines[frame.line - 1]?.trim(), String(frame.line)).toBeTruthy();
          expect(frame.note.trim()).toBeTruthy();
        }
        expect(frames.at(-1)?.output).toEqual(topic.run(sample, broken).result);
      }
    }
  });

  for (const task of codingTasks) it('runs ' + task + ' against the full set of cases', () => {
    const result = verifyProgram(id, task, sampleAnswer(id, task));
    expect(result.map(row => row.actual)).toEqual(result.map(row => row.expected));
    expect(result.every(row => row.passed)).toBe(true);
    expect(result.length).toBe(challenges[task].inputs.length);
    for (const source of ['', 'unknown()', sampleAnswer(id, task) + '\nfetch("secret")']) {
      expect(verifyProgram(id, task, source).every(row => row.passed)).toBe(false);
    }
  });

  it('preserves existing foundations, grades real attempts and round trips local records', () => {
    const before = emptyProgress();
    before.checklists[listFor(id)] = [...CHECKPOINTS];
    const now = new Date('2026-01-01T00:00:00.000Z');
    expect(languageStatus(id, before).next).toBe(track.topics[0]!.id);
    expect(languageStatus(id, before).complete).toBe(false);
    before.checklists[codingList(id)] = keys;
    expect(languageStatus(id, before).next).toBe('assessment');
    const quiz = questions(track, 0);
    expect(quiz).toHaveLength(examSize);
    expect(questions(track, 1)).not.toEqual(quiz);
    expect(new Set(quiz.map(q => q.id)).size).toBe(examSize);
    expect(gradeQuiz(quiz, {}).score).toBe(0);
    for (const q of quiz) {
      expect(questionProblems(q).filter(issue => issue !== 'duplicate options')).toEqual([]);
      expect(new Set(q.options).size).toBe(q.options.length); // Code output can differ by case.
    }
    const { score, total, byTopic } = gradeQuiz(quiz, Object.fromEntries(quiz.map(q => [q.id, q.correct])));
    const after = addAssessment(before, { id: examId(id), at: now.toISOString(), score, total, byTopic }, now);
    expect(languageStatus(id, after).complete).toBe(true);
    expect(importProgress(exportProgress(after, now), now)).toEqual({ ok: true, progress: after });
  });
});

it('distinguishes an empty queue from a blank line and rejects hard-coded countdowns', () => {
  const rows = verifyProgram('python', 'countdown', 'if units == 1:\n    print(1)\nif units == 0:\n    print("")');
  const one = rows.find(row => row.units === 1)!;
  expect(one.actual).toBe(one.expected);
  expect(one.passed).toBe(false);
  expect(one.feedback).toContain('while');
  const empty = rows.find(row => row.units === 0)!;
  expect(empty.passed).toBe(false);
  expect(empty.feedback).toContain('blank print');
});
