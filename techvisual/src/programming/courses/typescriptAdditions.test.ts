import { describe, expect, it } from 'vitest';
import { addAssessment, emptyProgress, exportProgress, importProgress, markChecklistItem } from '../../platform/progress/model';
import { CHECKPOINTS } from '../catalogue';
import { codingList, codingTasks, languageStatus, phases } from '../progression';
import { projectTests } from '../projectTests';
import { acceptsRepair } from './repairs';
import { trackKeys } from './engine';
import typescript from './typescript';

const first = ['first-instructions', 'first-hello', 'first-comparison', 'first-execution', 'first-comments', 'first-input'];
const extensions = {
  Beginner: ['constants', 'operator-precedence', 'enums', 'any-vs-unknown', 'void', 'optional-parameters', 'null-undefined'],
  Intermediate: ['recursion', 'step-debugging', 'intersection-types', 'type-assertions', 'abstract-classes', 'tsconfig'],
  Advanced: ['structural-typing', 'declaration-files', 'module-augmentation'],
  Professional: ['decorators', 'type-erasure', 'compiler-internals'],
};
const key = codingList('typescript');
const now = new Date('2026-12-22T00:00:00Z');
const additions = new Set([...first, ...Object.values(extensions).flat()]);

describe('TypeScript workshops', () => {
  it('places new topics at the beginning and level boundaries without losing the old ones', () => {
    const ids = typescript.topics.map(t => t.id);
    expect(ids.slice(0, first.length)).toEqual(first);
    for (const [level, extra] of Object.entries(extensions)) {
      const atLevel = typescript.topics.filter(t => t.level === level).map(t => t.id);
      expect(atLevel.slice(-extra.length)).toEqual(extra);
    }
    expect(ids.filter(id => !additions.has(id))).toHaveLength(26);
    for (const t of typescript.topics.filter(t => additions.has(t.id))) {
      expect(['developer.mozilla.org', 'github.com', 'nodejs.org', 'www.typescriptlang.org']).toContain(new URL(t.source).hostname);
      expect(t.code).toContain('@edit');
      for (const i of [0, 1]) expect(t.run(i, true).result, t.id).not.toBe(t.run(i, false).result);
    }
  });

  it('keeps comment delimiters intact while allowing spaces inside them', () => {
    const topic = typescript.topics.find(t => t.id === 'first-comments')!;
    expect(acceptsRepair(topic, 'typescript', '/*  - 5  */')).toBe(true);
    expect(acceptsRepair(topic, 'typescript', '/ * - 5 */')).toBe(false);
    expect(acceptsRepair(topic, 'typescript', '/* - 5 * /')).toBe(false);
  });

  it('requires both cases and repair credit before advancing through the new opening', () => {
    let p = emptyProgress();
    for (const title of first) for (const phase of phases) {
      expect(languageStatus('typescript', p).next).toBe(title);
      p = markChecklistItem(p, key, phase + '-' + title, now);
    }
    expect(languageStatus('typescript', p)).toMatchObject({ next: 'start-1', foundations: { count: 0 }, done: first.length });
  });

  it('keeps old course credit after export and restore without marking unseen content', () => {
    const p = emptyProgress();
    p.checklists['programming-typescript'] = [...CHECKPOINTS];
    p.checklists[key] = [
      ...typescript.topics.filter(t => !additions.has(t.id)).flatMap(t => phases.map(phase => phase + '-' + t.id)),
      ...codingTasks.map(t => 'task-' + t), 'project-1', 'project-2', 'project-3', 'project-4', 'project-5',
    ];
    expect(languageStatus('typescript', p).complete).toBe(false);
    const graded = addAssessment(p, {
      id: 'coding-typescript', at: now.toISOString(), score: 8, total: 8,
      byTopic: { programming: { correct: 8, total: 8 } },
    }, now);
    const restored = importProgress(exportProgress(graded, now), now);
    if (!restored.ok) throw new Error('TypeScript backup rejected');
    const saved = restored.progress;
    expect(languageStatus('typescript', saved)).toMatchObject({ complete: true, legacyOnly: true, done: 26 });
    expect(saved.checklists[key]).toEqual(p.checklists[key]);
    saved.checklists[key] = saved.checklists[key]!.filter(item => item !== 'repair-strings');
    expect(languageStatus('typescript', saved)).toMatchObject({ complete: false, next: 'strings' });
    saved.checklists[key] = trackKeys(typescript).filter(item => !item.startsWith('practice-'));
    expect(languageStatus('typescript', saved)).toMatchObject({ complete: true, legacyOnly: false });
  });

  it('pairs each TypeScript starter with its own tests and progress, leaving the original tests intact', () => {
    expect(projectTests('typescript', typescript.project).filename).toBe('intake-checks.ts');
    const checkFiles = typescript.projects.map(project => projectTests('typescript', project));
    expect(new Set(checkFiles.map(test => test.code)).size).toBe(4);
    expect(new Set(typescript.projects.map(project => project.starter)).size).toBe(4);
    let p = emptyProgress();
    for (const file of checkFiles) {
      expect(file.filename).toBe('checks.ts');
      expect(file.command).toBe('npx --offline tsc intake.ts checks.ts --strict --target ES2022 --module none --moduleDetection legacy --outFile checked.js --noEmitOnError\nnode checked.js');
      expect(file.code).toContain('All 5 checks passed');
    }
    for (const project of typescript.projects) {
      expect(project.checks.length).toBe(4);
      p = markChecklistItem(p, key, 'practice-' + project.id + '-1', now);
    }
    expect(languageStatus('typescript', p)).toMatchObject({ project: false, complete: false });
    expect(importProgress(exportProgress(p, now), now)).toEqual({ ok: true, progress: p });
  });
});
