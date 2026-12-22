import { describe, expect, it } from 'vitest';
import { addAssessment, emptyProgress, exportProgress, importProgress, markChecklistItem } from '../../platform/progress/model';
import { CHECKPOINTS } from '../catalogue';
import { codingList, codingTasks, languageStatus, phases } from '../progression';
import { projectTests } from '../projectTests';
import { acceptsRepair } from './repairs';
import { trackKeys } from './engine';
import rust from './rust';

const first = ['first-instructions', 'first-hello', 'first-tools', 'first-execution', 'first-comments', 'first-input'];
const extensions = {
  Beginner: ['constants', 'operator-precedence', 'scalar-compound', 'expressions-statements', 'stack-heap'],
  Intermediate: ['recursion', 'step-debugging', 'copy-clone'],
  Advanced: ['box', 'rc-arc', 'refcell', 'mutex', 'send-sync', 'trait-objects', 'declarative-macros'],
  Professional: ['async-await', 'unsafe-rust', 'zero-cost-abstractions', 'ffi', 'webassembly', 'memory-layout'],
};
const key = codingList('rust');
const now = new Date('2026-12-22T00:00:00Z');
const additions = new Set([...first, ...Object.values(extensions).flat()]);

describe('Rust workshops', () => {
  it('places new topics at the beginning and level boundaries without losing the old ones', () => {
    const ids = rust.topics.map(t => t.id);
    expect(ids.slice(0, first.length)).toEqual(first);
    for (const [level, extra] of Object.entries(extensions)) {
      const atLevel = rust.topics.filter(t => t.level === level).map(t => t.id);
      expect(atLevel.slice(-extra.length)).toEqual(extra);
    }
    expect(ids.filter(id => !additions.has(id))).toHaveLength(26);
    for (const t of rust.topics.filter(t => additions.has(t.id))) {
      expect(['code.visualstudio.com', 'doc.rust-lang.org', 'google.github.io']).toContain(new URL(t.source).hostname);
      expect(t.code).toContain('@edit');
      for (const i of [0, 1]) expect(t.run(i, true).result, t.id).not.toBe(t.run(i, false).result);
    }
  });

  it('keeps comment delimiters intact while allowing spaces inside them', () => {
    const topic = rust.topics.find(t => t.id === 'first-comments')!;
    expect(acceptsRepair(topic, 'rust', '/*  + 2  */')).toBe(true);
    expect(acceptsRepair(topic, 'rust', '/ * + 2 */')).toBe(false);
    expect(acceptsRepair(topic, 'rust', '/* + 2 * /')).toBe(false);
  });

  it('requires both cases and repair credit before advancing through the new opening', () => {
    let p = emptyProgress();
    for (const title of first) for (const phase of phases) {
      expect(languageStatus('rust', p).next).toBe(title);
      p = markChecklistItem(p, key, phase + '-' + title, now);
    }
    expect(languageStatus('rust', p)).toMatchObject({ next: 'start-1', foundations: { count: 0 }, done: first.length });
  });

  it('keeps old course credit after export and restore without marking unseen content', () => {
    const p = emptyProgress();
    p.checklists['programming-rust'] = [...CHECKPOINTS];
    p.checklists[key] = [
      ...rust.topics.filter(t => !additions.has(t.id)).flatMap(t => phases.map(phase => phase + '-' + t.id)),
      ...codingTasks.map(t => 'task-' + t), 'project-1', 'project-2', 'project-3', 'project-4', 'project-5',
    ];
    expect(languageStatus('rust', p).complete).toBe(false);
    const graded = addAssessment(p, {
      id: 'coding-rust', at: now.toISOString(), score: 8, total: 8,
      byTopic: { programming: { correct: 8, total: 8 } },
    }, now);
    const restored = importProgress(exportProgress(graded, now), now);
    if (!restored.ok) throw new Error('Rust backup rejected');
    const saved = restored.progress;
    expect(languageStatus('rust', saved)).toMatchObject({ complete: true, legacyOnly: true, done: 26 });
    expect(saved.checklists[key]).toEqual(p.checklists[key]);
    saved.checklists[key] = saved.checklists[key]!.filter(item => item !== 'repair-numeric-types');
    expect(languageStatus('rust', saved)).toMatchObject({ complete: false, next: 'numeric-types' });
    saved.checklists[key] = trackKeys(rust).filter(item => !item.startsWith('practice-'));
    expect(languageStatus('rust', saved)).toMatchObject({ complete: true, legacyOnly: false });
  });

  it('pairs each Rust starter with its own tests and progress, leaving the original tests intact', () => {
    expect(projectTests('rust', rust.project).filename).toBe('manifest.rs');
    const checkFiles = rust.projects.map(project => projectTests('rust', project));
    expect(new Set(checkFiles.map(test => test.code)).size).toBe(5);
    expect(new Set(rust.projects.map(project => project.starter)).size).toBe(5);
    let p = emptyProgress();
    for (const file of checkFiles) {
      expect(file.filename).toBe('practice.rs');
      expect(file.command).toBe('cargo test --offline --test practice');
      expect(file.code).toContain('#[test]');
    }
    for (const project of rust.projects) {
      expect(project.checks.length).toBe(4);
      p = markChecklistItem(p, key, 'practice-' + project.id + '-1', now);
    }
    expect(languageStatus('rust', p)).toMatchObject({ project: false, complete: false });
    expect(importProgress(exportProgress(p, now), now)).toEqual({ ok: true, progress: p });
  });
});
