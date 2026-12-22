import { describe, expect, it } from 'vitest';
import { addAssessment, emptyProgress, exportProgress, importProgress, markChecklistItem } from '../../platform/progress/model';
import { CHECKPOINTS } from '../catalogue';
import { codingList, codingTasks, languageStatus, phases } from '../progression';
import { projectTests } from '../projectTests';
import { trackKeys } from './engine';
import java from './java';

const first = ['first-instructions', 'first-hello', 'first-tools', 'first-execution', 'first-comments', 'first-input'];
const extensions = {
  Beginner: ['constants', 'operator-precedence', 'primitive-reference', 'type-casting', 'wrapper-classes'],
  Intermediate: ['recursion', 'access-modifiers'],
  Advanced: ['jvm-architecture', 'stack-heap', 'garbage-collection', 'class-loaders', 'reflection', 'annotations',
    'synchronized', 'deadlocks', 'executor-framework', 'virtual-threads', 'sealed-classes'],
  Professional: ['jvm-performance', 'design-patterns', 'memory-leaks'],
};
const key = codingList('java');
const now = new Date('2026-12-22T00:00:00Z');
const additions = new Set([...first, ...Object.values(extensions).flat()]);

describe('Java 21 workshops', () => {
  it('places new topics at the beginning and level boundaries without losing the old ones', () => {
    const ids = java.topics.map(t => t.id);
    expect(ids.slice(0, first.length)).toEqual(first);
    for (const [level, extra] of Object.entries(extensions)) {
      const atLevel = java.topics.filter(t => t.level === level).map(t => t.id);
      expect(atLevel.slice(-extra.length)).toEqual(extra);
    }
    expect(ids.filter(id => !additions.has(id))).toHaveLength(32);
    for (const t of java.topics.filter(t => additions.has(t.id))) {
      expect(t.source).toMatch(/^https:\/\/(dev\.java|docs\.oracle\.com)\//);
      expect(t.code).toContain('class Main');
      for (const i of [0, 1]) expect(t.run(i, true).result, t.id).not.toBe(t.run(i, false).result);
    }
  });

  it('requires both cases and repair credit before advancing through the new opening', () => {
    let p = emptyProgress();
    for (const title of first) for (const phase of phases) {
      expect(languageStatus('java', p).next).toBe(title);
      p = markChecklistItem(p, key, phase + '-' + title, now);
    }
    expect(languageStatus('java', p)).toMatchObject({ next: 'start-1', foundations: { count: 0 }, done: first.length });
  });

  it('keeps old course credit after export and restore without marking unseen content', () => {
    const p = emptyProgress();
    p.checklists['programming-java'] = [...CHECKPOINTS];
    p.checklists[key] = [
      ...java.topics.filter(t => !additions.has(t.id)).flatMap(t => phases.map(phase => phase + '-' + t.id)),
      ...codingTasks.map(t => 'task-' + t), 'project-1', 'project-2', 'project-3', 'project-4',
    ];
    expect(languageStatus('java', p).complete).toBe(false);
    const graded = addAssessment(p, {
      id: 'coding-java', at: now.toISOString(), score: 8, total: 8,
      byTopic: { programming: { correct: 8, total: 8 } },
    }, now);
    const restored = importProgress(exportProgress(graded, now), now);
    if (!restored.ok) throw new Error('Java backup rejected');
    const saved = restored.progress;
    expect(languageStatus('java', saved)).toMatchObject({ complete: true, legacyOnly: true, done: 32 });
    expect(saved.checklists[key]).toEqual(p.checklists[key]);
    saved.checklists[key] = saved.checklists[key]!.filter(item => item !== 'repair-division');
    expect(languageStatus('java', saved)).toMatchObject({ complete: false, next: 'division' });
    saved.checklists[key] = trackKeys(java).filter(item => !item.startsWith('practice-'));
    expect(languageStatus('java', saved)).toMatchObject({ complete: true, legacyOnly: false });
  });

  it('pairs each Java starter with its own tests and progress, leaving the invoice tests intact', () => {
    expect(projectTests('java', java.project).filename).toBe('InvoiceChecks.java');
    const checkFiles = java.projects.map(project => projectTests('java', project));
    expect(new Set(checkFiles.map(test => test.code)).size).toBe(4);
    expect(new Set(java.projects.map(project => project.starter)).size).toBe(4);
    let p = emptyProgress();
    for (const file of checkFiles) {
      expect(file.filename).toBe('ProjectChecks.java');
      expect(file.command).toBe('javac Main.java ProjectChecks.java\njava ProjectChecks');
      expect(file.code).toContain('All 5 checks passed');
    }
    for (const project of java.projects) {
      expect(project.checks.length).toBe(4);
      p = markChecklistItem(p, key, 'practice-' + project.id + '-1', now);
    }
    expect(languageStatus('java', p)).toMatchObject({ project: false, complete: false });
    expect(importProgress(exportProgress(p, now), now)).toEqual({ ok: true, progress: p });
  });
});
