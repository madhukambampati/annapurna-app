import { describe, expect, it } from 'vitest';
import { addAssessment, emptyProgress, exportProgress, importProgress, markChecklistItem } from '../../platform/progress/model';
import { CHECKPOINTS } from '../catalogue';
import { codingList, codingTasks, languageStatus, originalPythonTopics, phases } from '../progression';
import { projectTests } from '../projectTests';
import { predict, trackKeys } from './engine';
import python from './python';

const now = new Date('2026-12-22T00:00:00.000Z');
const id = codingList('python');
const beginnings = ['first-greeting', 'first-execution', 'first-comments', 'first-input'];
const additions = {
  Beginner: ['constants', 'enumerate'],
  Intermediate: ['recursion', 'lambda', 'map', 'filter', 'reduce', 'csv-files', 'virtual-environments', 'pip', 'api-requests', 'regular-expressions'],
  Advanced: ['multiprocessing'],
  Professional: ['garbage-collection', 'gil', 'bytecode', 'cache-misses', 'package-version'],
};

describe('Python additions', () => {
  it('keeps the original workshop sequence and appends each group at its own level', () => {
    const topics = python.topics;
    expect(topics.slice(0, beginnings.length).map(t => t.id)).toEqual(beginnings);
    expect(topics.filter(t => originalPythonTopics.has(t.id)).map(t => t.id)).toEqual([...originalPythonTopics]);
    for (const [level, added] of Object.entries(additions)) {
      const group = topics.filter(t => t.level === level).map(t => t.id);
      expect(group.slice(-added.length)).toEqual(added);
    }
    for (const topic of topics.filter(t => !originalPythonTopics.has(t.id))) {
      const question = predict(topic, 0);
      expect(question.options.length, topic.id).toBeGreaterThan(1);
      expect(topic.source).toMatch(/^https:\/\/docs.python.org\/3\.12\//);
      expect(topic.title).not.toMatch(/^Beginner ·/);
    }
  });

  it('only verified prediction, trace and repair advance a first lesson, before start-1', () => {
    let p = emptyProgress();
    for (const slug of beginnings) {
      for (const phase of phases) {
        expect(languageStatus('python', p).next).toBe(slug);
        p = markChecklistItem(p, id, phase + '-' + slug, now);
      }
    }
    const report = languageStatus('python', p);
    expect(report.next).toBe('start-1');
    expect(report.foundations.count).toBe(0);
    expect(report.done).toBe(beginnings.length);
    expect(report.complete).toBe(false);
  });

  it('retains the original qualification without awarding unseen workshop credit', () => {
    const p = emptyProgress();
    p.checklists['programming-python'] = [...CHECKPOINTS];
    const old = [
      ...[...originalPythonTopics].flatMap(t => phases.map(phase => phase + '-' + t)),
      ...codingTasks.map(t => 'task-' + t),
      'project-1', 'project-2', 'project-3', 'project-4',
    ];
    p.checklists[id] = old;
    expect(languageStatus('python', p).complete).toBe(false);
    const passed = addAssessment(p, {
      id: 'coding-python', at: now.toISOString(), score: 8, total: 8,
      byTopic: { programming: { correct: 8, total: 8 } },
    }, now);
    const restored = importProgress(exportProgress(passed, now), now);
    if (!restored.ok) throw new Error('Could not import a completed course');
    const report = languageStatus('python', restored.progress);
    expect(report).toMatchObject({ complete: true, legacyOnly: true, done: 29, project: true });
    expect(report.saved).toEqual(old);
    const continued = markChecklistItem(restored.progress, id, 'predict-first-greeting', now);
    expect(languageStatus('python', continued).legacyOnly).toBe(true);
    continued.checklists[id] = old.filter(key => key !== 'repair-workers');
    expect(languageStatus('python', continued).complete).toBe(false);
    continued.checklists[id] = trackKeys(python).filter(key => !key.startsWith('practice-'));
    expect(languageStatus('python', continued)).toMatchObject({ complete: true, legacyOnly: false });
  });

  it('gives each extra project local tests and independent, optional, exportable checks', () => {
    let progress = emptyProgress();
    expect(new Set(python.projects.map(p => p.filename)).size).toBe(5);
    for (const project of python.projects) {
      const file = projectTests('python', project);
      expect(file.filename).toBe('test_' + project.filename);
      expect(file.command).toBe('python3 -m unittest ' + file.filename);
      expect(file.code).toContain('from ' + project.filename.replace('.py', '') + ' import');
      expect(file.code.match(/def test_/g)).toHaveLength(5);
      expect(project.checks.length).toBeGreaterThanOrEqual(3);
      expect(project.preparation.length).toBeGreaterThanOrEqual(3);
      for (const i of project.checks.keys()) {
        progress = markChecklistItem(progress, id, 'practice-' + project.id + '-' + (i + 1), now);
      }
    }
    expect(languageStatus('python', progress)).toMatchObject({ project: false, complete: false });
    expect(importProgress(exportProgress(progress, now), now)).toEqual({ ok: true, progress });
  });
});
