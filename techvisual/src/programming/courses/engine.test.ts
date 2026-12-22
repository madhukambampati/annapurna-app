import { describe, expect, it } from 'vitest';
import { assessmentSpec, checklistIds } from '../../platform/progress/catalogue';
import { addAssessment, emptyProgress, exportProgress, importProgress } from '../../platform/progress/model';
import { gradeQuiz, questionProblems } from '../../platform/quiz/quiz';
import { CHECKPOINTS, LANGUAGE_COURSES, listFor } from '../catalogue';
import { challenges, sampleAnswer, verifyProgram } from '../challenges';
import { codingList, examId, examSize, languageStatus, writingTasks } from '../progression';
import { tracks } from './all';
import python from '../python';
import java from '../java';
import javascript from '../javascript';
import typescript from '../typescript';
import rust from '../rust';

const foundations = { python, java, javascript, typescript, rust };
import { predict, questions, trackKeys, walkthrough } from './engine';
import { levels } from './model';
import { acceptsRepair } from './repairs';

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
        expect(frames.at(-1)?.error ?? frames.at(-1)?.output).toEqual(topic.run(sample, broken).result);
      }
    }
  });

  for (const task of writingTasks) it('runs ' + task + ' against the full set of cases', () => {
    const result = verifyProgram(id, task, sampleAnswer(id, task));
    expect(result.map(row => row.actual)).toEqual(result.map(row => row.expected));
    expect(result.every(row => row.passed)).toBe(true);
    expect(result.length).toBe(challenges[task].inputs.length);
    for (const source of ['', 'unknown()', sampleAnswer(id, task) + '\nfetch("secret")']) {
      expect(verifyProgram(id, task, source).every(row => row.passed)).toBe(false);
    }
  });

  it('teaches syntax and gives specific feedback before moving on', () => {
    for (const step of foundations[id].steps) {
      expect(step.syntaxHelp.length).toBeGreaterThan(45);
      expect(new Set(step.prediction.feedback).size).toBe(3);
      for (const why of step.prediction.feedback) expect(why.trim().length).toBeGreaterThan(15);
    }
    expect(track.project.preparation.length).toBeGreaterThanOrEqual(3);
    for (const topic of track.topics) {
      expect(topic.guide.length, topic.id).toBeGreaterThanOrEqual(2);
      expect(new Set(topic.guide).size).toBe(topic.guide.length);
      expect(acceptsRepair(topic, id, topic.repair[0])).toBe(false);
      for (const ok of [topic.repair[1], ...topic.alternatives ?? []]) {
        expect(acceptsRepair(topic, id, ok), topic.id + ' ' + ok).toBe(true);
        expect(acceptsRepair(topic, id, ok + '\nfetch("private")')).toBe(false);
      }
    }
  });

  it('samples foundations, each workshop level and new applications, rotating through the bank', () => {
    const seen = new Set<string>();
    for (let i = 0; i < track.topics.length; i++) {
      const quiz = questions(track, foundations[id], i);
      expect(quiz).toHaveLength(8);
      for (const q of quiz) seen.add(q.id);
      expect(quiz.filter(q => q.id.startsWith('start-'))).toHaveLength(2);
      expect(quiz.filter(q => q.id.startsWith('apply-'))).toHaveLength(2);
      for (const level of levels) expect(quiz.filter(q =>
        track.topics.some(t => t.id === q.id && t.level === level))).toHaveLength(1);
    }
    expect(seen.size).toBe(track.topics.length + 5 + 2);
  });

  it('preserves existing foundations, grades real attempts and round trips local records', () => {
    const before = emptyProgress();
    before.checklists[listFor(id)] = [...CHECKPOINTS];
    const now = new Date('2026-01-01T00:00:00.000Z');
    expect(languageStatus(id, before).next).toBe(track.topics[0]!.id);
    expect(languageStatus(id, before).complete).toBe(false);
    before.checklists[codingList(id)] = keys;
    expect(languageStatus(id, before).next).toBe('assessment');
    const quiz = questions(track, foundations[id], 0);
    expect(quiz).toHaveLength(examSize);
    expect(questions(track, foundations[id], 1)).not.toEqual(quiz);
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

it('keeps tokens, string contents, formats and operator boundaries intact', () => {
  const find = (id: keyof typeof tracks, topic: string) => tracks[id].topics.find(t => t.id === topic)!;
  const integer = find('python', 'type-conversion');
  expect(acceptsRepair(integer, 'python', 'int ( raw , 10 )')).toBe(true);
  expect(acceptsRepair(integer, 'python', 'i nt(raw)')).toBe(false);
  const sliced = find('python', 'string-slices');
  expect(acceptsRepair(sliced, 'python', '0 : 3 : 1')).toBe(true);
  expect(acceptsRepair(find('python', 'string-formatting'), 'python', '0 4d')).toBe(false);
  expect(acceptsRepair(find('java', 'division'), 'java', '2 d')).toBe(false);
  expect(acceptsRepair(find('javascript', 'dom-events'), 'javascript', "'click'")).toBe(true);
  expect(acceptsRepair(find('javascript', 'dom-events'), 'javascript', "' click '")).toBe(false);
  expect(acceptsRepair(find('typescript', 'literal-unions'), 'typescript', '== =')).toBe(false);
  expect(acceptsRepair(find('rust', 'slices'), 'rust', '0 . . 3')).toBe(false);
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
