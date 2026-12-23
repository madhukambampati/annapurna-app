import { describe, expect, it } from 'vitest';
import { addAssessment, emptyProgress, exportProgress, importProgress, markChecklistItem } from '../../platform/progress/model';
import { CHECKPOINTS } from '../catalogue';
import { codingList, codingTasks, languageStatus, phases } from '../progression';
import { projectTests } from '../projectTests';
import { trackKeys } from './engine';
import javascript from './javascript';

const first = ['first-instructions', 'first-hello', 'first-hosts', 'first-execution', 'first-comments', 'first-input'];
const extensions = {
  Beginner: ['declarations', 'truthy-text'],
  Intermediate: ['recursion', 'step-debugging', 'event-bubbling', 'event-capture', 'web-storage'],
  Advanced: ['execution-context', 'call-stack', 'heap-gc', 'lexical-environment', 'hoisting-tdz',
    'currying', 'iterators', 'generators', 'debounce', 'throttle'],
  Professional: ['web-worker'],
};
const key = codingList('javascript');
const now = new Date('2026-12-22T00:00:00Z');
const additions = new Set([...first, ...Object.values(extensions).flat()]);

describe('JavaScript workshops', () => {
  it('places new topics at the beginning and level boundaries without losing the old ones', () => {
    const ids = javascript.topics.map(t => t.id);
    expect(ids.slice(0, first.length)).toEqual(first);
    for (const [level, extra] of Object.entries(extensions)) {
      // Two original topics sit among the additions so each builds on the one before it.
      const atLevel = javascript.topics.filter(t => t.level === level && !['dom-events', 'event-loop'].includes(t.id)).map(t => t.id);
      expect(atLevel.slice(-extra.length)).toEqual(extra);
    }
    expect(ids[ids.indexOf('dom-events') + 1]).toBe('event-bubbling');
    expect(ids[ids.indexOf('call-stack') + 1]).toBe('event-loop');
    expect(ids.filter(id => !additions.has(id))).toHaveLength(29);
    for (const t of javascript.topics.filter(t => additions.has(t.id))) {
      expect(['developer.mozilla.org', 'nodejs.org', 'v8.dev']).toContain(new URL(t.source).hostname);
      expect(t.code).toContain('console.log(');
      for (const i of [0, 1]) expect(t.run(i, true).result, t.id).not.toBe(t.run(i, false).result);
    }
  });

  it('requires both cases and repair credit before advancing through the new opening', () => {
    let p = emptyProgress();
    for (const title of first) for (const phase of phases) {
      expect(languageStatus('javascript', p).next).toBe(title);
      p = markChecklistItem(p, key, phase + '-' + title, now);
    }
    expect(languageStatus('javascript', p)).toMatchObject({ next: 'start-1', foundations: { count: 0 }, done: first.length });
  });

  it('keeps old course credit after export and restore without marking unseen content', () => {
    const p = emptyProgress();
    p.checklists['programming-javascript'] = [...CHECKPOINTS];
    p.checklists[key] = [
      ...javascript.topics.filter(t => !additions.has(t.id)).flatMap(t => phases.map(phase => phase + '-' + t.id)),
      ...codingTasks.map(t => 'task-' + t), 'project-1', 'project-2', 'project-3', 'project-4', 'project-5',
    ];
    expect(languageStatus('javascript', p).complete).toBe(false);
    const graded = addAssessment(p, {
      id: 'coding-javascript', at: now.toISOString(), score: 8, total: 8,
      byTopic: { programming: { correct: 8, total: 8 } },
    }, now);
    const restored = importProgress(exportProgress(graded, now), now);
    if (!restored.ok) throw new Error('JavaScript backup rejected');
    const saved = restored.progress;
    expect(languageStatus('javascript', saved)).toMatchObject({ complete: true, legacyOnly: true, done: 29 });
    expect(saved.checklists[key]).toEqual(p.checklists[key]);
    saved.checklists[key] = saved.checklists[key]!.filter(item => item !== 'repair-string-positions');
    expect(languageStatus('javascript', saved)).toMatchObject({ complete: false, next: 'string-positions' });
    saved.checklists[key] = trackKeys(javascript).filter(item => !item.startsWith('practice-'));
    expect(languageStatus('javascript', saved)).toMatchObject({ complete: true, legacyOnly: false });
  });

  it('pairs each JavaScript starter with its own tests and progress, leaving the dispatch tests intact', () => {
    expect(projectTests('javascript', javascript.project).filename).toBe('dispatch-checks.mjs');
    const checkFiles = javascript.projects.map(project => projectTests('javascript', project));
    expect(new Set(checkFiles.map(test => test.code)).size).toBe(5);
    expect(new Set(javascript.projects.map(project => project.starter)).size).toBe(5);
    let p = emptyProgress();
    for (const file of checkFiles) {
      expect(file.filename).toBe('checks.mjs');
      expect(file.command).toBe('node checks.mjs');
      expect(file.code).toContain('All 5 checks passed');
    }
    for (const project of javascript.projects) {
      expect(project.checks.length).toBe(4);
      p = markChecklistItem(p, key, 'practice-' + project.id + '-1', now);
    }
    expect(languageStatus('javascript', p)).toMatchObject({ project: false, complete: false });
    expect(importProgress(exportProgress(p, now), now)).toEqual({ ok: true, progress: p });
  });
});
